/** Colour tiles from the palette: deep forest, lime, sage, mist. Picks one steadily from a key (string or index). */
const TILES = ["bg-frame text-ink-900", "bg-zest text-paper", "bg-sage text-paper", "bg-mist text-paper"];
export const tileTone = (key) => {
  const n = typeof key === "number" ? key : [...String(key)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return TILES[n % TILES.length];
};

export const cx = (...parts) => parts.filter(Boolean).join(" ");

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

export const truncate = (text = "", n = 140) => (text.length > n ? `${text.slice(0, n).trim()}…` : text);

/** Prefers the progress the backend returned with the plan; falls back to counting tasks. */
export const planProgress = (plan) => {
  if (plan.progress) {
    const { total, completed, percent } = plan.progress;
    return { total, done: completed, percent };
  }
  const total = plan.tasks.length;
  const done = plan.tasks.filter((t) => t.status === "completed").length;
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
};
