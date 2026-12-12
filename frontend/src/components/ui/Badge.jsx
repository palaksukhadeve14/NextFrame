import { cx } from "../../lib/utils";

const tones = {
  neutral: "bg-ink-800 text-muted border-line",
  frame: "bg-zest/40 text-frame border-zest",
  ok: "bg-ok/10 text-ok border-ok/30",
  warn: "bg-warn/10 text-warn border-warn/30",
  bad: "bg-bad/10 text-bad border-bad/30",
};

export default function Badge({ tone = "neutral", children, className }) {
  return (
    <span className={cx("inline-flex items-center gap-1  border px-2.5 py-0.5 font-mono text-[0.68rem]", tones[tone], className)}>
      {children}
    </span>
  );
}
