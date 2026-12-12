import { forwardRef, useId } from "react";
import { cx } from "../../lib/utils";

export function Field({ label, hint, error, optional, children, htmlFor }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={htmlFor} className="flex items-baseline justify-between gap-3 text-[0.85rem] font-semibold text-paper">
          <span>{label}</span>
          {optional && <span className="font-mono text-[0.65rem] font-normal text-faint">Optional</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-faint">{hint}</p>}
      {error && <p role="alert" className="text-xs text-bad">{error}</p>}
    </div>
  );
}

export const TextInput = forwardRef(function TextInput({ label, hint, error, optional, className, id, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} optional={optional} htmlFor={fid}>
      <input id={fid} ref={ref} aria-invalid={!!error} className={cx("nf-input", className)} {...rest} />
    </Field>
  );
});

export const TextArea = forwardRef(function TextArea({ label, hint, error, optional, rows = 4, className, id, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} optional={optional} htmlFor={fid}>
      <textarea id={fid} ref={ref} rows={rows} aria-invalid={!!error} className={cx("nf-input resize-y leading-relaxed", className)} {...rest} />
    </Field>
  );
});
