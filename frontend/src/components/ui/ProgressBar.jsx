import { cx } from "../../lib/utils";

export default function ProgressBar({ percent = 0, label, className }) {
  return (
    <div className={className}>
      <div
        role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={label ?? "Progress"}
        className="h-2.5 overflow-hidden  bg-ink-700"
      >
        <div
          className={cx("h-full  transition-[width] duration-500", percent === 100 ? "bg-ok" : "bg-gradient-to-r from-frame-soft to-frame")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
