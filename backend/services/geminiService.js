
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const MAX_QUESTIONS = 4;

// Generate the next reflection question or decide that reflection is complete
async function generateQuestion({
  experience,
  previousQuestions = [],
}) {
  const answeredQuestions = previousQuestions.filter(
    (item) => item.answer?.trim()
  );

  // Never generate more than 4 questions.
  if (answeredQuestions.length >= MAX_QUESTIONS) {
    return {
      isComplete: true,
      question: null,
      options: [],
      allowCustomAnswer: false,
    };
  }

  const history = answeredQuestions
    .map(
      (item, index) =>
        `Q${index + 1}: ${item.question}\nA${index + 1}: ${item.answer}`
    )
    .join("\n");

  const prompt = `
You are NextFrame's guided reflection assistant.

Your goal is to understand the user's experience well enough to create a useful, personalized action plan.

Experience:
- Name: ${experience.eventName}
- Type: ${experience.experienceType}
- What happened: ${experience.whatExperienced}
- What was learned: ${experience.whatLearned || "Not provided"}
- What the user wants to implement or explore: ${experience.implementOrExplore || "Not provided"}

Previous questions and answers:
${history || "None"}

Your task:

Decide whether you already have enough information to create a useful, personalized action plan.

If you have enough information:
- Set isComplete to true.
- Do not generate another question.
- Set question to null.
- Return an empty options array.

If you need more information:
- Set isComplete to false.
- Generate exactly ONE personalized follow-up question.
- Generate 3 to 4 relevant suggested answer options.
- Set allowCustomAnswer to true.

Rules:
- Never ask about people met or people attended with.
- Never repeat previous questions.
- Focus on practical learning, skills, insights, goals, or future implementation.
- Each new question must consider the previous answers.
- Keep questions short and easy to answer.
- Ask only one question at a time.
- You may finish before four questions if you have enough information.
- Never generate more than four questions in total.

Return ONLY valid JSON in this structure:

{
  "isComplete": false,
  "question": "Your generated question",
  "options": ["Option 1", "Option 2", "Option 3"],
  "allowCustomAnswer": true
}
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const result = JSON.parse(response.text);

  if (typeof result.isComplete !== "boolean") {
    throw new Error("Gemini returned an invalid completion decision.");
  }

  if (result.isComplete) {
    return {
      isComplete: true,
      question: null,
      options: [],
      allowCustomAnswer: false,
    };
  }

  if (
    typeof result.question !== "string" ||
    !result.question.trim() ||
    !Array.isArray(result.options) ||
    result.options.length === 0 ||
    result.options.some(
      (option) => typeof option !== "string" || !option.trim()
    )
  ) {
    throw new Error("Gemini returned an invalid reflection question.");
  }

  return {
    isComplete: false,
    question: result.question.trim(),
    options: result.options,
    allowCustomAnswer: result.allowCustomAnswer !== false,
  };
}

// Generate a structured action plan
async function generateActionPlan({
  experience,
  questions,
}) {
  const reflection = questions
    .map((item) => `Q: ${item.question}\nA: ${item.answer}`)
    .join("\n");

  const prompt = `
You are NextFrame's action planning assistant.

Create a practical action plan based on this experience.

Experience:
${JSON.stringify(experience)}

Reflection:
${reflection}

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
- Generate 3 to 5 realistic tasks.
- Tasks must be specific and actionable.
- Keep each task concise.
- Do not include explanations outside JSON.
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
    !plan.title ||
    !Array.isArray(plan.tasks) ||
    plan.tasks.length < 3 ||
    plan.tasks.length > 5 ||
    plan.tasks.some((task) => !task.title?.trim())
  ) {
    throw new Error("Gemini returned an invalid action plan.");
  }

  return plan;
}

module.exports = {
  generateQuestion,
  generateActionPlan,
};
