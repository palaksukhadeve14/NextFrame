
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

// Gemini has exactly one job: an optional action plan for a saved experience.
// It never interviews the student - everything it needs is already in the entry.
async function requestPlan(experience) {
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

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const plan = JSON.parse(response.text);

  if (
    typeof plan.title !== "string" ||
    !plan.title.trim() ||
    !Array.isArray(plan.tasks) ||
    plan.tasks.length < 3 ||
    plan.tasks.length > 5 ||
    plan.tasks.some((task) => !task.title?.trim())
  ) {
    throw new Error("Gemini returned an invalid action plan.");
  }

  return {
    title: plan.title.trim(),
    tasks: plan.tasks.map((task) => ({ title: task.title.trim() })),
  };
}

// Gemini occasionally returns malformed JSON or the wrong number of tasks.
// One silent second attempt absorbs that instead of failing the student's request.
const MAX_ATTEMPTS = 2;

async function generateActionPlan({ experience }) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      return await requestPlan(experience);
    } catch (error) {
      lastError = error;
      console.error(
        `Gemini action plan attempt ${attempt}/${MAX_ATTEMPTS} failed:`,
        error.message
      );
    }
  }

  throw lastError;
}

module.exports = {
  generateActionPlan,
};
