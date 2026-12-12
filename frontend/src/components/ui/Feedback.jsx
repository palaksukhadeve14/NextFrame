import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import Button from "./Button";

export function Spinner({ label = "Loading…", className = "py-10" }) {
  return (
    <div role="status" className={`flex items-center justify-center gap-2 text-sm text-muted ${className}`}>
      <Loader2 className="animate-spin" size={16} /> {label}
    </div>
  );
}

export function ErrorNote({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2  border border-bad/40 bg-bad/10 px-3.5 py-3 text-sm text-bad">
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function SuccessNote({ message }) {
  if (!message) return null;
  return (
    <div role="status" className="flex items-start gap-2  border border-ok/40 bg-ok/10 px-3.5 py-3 text-sm text-ok">
      <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="nf-card flex flex-col items-center px-6 py-8 text-center">
      {Icon && (
        <span className="mb-4 grid h-11 w-11 place-items-center  border border-line bg-ink-800 text-frame-soft">
          <Icon size={20} />
        </span>
      )}
      <h3 className="text-xl">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="nf-eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-[0.95rem] text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export const BackLink = ({ to, children }) => (
  <Button to={to} variant="ghost" size="sm" className="-ml-2 mb-4">← {children}</Button>
);
