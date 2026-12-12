import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bot, Sparkles, PenLine, ArrowRight } from "lucide-react";
import Button from "../ui/Button";
import { ErrorNote } from "../ui/Feedback";
import { MAX_PLANS_PER_EXPERIENCE } from "../../lib/constants";
import * as api from "../../services/api";

const sourceLabel = (plan) => (plan.source === "ai" ? "AI plan" : "Your plan");

/**
 * The "Plan Next Steps with AI" card.
 *
 * It reads the plans that are actually saved, so it never offers something the
 * database would refuse: no second AI plan, and nothing past two plans.
 * A rejected preview is never saved, so it simply leaves this card in its
 * "generate" state.
 */
export default function AiPlanCard({ experience, className = "" }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const experienceId = experience?.id;
  const plans = experience?.plans ?? [];
  const aiPlan = plans.find((plan) => plan.source === "ai");
  const slotsLeft = Math.max(MAX_PLANS_PER_EXPERIENCE - plans.length, 0);

  const generate = async () => {
    // Guard against a second request while one is already running.
    if (busy || !experienceId) return;
    setBusy(true);
    setError("");
    try {
      const preview = await api.generateAiPlan(experienceId);
      // Nothing is stored: the preview travels in navigation state only.
      navigate(`/experiences/${experienceId}/plan/review`, { state: { preview } });
    } catch (e) {
      setError(e.message || "We couldn't generate a plan just now. Please try again.");
      setBusy(false);
    }
  };

  /* Case C: two plans already exist - offer no way to create another. */
  if (slotsLeft === 0) {
    return (
      <div className={`nf-card p-4 ${className}`}>
        <span className="grid h-10 w-10 place-items-center border border-line bg-ink-800 text-frame-soft">
          <Bot size={18} />
        </span>
        <h2 className="mt-3 text-xl">You've reached the limit</h2>
        <p className="mt-1.5 text-sm text-muted">
          You already have {plans.length} action plans for this experience, which is the
          maximum of {MAX_PLANS_PER_EXPERIENCE}. Here they are:
        </p>
        <ul className="mt-3 space-y-2">
          {plans.map((plan) => (
            <li key={plan.id}>
              <Button
                to={`/plans/${plan.id}`}
                variant="secondary"
                size="sm"
                className="w-full justify-between"
                iconRight={ArrowRight}
              >
                <span className="truncate">{sourceLabel(plan)}: {plan.title}</span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  /* Case B: an AI plan is already saved - never generate a second one. */
  if (aiPlan) {
    return (
      <div className={`nf-card p-4 ${className}`}>
        <span className="grid h-10 w-10 place-items-center border border-line bg-ink-800 text-frame-soft">
          <Bot size={18} />
        </span>
        <h2 className="mt-3 text-xl">Your AI action plan</h2>
        <p className="mt-1.5 text-sm text-muted">
          You've already created an AI-powered action plan for this experience.
        </p>
        <div className="mt-4 space-y-2">
          <Button to={`/plans/${aiPlan.id}`} className="w-full" iconRight={ArrowRight}>
            View your AI plan
          </Button>
          <Button
            to={`/experiences/${experienceId}/plan/new`}
            variant="secondary"
            icon={PenLine}
            className="w-full"
          >
            Write your own plan
          </Button>
        </div>
        <p className="mt-3 text-xs text-faint">
          You have {slotsLeft} of {MAX_PLANS_PER_EXPERIENCE} plan slots left for this experience.
        </p>
      </div>
    );
  }

  /* Case A and Case D: no saved AI plan, and at least one slot is free. */
  return (
    <div className={`nf-card p-4 ${className}`}>
      <span className="grid h-10 w-10 place-items-center border border-line bg-ink-800 text-frame-soft">
        <Sparkles size={18} />
      </span>
      <h2 className="mt-3 text-xl">Plan next steps with AI</h2>
      <p className="mt-1.5 text-sm text-muted">
        Turn what you wrote into a few concrete next steps. You'll see the suggestion
        first, and nothing is saved unless you accept it.
      </p>

      {error && <div className="mt-3"><ErrorNote message={error} /></div>}

      <div className="mt-4 space-y-2">
        <Button
          onClick={generate}
          loading={busy}
          disabled={busy}
          icon={busy ? undefined : Sparkles}
          className="w-full"
        >
          {busy ? "Generating your plan…" : error ? "Try again" : "Plan Next Steps with AI"}
        </Button>
        <Button
          to={`/experiences/${experienceId}/plan/new`}
          variant="secondary"
          icon={PenLine}
          className="w-full"
          aria-disabled={busy}
        >
          Write your own plan
        </Button>
      </div>

      <p className="mt-3 text-xs text-faint" aria-live="polite">
        {busy
          ? "Asking Gemini for a few next steps. Nothing is saved until you accept."
          : `${slotsLeft} of ${MAX_PLANS_PER_EXPERIENCE} plan slots available for this experience.`}
      </p>
    </div>
  );
}
