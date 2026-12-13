const { GoogleGenAI } = require("@google/genai");

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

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

async function requestPlan(experience) {
  if (!ai) {
    throw createServiceError(
      "GEMINI_CONFIG_ERROR",
      "Gemini API key is not configured.",
      503
    );
  }

  const prompt = `
You are NextFrame's action planning assistant.

A student saved this experience:

- Experience: ${experience.eventName}
- Type: ${experience.customExperienceType || experience.experienceType}
- What they experienced: ${experience.whatExperienced}
- What they learned: ${experience.whatLearned || "Not provided"}
- Memorable moments: ${experience.memorableMoments || "Not provided"}
- What they want to implement or explore: ${experience.implementOrExplore || "Not provided"}

Create one practical, realistic action plan that helps them act on this experience.

Return ONLY valid JSON in this structure:
{
  "title": "Short action plan title",
  "tasks": [
    { "title": "Specific actionable task" },
    { "title": "Specific actionable task" },
    { "title": "Specific actionable task" }
  ]
}

Rules:
- Generate 3 to 5 tasks.
- Base every task on the details above.
- Tasks must be specific, realistic and doable for a student.
- Keep each task to one concise sentence.
- Do not ask the student any questions.
- Do not include explanations outside the JSON.
`;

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

  let plan;

  try {
    plan = JSON.parse(response.text);
  } catch {
    throw createServiceError(
      "GEMINI_INVALID_RESPONSE",
      "Gemini returned an invalid response.",
      502
    );
  }

  if (
    !plan ||
    typeof plan.title !== "string" ||
    !plan.title.trim() ||
    !Array.isArray(plan.tasks) ||
    plan.tasks.length < 3 ||
    plan.tasks.length > 5 ||
    plan.tasks.some(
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
    title: plan.title.trim(),
    tasks: plan.tasks.map((task) => ({
      title: task.title.trim(),
    })),
  };
}

async function generateActionPlan({ experience }) {
  // Intentionally make only ONE request.
  // Quota errors and other failures are not automatically retried.
  return requestPlan(experience);
}

module.exports = {
  generateActionPlan,
};
