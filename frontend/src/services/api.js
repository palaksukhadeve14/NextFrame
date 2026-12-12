import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile as updateFirebaseProfile } from "firebase/auth";
import { auth, firebaseConfigured, firebaseConfigError } from "../lib/firebase";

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
  } catch {
    throw new Error(`Cannot reach the NextFrame backend at ${API_BASE_URL}. Make sure the backend server is running.`);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) throw new Error("Your session has expired. Please log in again.");
    throw new Error(payload.message || payload.error || `Request failed (${response.status}).`);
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

  const tasks = (raw.tasks ?? []).map(mapTask);

  return {
    ...raw,
    id: idOf(raw),
    tasks,
  };
}
function mapSession(session) {
  if (!session) return null;

  return {
    ...session,
    id: session._id,
    questions: (session.questions || []).map((q) => ({
      ...q,
      id: q._id,
      question: q.question,
      answer: q.answer || "",
      options: q.options || [],
      allowCustomAnswer: q.allowCustomAnswer ?? true,
    })),
  };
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
    "auth/network-request-failed": "Unable to reach Firebase. Check your internet connection.",
  };
  return new Error(messages[error.code] || error.message || "Authentication failed.");
}
export async function register({ name, email, password }) {
  if (!firebaseConfigured) throw new Error(firebaseConfigError);
  try {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateFirebaseProfile(credential.user, { displayName: name.trim() });
    return await syncProfile({ name: name.trim() });
  } catch (error) { throw error.code ? authError(error) : error; }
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
  const result = await request("/api/users/sync", { method: "POST", body: { name: name || user.displayName || "Student" } });
  const profile = result.user ?? result;
  return { ...profile, id: idOf(profile), name: profile.name || name || user.displayName || "Student", email: user.email, interests: profile.interests || [], profileComplete: Boolean(profile.name || name || user.displayName) };
}
export async function logout() { if (auth) await signOut(auth); }
export async function getMe() {
  if (!firebaseConfigured || !auth?.currentUser) return null;
  try { return await syncProfile({ name: auth.currentUser.displayName || "" }); }
  catch (error) { if (/expired|unauthenticated|invalid/i.test(error.message)) return null; throw error; }
}
export async function updateProfile({ name, interests }) {
  const user = auth?.currentUser;
  if (!user) throw new Error("Please log in to continue.");
  await updateFirebaseProfile(user, { displayName: name.trim() });
  const synced = await syncProfile({ name: name.trim() });
  // The supplied backend contract exposes name synchronization only. Interests are kept in
  // the current client session until a profile-update endpoint is added by the backend.
  return { ...synced, interests: interests ?? synced.interests ?? [] };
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
  return unwrapList(rawPlans).map((raw) => ({ ...mapPlan(raw), experienceTitle: raw.experienceTitle || byId.get(raw.experienceId) || "Experience" }));
}
export async function getPlan(id) {
  const plan = (await listPlans()).find((item) => item.id === id);
  if (!plan) throw new Error("We couldn't find that plan.");
  return plan;
}
export async function createPlan({ experienceId, title, tasks }) {
  return mapPlan(await request("/api/action-plans", { method: "POST", body: { experienceId, title: title.trim(), tasks: tasks.map((t) => ({ title: t.title.trim() })) } }));
}
export async function acceptAiPlan({
  experienceId,
  planningSessionId,
  title,
  tasks,
}) {
  const data = await request(
    `/api/ai/sessions/${planningSessionId}/accept`,
    {
      method: "POST",
      body: { title, tasks },
    }
  );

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

// Gemini endpoints are intentionally not guessed. The UI can call these once the backend
// team publishes the route contract; until then the experience journal remains usable.
export async function startSession(experienceId) {
  const data = await request("/api/ai/sessions", {
    method: "POST",
    body: { experienceId },
  });
  return mapSession(data.session)
}
export async function answerSession(sessionId, answer) {
  const data = await request(`/api/ai/sessions/${sessionId}/answer`, {
    method: "POST",
    body: { answer }
  });
  return mapSession(data.session);
}
export async function generatePlan(sessionId) {
  const data = await request(`/api/ai/sessions/${sessionId}/plan`, {
    method: "POST",
  });
  return data.preview;
}
