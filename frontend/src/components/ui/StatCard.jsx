import { ArrowUpRight } from "lucide-react";
import { cx } from "../../lib/utils";

const TONES = {
  plain: { box: "nf-card", label: "text-muted", hint: "text-faint", chip: "bg-mist" },
  deep: { box: "bg-frame text-ink-900", label: "text-ink-900/70", hint: "text-ink-900/60", chip: "bg-white/15" },
  lime: { box: "bg-zest text-paper", label: "text-paper/70", hint: "text-paper/60", chip: "bg-white/50" },
  sage: { box: "bg-sage text-paper", label: "text-paper/70", hint: "text-paper/60", chip: "bg-white/40" },
  mist: { box: "bg-mist text-paper", label: "text-paper/70", hint: "text-paper/60", chip: "bg-white/60" },
};

export default function StatCard({ label, value, hint, tone = "plain" }) {
  const t = TONES[tone];
  return (
    <div className={cx("nf-lift relative overflow-hidden  p-4 border border-frame", t.box)}>
      <span className={cx("absolute right-3 top-3 grid h-6 w-6 place-items-center ", t.chip)} aria-hidden="true"><ArrowUpRight size={13} /></span>
      <p className={cx("pr-8 font-mono text-[0.66rem] uppercase leading-snug tracking-wider", t.label)}>{label}</p>
      <p className="mt-4 font-display text-3xl font-semibold leading-none">{value}</p>
      {hint && <p className={cx("mt-1.5 text-xs", t.hint)}>{hint}</p>}
    </div>
  );
}
