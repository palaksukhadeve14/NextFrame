
/** Colour tiles from the palette: deep forest, lime, sage, mist. Picks one steadily from a key (string or index). */
const TILES = [
  "bg-frame text-ink-900",
  "bg-zest text-paper",
  "bg-sage text-paper",
  "bg-mist text-paper",
];

export const tileTone = (key) => {
  const n =
    typeof key === "number"
      ? key
      : [...String(key)].reduce((a, c) => a + c.charCodeAt(0), 0);

  return TILES[((n % TILES.length) + TILES.length) % TILES.length];
};

export const cx = (...parts) => parts.filter(Boolean).join(" ");

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

export const truncate = (text = "", n = 140) =>
  typeof text === "string" && text.length > n
    ? `${text.slice(0, n).trim()}…`
    : typeof text === "string"
      ? text
      : "";

/** Calculates plan progress directly from its tasks. */
export const planProgress = (plan) => {
  const tasks = Array.isArray(plan?.tasks) ? plan.tasks : [];
  const total = tasks.length;
  const done = tasks.filter(
    (task) => task?.status === "completed"
  ).length;

  return {
    total,
    done,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
};
