const { GoogleGenAI } = require("@google/genai");

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const MAX_PLAN_QUESTIONS = 4;
const PLAN_QUESTION_OPTIONS = 4;

function createServiceError(code, message, status) {
  const error = new Error(message);
  error.code = code;
  error.status = status;
  return error;
}

function isQuotaError(error) {
  const status = error?.status ?? error?.response?.status;
  const code = String(error?.code || "").toUpperCase();
  const message = String(error?.message || "").toLowerCase();

  return (
    status === 429 ||
    code === "429" ||
    code.includes("RESOURCE_EXHAUSTED") ||
    message.includes("resource_exhausted") ||
    message.includes("quota exceeded") ||
    message.includes("rate limit")
  );
}

function describeExperience(experience) {
  return [
    `- Experience: ${experience.eventName}`,
    `- Type: ${experience.customExperienceType || experience.experienceType}`,
    `- What they experienced: ${experience.whatExperienced}`,
    `- What they learned: ${experience.whatLearned || "Not provided"}`,
    `- Memorable moments: ${experience.memorableMoments || "Not provided"}`,
    `- What they want to implement or explore: ${experience.implementOrExplore || "Not provided"}`,
  ].join("\n");
}

function describeConversation(answers) {
  if (!answers.length) {
    return "No questions have been asked yet.";
  }

  return answers
    .map(
      (item, index) =>
        `${index + 1}. Q: ${item.question}\n   A: ${item.answer}`
    )
    .join("\n");
}

function buildConversationPrompt(experience, answers) {
  const remaining = MAX_PLAN_QUESTIONS - answers.length;

  const nextStep =
    remaining <= 0
      ? `You have already asked the maximum of ${MAX_PLAN_QUESTIONS} questions. Write the plan now and do not ask another question.`
      : `Decide the single next step:
- If you still need information to write a good plan, ask ONE short question. It must follow from the experience details and the answers above, must ask about one thing only, and must never repeat a question that was already answered. You may ask at most ${remaining} more question${remaining === 1 ? "" : "s"}.
- If you already have enough information, write the plan now instead of asking again.`;

  return `
You are NextFrame's action planning assistant. You help one student turn one experience into a short, practical action plan, working one question at a time.

The student saved this experience:

${describeExperience(experience)}

Conversation so far:
${describeConversation(answers)}

${nextStep}

Return ONLY valid JSON in one of these two shapes:

{
  "action": "ask",
  "question": "One short question",
  "options": [
    "Suggested answer 1",
    "Suggested answer 2",
    "Suggested answer 3",
    "Suggested answer 4"
  ]
}

OR

{
  "action": "plan",
  "question": null,
  "options": [],
  "plan": {
    "title": "Short action plan title",
    "tasks": [
      { "title": "Specific actionable task" },
      { "title": "Specific actionable task" },
      { "title": "Specific actionable task" }
    ]
  }
}

Rules:
- Never ask about the people they met or went with.
- Questions and tasks must be based on the experience details above and the answers already given.
- Every "ask" step needs exactly ${PLAN_QUESTION_OPTIONS} suggested answers.
- Suggested answers must be short, realistic replies the student could plausibly give to that exact question, written in their own voice.
- All four options must be different from each other.
- Generate new options relevant to each new question. Never reuse generic or previously used options.
- When the action is "plan", "question" must be null and "options" must be an empty array.
- The plan needs 3 to 5 tasks, each one concise sentence, specific, realistic and doable for a student.
- Do not include explanations outside the JSON.
`;
}

async function requestConversationStep(prompt) {
  if (!ai) {
    throw createServiceError(
      "GEMINI_CONFIG_ERROR",
      "Gemini API key is not configured.",
      503
    );
  }

  let response;

  try {
    response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });
  } catch (error) {
    if (isQuotaError(error)) {
      throw createServiceError(
        "GEMINI_QUOTA_EXCEEDED",
        "Gemini usage limit reached.",
        429
      );
    }

    console.error("Gemini API request failed:", error.message);

    throw createServiceError(
      "GEMINI_REQUEST_FAILED",
      "Gemini could not process the request.",
      502
    );
  }

  try {
    return JSON.parse(response.text);
  } catch {
    throw createServiceError(
      "GEMINI_INVALID_RESPONSE",
      "Gemini returned an invalid response.",
      502
    );
  }
}

function normalizePlan(rawPlan) {
  if (
    !rawPlan ||
    typeof rawPlan.title !== "string" ||
    !rawPlan.title.trim() ||
    !Array.isArray(rawPlan.tasks) ||
    rawPlan.tasks.length < 3 ||
    rawPlan.tasks.length > 5 ||
    rawPlan.tasks.some(
      (task) =>
        !task ||
        typeof task.title !== "string" ||
        !task.title.trim()
    )
  ) {
    throw createServiceError(
      "GEMINI_INVALID_RESPONSE",
      "Gemini returned an invalid action plan.",
      502
    );
  }

  return {
    title: rawPlan.title.trim(),
    tasks: rawPlan.tasks.map((task) => ({
      title: task.title.trim(),
    })),
  };
}

function readOptions(value) {
  if (
    !Array.isArray(value) ||
    value.length !== PLAN_QUESTION_OPTIONS
  ) {
    return null;
  }

  const options = value.map((option) =>
    typeof option === "string" ? option.trim() : ""
  );

  return options.every(Boolean) ? options : null;
}

async function advancePlanConversation({ experience, answers = [] }) {
  const mustWritePlan = answers.length >= MAX_PLAN_QUESTIONS;

  const payload = await requestConversationStep(
    buildConversationPrompt(experience, answers)
  );

  if (payload?.action === "plan") {
    return {
      step: "plan",
      question: null,
      options: [],
      plan: normalizePlan(payload.plan),
    };
  }

  if (payload?.action === "ask") {
    const question =
      typeof payload.question === "string"
        ? payload.question.trim()
        : "";

    const options = readOptions(payload.options);

    if (question && options && !mustWritePlan) {
      return {
        step: "question",
        question,
        options,
      };
    }
  }

  throw createServiceError(
    "GEMINI_INVALID_RESPONSE",
    "Gemini returned an invalid planning response.",
    502
  );
}

module.exports = {
  MAX_PLAN_QUESTIONS,
  PLAN_QUESTION_OPTIONS,
  advancePlanConversation,
};
