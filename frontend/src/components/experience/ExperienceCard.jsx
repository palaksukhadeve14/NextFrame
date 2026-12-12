import { Link } from "react-router-dom";
import { MapPin, ListChecks } from "lucide-react";
import Badge from "../ui/Badge";
import { getTemplate } from "../../lib/constants";
import { formatDate, tileTone, truncate } from "../../lib/utils";

export default function ExperienceCard({ experience: e }) {
  if (!e?.id) return null;

  const template = getTemplate(e.template);
  const Icon = template.icon;

  return (
    <Link
      to={`/experiences/${e.id}`}
      className="nf-card group block p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center ${tileTone(e.template)}`}
          aria-hidden="true"
        >
          <Icon size={18} />
        </span>

        <span className="font-mono text-[0.68rem] text-faint">
          {formatDate(e.createdAt)}
        </span>
      </div>

      <h3 className="mt-4 font-sans text-[1.02rem] font-bold tracking-normal group-hover:text-frame-soft">
        {e.title}
      </h3>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Badge>{e.experienceType}</Badge>

        {e.location && (
          <span className="inline-flex items-center gap-1 text-xs text-faint">
            <MapPin size={12} aria-hidden="true" />
            {e.location}
          </span>
        )}
      </div>

      <p className="mt-3 text-[0.85rem] leading-relaxed text-muted">
        {truncate(e.whatExperienced, 120)}
      </p>

      <div className="mt-4 border-t border-line pt-3 text-xs">
        {e.hasPlan ? (
          <span className="inline-flex items-center gap-1.5 text-frame-soft">
            <ListChecks size={13} aria-hidden="true" />
            Has an action plan
          </span>
        ) : (
          <span className="text-faint">
            No action plan. That's fine.
          </span>
        )}
      </div>
    </Link>
  );
}
