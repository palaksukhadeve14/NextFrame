import { Link } from "react-router-dom";
import { Bot, PenLine } from "lucide-react";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import { PLAN_STATUS } from "../../lib/constants";
import { planProgress } from "../../lib/utils";

export default function PlanCard({ plan }) {
  const { total, done, percent } = planProgress(plan);
  const meta = PLAN_STATUS[plan.status] ?? PLAN_STATUS.active;
  return (
    <Link to={`/plans/${plan.id}`} className="nf-card block p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={meta.tone}>{meta.label}</Badge>
        <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] text-faint">
          {plan.source === "ai" ? <Bot size={12} /> : <PenLine size={12} />}
          {plan.source === "ai" ? "AI plan" : "Written by you"}
        </span>
      </div>
      <h3 className="mt-3 font-sans text-[1.02rem] font-bold tracking-normal">{plan.title}</h3>
      <p className="mt-1 text-xs text-faint">From {plan.experienceTitle}</p>
      <div className="mt-4">
        <ProgressBar percent={percent} label={`${plan.title} progress`} />
        <p className="mt-2 text-xs text-muted">{done} of {total} tasks · {percent}%</p>
      </div>
    </Link>
  );
}
