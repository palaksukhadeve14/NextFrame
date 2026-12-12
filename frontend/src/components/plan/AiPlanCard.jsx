
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bot, Sparkles, PenLine, ArrowRight } from "lucide-react";
import Button from "../ui/Button";
import { ErrorNote } from "../ui/Feedback";
import { MAX_PLANS_PER_EXPERIENCE } from "../../lib/constants";
import * as api from "../../services/api";

const getValidPlans = (plans) =>
  Array.isArray(plans)
    ? plans.filter(
        (plan) =>
          plan &&
          typeof plan.id === "string" &&
          plan.id.trim().length > 0 &&
          (plan.source === "ai" || plan.source === "student")
      )
    : [];

const getPlanLabel = (plan) =>
  plan.source === "ai" ? "View AI plan" : "View your plan";

export default function AiPlanCard({ experience, className = "" }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const experienceId =
    typeof experience?.id === "string" && experience.id.trim()
      ? experience.id
      : null;

  const plans = getValidPlans(experience?.plans);
  const aiPlan = plans.find((plan) => plan.source === "ai");

  const slotsLeft = Math.max(
    MAX_PLANS_PER_EXPERIENCE - plans.length,
    0
  );

  const generate = async () => {
    if (busy || !experienceId) return;

    setBusy(true);
    setError("");

    try {
      const preview = await api.generateAiPlan(experienceId);

      navigate(`/experiences/${experienceId}/plan/review`, {
        state: { preview },
      });
    } catch (err) {
      setError(
        err?.message ||
          "We couldn't generate a plan just now. Please try again."
      );
      setBusy(false);
    }
  };

  const cardClass = `nf-card p-4 ${className}`;

  if (!experienceId) {
    return (
      <div className={cardClass}>
        <h2 className="text-xl">Action planning unavailable</h2>
        <p className="mt-1.5 text-sm text-muted">
          We couldn't identify this experience. Please refresh the page
          and try again.
        </p>
      </div>
    );
  }

  if (slotsLeft === 0) {
    return (
      <div className={cardClass}>
        <span className="grid h-10 w-10 place-items-center border border-line bg-ink-800 text-frame-soft">
          <Bot size={18} aria-hidden="true" />
        </span>

        <h2 className="mt-3 text-xl">You've reached the limit</h2>

        <p className="mt-1.5 text-sm text-muted">
          You already have the maximum of {MAX_PLANS_PER_EXPERIENCE} action
          plans for this experience. You can view them here:
        </p>

        <ul className="mt-3 space-y-2">
          {plans.map((plan) => (
            <li key={plan.id}>
              <Button
                to={`/plans/${plan.id}`}
                variant="secondary"
                iconRight={ArrowRight}
                className="w-full"
              >
                {getPlanLabel(plan)}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (aiPlan) {
    return (
      <div className={cardClass}>
        <span className="grid h-10 w-10 place-items-center border border-line bg-ink-800 text-frame-soft">
          <Bot size={18} aria-hidden="true" />
        </span>

        <h2 className="mt-3 text-xl">Your AI action plan</h2>

        <p className="mt-1.5 text-sm text-muted">
          You've already created an AI-powered action plan for this
          experience.
        </p>

        <div className="mt-4 space-y-2">
          <Button
            to={`/plans/${aiPlan.id}`}
            className="w-full"
            iconRight={ArrowRight}
          >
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
          You have {slotsLeft} of {MAX_PLANS_PER_EXPERIENCE} plan slots
          remaining.
        </p>
      </div>
    );
  }

  return (
    <div className={cardClass}>
      <span className="grid h-10 w-10 place-items-center border border-line bg-ink-800 text-frame-soft">
        <Sparkles size={18} aria-hidden="true" />
      </span>

      <h2 className="mt-3 text-xl">Plan next steps with AI</h2>

      <p className="mt-1.5 text-sm text-muted">
        Turn what you wrote into a few concrete next steps. You'll see
        the suggestion first, and nothing is saved unless you accept it.
      </p>

      {error && (
        <div className="mt-3" role="alert">
          <ErrorNote message={error} />
        </div>
      )}

      <div className="mt-4 space-y-2">
        <Button
          onClick={generate}
          loading={busy}
          disabled={busy}
          icon={busy ? undefined : Sparkles}
          className="w-full"
        >
          {busy
            ? "Generating your plan…"
            : error
              ? "Try again"
              : "Plan Next Steps with AI"}
        </Button>

        <Button
          to={`/experiences/${experienceId}/plan/new`}
          variant="secondary"
          icon={PenLine}
          className="w-full"
          disabled={busy}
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
