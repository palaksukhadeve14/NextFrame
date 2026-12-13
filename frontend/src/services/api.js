import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile as updateFirebaseProfile } from "firebase/auth";
import { auth, firebaseConfigured, firebaseConfigError } from "../lib/firebase";
import { CONNECTION_ERROR_MESSAGE } from "../lib/errors";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const getToken = async () => {
  const user = auth?.currentUser;
  if (!user) throw new Error("Your session has expired. Please log in again.");
  return user.getIdToken();
};

async function request(path, { method = "GET", body, authenticated = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (authenticated) headers.Authorization = `Bearer ${await getToken()}`;
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (cause) {
    // The URL and the raw fetch failure are for the console only.
    console.error(`[NextFrame] cannot reach the API at ${API_BASE_URL}:`, cause);
    const unreachable = new Error(CONNECTION_ERROR_MESSAGE);
    unreachable.code = "NETWORK";
    throw unreachable;
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || payload.error || `Request failed (${response.status}).`);
    error.code = payload.code;
    error.status = response.status;
    throw error;
  }
  return payload.data ?? payload;
}

const idOf = (item) => item?._id ?? item?.id;
const unwrapList = (value) => Array.isArray(value) ? value : value?.items ?? value?.experiences ?? value?.plans ?? value?.actionPlans ?? [];

function mapExperience(raw) {
  if (raw?.experience) raw = { ...raw.experience, plans: raw.plans ?? raw.experience.plans, session: raw.session ?? raw.experience.session };
  if (!raw) return raw;
  return {
    ...raw,
    id: idOf(raw),
    title: raw.eventName ?? raw.title ?? "Untitled experience",
    template: raw.experienceType === "travel" ? "trip" : raw.experienceType === "custom" ? "other" : raw.experienceType,
    experienceType: raw.customExperienceType || raw.experienceType,
    plans: (raw.plans ?? []).map(mapPlan),
    session: raw.session ?? null,
  };
}
function mapTask(task) { return { ...task, id: idOf(task) }; }
function mapPlan(raw) {
  raw = raw?.actionPlan ?? raw?.updatedPlan ?? raw?.plan ?? raw;
  if (!raw) return raw;
  return { ...raw, id: idOf(raw), tasks: (raw.tasks ?? []).map(mapTask) };
}
function authError(error) {
  const messages = {
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account was found for this email.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/weak-password": "Choose a stronger password (at least 6 characters).",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
    "auth/network-request-failed": CONNECTION_ERROR_MESSAGE,
  };
  return new Error(messages[error.code] || error.message || "Authentication failed.");
}

function mapUser(profile, firebaseUser, fallbackName = "") {
  const interests = Array.isArray(profile.interests) ? profile.interests : [];
  return {
    ...profile,
    id: idOf(profile),
    name: fallbackName || firebaseUser.displayName || profile.name || "",
    email: firebaseUser.email,
    interests,
    profileComplete: interests.some(
      (item) => typeof item === "string" && item.trim()
    ),
  };
}

export async function register({ name, email, password }) {
  if (!firebaseConfigured) throw new Error(firebaseConfigError);

  let credential;
  try {
    credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  } catch (error) {
    // Only account creation fails with an authentication error (email taken, weak password).
    throw error.code ? authError(error) : error;
  }

  // The account exists from here on. Nothing below may be reported as a failed
  // registration, or the student is stranded with an account they cannot use.
  try {
    await updateFirebaseProfile(credential.user, { displayName: name.trim() });
  } catch (error) {
    console.error("[NextFrame] could not set the display name:", error);
  }

  try {
    return await syncProfile({ name: name.trim() });
  } catch (error) {
    // Still signed in: the next sync (login or reload) creates the profile.
    console.error("[NextFrame] profile sync failed after signup:", error);
    return {
      id: credential.user.uid,
      name: name.trim() || credential.user.displayName || "",
      email: credential.user.email,
      interests: [],
      profileComplete: false,
    };
  }
}


export async function login({ email, password }) {
  if (!firebaseConfigured) throw new Error(firebaseConfigError);
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return await syncProfile({ name: credential.user.displayName || "" });
  } catch (error) { throw error.code ? authError(error) : error; }
}

export async function syncProfile({ name }) {
  const user = auth?.currentUser;

  if (!user) throw new Error("Please log in to continue.");

  const registeredName = name || user.displayName || "";

  const result = await request("/api/users/sync", {
    method: "POST",
    body: { name: registeredName },
  });

  return mapUser(result.user ?? result, user, registeredName);
}

export async function logout() {
  if (auth) await signOut(auth);
}

export async function getMe() {
  if (!firebaseConfigured || !auth?.currentUser) return null;
  try { return await syncProfile({ name: auth.currentUser.displayName || "" }); }
  catch (error) {
    if (/expired|unauthenticated|invalid/i.test(error.message)) return null;
    throw error;
  }
}

