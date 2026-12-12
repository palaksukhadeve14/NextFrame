import { useState } from "react";
import { Plus, X } from "lucide-react";
import { INTEREST_SUGGESTIONS } from "../../lib/constants";
import { cx } from "../../lib/utils";

export default function InterestPicker({ value, onChange, error }) {
  const [draft, setDraft] = useState("");
  const toggle = (item) => onChange(value.includes(item) ? value.filter((v) => v !== item) : [...value, item]);
  const add = () => {
    const item = draft.trim();
    if (item && !value.some((v) => v.toLowerCase() === item.toLowerCase())) onChange([...value, item]);
    setDraft("");
  };
  const options = [...INTEREST_SUGGESTIONS, ...value.filter((v) => !INTEREST_SUGGESTIONS.includes(v))];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Interests">
        {options.map((item) => {
          const on = value.includes(item);
          return (
            <button
              key={item} type="button" aria-pressed={on} onClick={() => toggle(item)}
              className={cx(
                "inline-flex items-center gap-1.5  border px-3.5 py-1.5 text-[0.8rem] transition-colors",
                on ? "border-frame-soft bg-frame/20 text-paper" : "border-line text-muted hover:border-ink-600 hover:text-paper"
              )}
            >
              {item} {on && <X size={12} />}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <input
          className="nf-input" placeholder="Add your own interest" value={draft} aria-label="Add your own interest"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
        />
        <button type="button" onClick={add} className="grid w-11 shrink-0 place-items-center  border border-line text-muted hover:text-paper" aria-label="Add interest">
          <Plus size={16} />
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-bad">{error}</p>}
    </div>
  );
}
