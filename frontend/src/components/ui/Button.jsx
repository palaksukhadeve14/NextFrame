import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { cx } from "../../lib/utils";

const variants = {
  primary: "bg-frame text-ink-900 hover:bg-paper border border-frame",
  accent: "bg-zest text-paper hover:bg-white border border-paper",
  secondary: "bg-ink-950 text-paper border border-frame hover:bg-zest",
  ghost: "bg-transparent text-muted hover:text-paper hover:bg-ink-800 border border-transparent",
  danger: "bg-transparent text-bad border border-bad/40 hover:bg-bad/10",
};
const sizes = {
  sm: "px-3 py-1.5 text-[0.8rem]",
  md: "px-4 py-2 text-[0.85rem]",
  lg: "px-5 py-2.5 text-sm",
};

export default function Button({
  variant = "primary", size = "md", to, loading = false, icon: Icon, iconRight: IconRight,
  className, children, disabled, type = "button", ...rest
}) {
  const classes = cx(
    "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98]",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    variants[variant], sizes[size], className
  );
  const content = (
    <>
      {loading ? <Loader2 size={15} className="animate-spin" /> : Icon && <Icon size={15} />}
      {children}
      {IconRight && !loading && <IconRight size={15} />}
    </>
  );
  if (to) {
  const { onClick, tabIndex, ...linkProps } = rest;
  const isDisabled = disabled || loading;

  return (
    <Link
      to={to}
      className={cx(
        classes,
        isDisabled && "pointer-events-none opacity-50 cursor-not-allowed"
      )}
      aria-disabled={isDisabled || undefined}
      tabIndex={isDisabled ? -1 : tabIndex}
      onClick={(event) => {
        if (isDisabled) {
          event.preventDefault();
          return;
        }

        onClick?.(event);
      }}
      {...linkProps}
    >
      {content}
    </Link>
  );
}
  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  );
}