export async function updateProfile({ name, interests }) {
  const user = auth?.currentUser;
  if (!user) throw new Error("Please log in to continue.");

  const cleanedInterests = [...new Set(
    (Array.isArray(interests) ? interests : [])
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
  )];

  const result = await request("/api/users/profile", {
    method: "PUT",
    body: { name: name.trim(), interests: cleanedInterests },
  });

  await updateFirebaseProfile(user, { displayName: name.trim() });
  return mapUser(result.user ?? result, user, name.trim());
}

export async function listExperiences() {
  return unwrapList(await request("/api/experiences")).map(mapExperience);
}
export async function getExperience(id) { return mapExperience(await request(`/api/experiences/${encodeURIComponent(id)}`)); }
function experiencePayload(values) {
  const { title, template, experienceType, ...rest } = values;
  const type = template === "trip" ? "travel" : template === "other" ? "custom" : template || String(experienceType || "custom").toLowerCase();
  return {
    eventName: title ?? values.eventName,
    experienceType: type,
    ...(type === "custom" ? { customExperienceType: experienceType || values.customExperienceType || "Other" } : {}),
    ...rest,
  };
}
export async function createExperience(values) {
  return mapExperience(await request("/api/experiences", { method: "POST", body: experiencePayload(values) }));
}
export async function updateExperience(id, values) {
  return mapExperience(await request(`/api/experiences/${encodeURIComponent(id)}`, { method: "PUT", body: experiencePayload(values) }));
}
export async function deleteExperience(id) {
  return request(`/api/experiences/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function listPlans() {
  const [rawPlans, experiences] = await Promise.all([
    request("/api/action-plans"), listExperiences(),
  ]);
  const byId = new Map(experiences.map((experience) => [experience.id, experience.title]));
  return unwrapList(rawPlans).map((raw) => ({
    ...mapPlan(raw),
    experienceTitle: raw.experienceTitle || byId.get(String(raw.experienceId)) || "Experience",
  }));
}
export async function getPlan(id) {
  const raw = await request(`/api/action-plans/${encodeURIComponent(id)}`);
  const plan = mapPlan(raw.actionPlan ?? raw);
  if (!plan?.id) throw new Error("We couldn't find that plan.");
  return { ...plan, experienceTitle: plan.experienceTitle || "Experience" };
}
export async function createPlan({ experienceId, title, tasks }) {
  return mapPlan(await request("/api/action-plans", { method: "POST", body: { experienceId, title: title.trim(), tasks: tasks.map((t) => ({ title: t.title.trim() })) } }));
}
/** One adaptive step of the AI planning interview: sends the answers so far and
 *  returns either the next question or the finished plan. Nothing is saved here. */
export async function sendAiPlanStep(experienceId, answers = []) {
  return request(`/api/ai/experiences/${encodeURIComponent(experienceId)}/plan/conversation`, {
    method: "POST",
    body: { answers },
  });
}
/** Start the conversation: Gemini asks the first question about the experience. */
export async function startAiPlanConversation(experienceId) {
  return sendAiPlanStep(experienceId, []);
}
/** Send the student's answer to the current question; returns the next question or the plan. */
export async function answerAiPlanQuestion(experienceId, answers) {
  return sendAiPlanStep(experienceId, answers);
}

/** Save the AI plan the student accepted. Rejecting never reaches the backend. */
export async function acceptAiPlan({ experienceId, title, tasks }) {
  const data = await request(`/api/ai/experiences/${encodeURIComponent(experienceId)}/accept`, {
    method: "POST",
    body: { title, tasks: tasks.map((t) => ({ title: t.title })) },
  });
  return mapPlan(data.actionPlan);
}
export async function updateTaskStatus(planId, taskId, status) {
  return mapPlan(await request(`/api/action-plans/${encodeURIComponent(planId)}/tasks/${encodeURIComponent(taskId)}`, { method: "PATCH", body: { status } }));
}
export async function getDashboard() {
  const [experiences, plans] = await Promise.all([listExperiences(), listPlans()]);
  const active = plans.filter((p) => p.status === "active");
  const completed = plans.filter((p) => p.status === "completed");
  const totalTasks = plans.reduce((n, p) => n + (p.tasks?.length ?? 0), 0);
  const tasksCompleted = plans.reduce((n, p) => n + (p.tasks ?? []).filter((t) => t.status === "completed").length, 0);
  return {
    experiences: experiences.length, totalPlans: plans.length, activePlans: active.length,
    completedPlans: completed.length, tasksCompleted, totalTasks,
    inProgress: active.filter((p) => p.tasks?.some((t) => t.status === "completed")).length,
    overallPercent: totalTasks ? Math.round(tasksCompleted / totalTasks * 100) : 0,
  };
}
