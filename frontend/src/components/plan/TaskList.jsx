import { Check } from "lucide-react";
import { cx, formatDate } from "../../lib/utils";

/** Interactive when `onToggle` is passed (active plans only); read-only otherwise. */
export default function TaskList({ tasks, onToggle, busyId }) {
  return (
    <ul className="divide-y divide-line overflow-hidden  border border-line">
      {tasks.map((t) => {
        const done = t.status === "completed";
        const body = (
          <>
            <span className={cx(
              "grid h-5 w-5 shrink-0 place-items-center  border transition-colors",
              done ? "border-ok bg-ok text-ink-900" : "border-ink-600 bg-ink-950"
            )}>
              {done && <Check size={13} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cx("block text-[0.9rem]", done && "text-faint line-through")}>{t.title}</span>
              {done && t.completedAt && <span className="font-mono text-[0.65rem] text-faint">Done {formatDate(t.completedAt)}</span>}
            </span>
          </>
        );
        return (
          <li key={t.id} className="bg-ink-950/60">
            {onToggle ? (
              <button
                type="button" role="checkbox" aria-checked={done} disabled={busyId === t.id}
                onClick={() => onToggle(t.id)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-ink-850 disabled:opacity-60"
              >
                {body}
              </button>
            ) : (
              <div className="flex items-center gap-3 px-4 py-3.5">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
