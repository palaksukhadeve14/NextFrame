import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Check, X, ListChecks, Bot, Lock } from "lucide-react";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import ProgressBar from "../components/ui/ProgressBar";
import StatCard from "../components/ui/StatCard";
import { TextInput } from "../components/ui/Field";
import PlanCard from "../components/plan/PlanCard";
import TaskList from "../components/plan/TaskList";
import AiPlanConversation from "../components/plan/AiPlanConversation";
import { BackLink, EmptyState, ErrorNote, PageHeader, Spinner, SuccessNote } from "../components/ui/Feedback";
import { friendlyErrorMessage } from "../lib/errors";
import useAsync from "../hooks/useAsync";
import { PLAN_STATUS } from "../lib/constants";
import { planSchema } from "../lib/schemas";
import { cx, planProgress } from "../lib/utils";
import * as api from "../services/api";

/* ───── My Action Plans ───── */
const FILTERS = [["all", "All"], ["active", "Active"], ["completed", "Completed"]];

export function MyPlans() {
  const { data, loading, error } = useAsync(() => api.listPlans(), []);
  const [filter, setFilter] = useState("all");
  if (loading && !data) return <Spinner />;
  if (error) return <ErrorNote message={error} />;

  const plans = data ?? [];
  const items = filter === "all" ? plans : plans.filter((p) => p.status === filter);

  // Progress is always counted from the tasks themselves, per plan.
  const totalTasks = plans.reduce((n, p) => n + (p.tasks?.length ?? 0), 0);
  const tasksCompleted = plans.reduce((n, p) => n + (p.tasks ?? []).filter((t) => t.status === "completed").length, 0);
  const overallPercent = totalTasks ? Math.round(tasksCompleted / totalTasks * 100) : 0;
  const activePlans = plans.filter((p) => p.status === "active").length;
  const completedPlans = plans.filter((p) => p.status === "completed").length;
  const inProgress = plans.filter((p) => p.status === "active" && (p.tasks ?? []).some((t) => t.status === "completed")).length;

  return (
    <>
      <PageHeader eyebrow="Plans" title="My action plans" subtitle="Every plan you wrote or accepted, each with its own tasks and progress." />
      {plans.length === 0 ? (
        <EmptyState
          icon={ListChecks} title="No action plans yet"
          body="That's completely fine. When an experience sparks a next step, add a plan from its page."
          action={<Button to="/experiences" variant="secondary">Browse experiences</Button>}
        />
      ) : (
        <>
          <section className="nf-card mb-4 p-5">
            <p className="nf-eyebrow">Overall progress</p>
            <p className="mt-2 font-display text-5xl">{overallPercent}<span className="text-2xl text-muted">%</span></p>
            <p className="mb-4 mt-1 text-sm text-muted">
              {tasksCompleted} of {totalTasks} tasks completed across {plans.length} {plans.length === 1 ? "plan" : "plans"}
            </p>
            <ProgressBar percent={overallPercent} label="Overall progress" />
          </section>

          <section className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3">
            <StatCard tone="deep" label="Active plans" value={activePlans} />
            <StatCard tone="lime" label="In progress" value={inProgress} />
            <StatCard tone="sage" label="Completed plans" value={completedPlans} />
          </section>

          <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter plans">
            {FILTERS.map(([key, label]) => (
              <button
                key={key} onClick={() => setFilter(key)} aria-pressed={filter === key}
                className={cx(
                  " border px-3.5 py-1.5 text-[0.8rem] transition-colors",
                  filter === key ? "border-frame-soft bg-frame/20 text-paper" : "border-line text-muted hover:text-paper"
                )}
              >
                {label} <span className="font-mono text-[0.65rem] text-faint">{key === "all" ? plans.length : plans.filter((p) => p.status === key).length}</span>
              </button>
            ))}
          </div>
          {items.length === 0 ? <p className="text-sm text-muted">No plans in this view.</p> : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map((p) => <PlanCard key={p.id} plan={p} />)}</div>
          )}
        </>
      )}
    </>
  );
}


/* ───── AI Plan: adaptive questions, then a preview to accept or reject. Nothing is saved until accepted. ───── */
export function AIPlanReview() {
  const { experienceId } = useParams();
  const navigate = useNavigate();
  const { data: exp } = useAsync(() => api.getExperience(experienceId), [experienceId]);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const accept = async () => {
    if (busy || !preview) return; // no duplicate submissions
    setBusy(true); setErr("");
    try {
      const saved = await api.acceptAiPlan({ experienceId, title: preview.title, tasks: preview.tasks });
      // Shown as saved only after the backend confirms.
      navigate(`/plans/${saved.id}`, { state: { notice: "Plan accepted and saved to your action plans." } });
    } catch (e) {
      setErr(friendlyErrorMessage(e)); setBusy(false); // the preview stays so the student can try again
    }
  };

  // Rejecting makes no API call: no ActionPlan was ever created, so there is nothing to delete.
  // It returns to the editable manual plan, where the student can write their own version.
  const reject = () => navigate(`/experiences/${experienceId}/plan/new`, { replace: true });

  // No preview yet: Gemini asks its questions, one at a time.
  if (!preview) {
    return (
      <>
        <BackLink to={`/experiences/${experienceId}`}>{exp?.title ?? "Experience"}</BackLink>
        <PageHeader
          eyebrow="AI planning" title="A few questions, then your plan"
          subtitle="Gemini asks what it still needs to know about your entry, and writes the plan as soon as it has enough. At most four questions."
        />
        <div className="max-w-2xl">
          <AiPlanConversation experienceId={experienceId} onPlanReady={setPreview} />
        </div>
      </>
    );
  }

  return (
    <>
      <BackLink to={`/experiences/${experienceId}`}>{preview.experienceTitle ?? exp?.title ?? "Experience"}</BackLink>
      <PageHeader eyebrow="AI suggestion" title="Preview this plan" subtitle="It's a suggestion built from your entry and your answers, and it isn't saved yet. Accept it to keep it, or reject it and write your own." />
      <div className="max-w-2xl space-y-4">
        <ErrorNote message={err} />
        <div className="nf-card p-4 sm:p-5">
          <div className="flex items-center gap-2"><Badge tone="warn">Preview, not saved</Badge><Badge><Bot size={11} /> AI suggestion</Badge></div>
          <h2 className="mt-4 text-3xl">{preview.title}</h2>
          <div className="mt-5"><TaskList tasks={preview.tasks.map((t, i) => ({ id: i, title: t.title, status: "active" }))} /></div>
          <p className="mt-4 flex items-center gap-2 text-xs text-faint"><Lock size={12} /> Once accepted, the plan can't be edited, but you can tick off tasks.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" icon={Check} onClick={accept} loading={busy} disabled={busy}>Accept plan</Button>
          <Button size="lg" variant="secondary" icon={X} onClick={reject} disabled={busy}>Reject plan</Button>
        </div>
      </div>
    </>
  );
}


/* ───── Personal Plan Editor (create only: a saved plan can't be edited) ───── */
export function PlanEditor() {
  const { experienceId } = useParams();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const { register, control, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(planSchema),
    defaultValues: { title: "", tasks: [{ title: "" }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "tasks" });
  const { data: exp } = useAsync(() => api.getExperience(experienceId), [experienceId]);

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const saved = await api.createPlan({ experienceId, ...values });
      navigate(`/plans/${saved.id}`, { state: { notice: "Plan saved to your action plans." } });
    } catch (e) {
      setServerError(friendlyErrorMessage(e));
    }
  };

  // Planning is optional: submitting a completely empty plan just skips it (no ActionPlan is created).
  const submit = (e) => {
    const v = getValues();
    if (!v.title.trim() && v.tasks.every((t) => !t.title.trim())) {
      e.preventDefault();
      navigate(`/experiences/${experienceId}`, { state: { notice: "Your experience is saved. No plan was created." } });
      return;
    }
    return handleSubmit(onSubmit)(e);
  };

  return (
    <>
      <BackLink to={`/experiences/${experienceId}`}>{exp?.title ?? "Experience"}</BackLink>
      <PageHeader
        eyebrow="Your plan" title="Write your own next steps"
        subtitle="Give it a title and add as many tasks as you like. It becomes active when you save, and can't be edited after that."
      />

      <form onSubmit={submit} noValidate className="nf-card max-w-2xl space-y-4 p-4 sm:p-5">
        <ErrorNote message={serverError} />
        <TextInput label="Plan title" placeholder="e.g. Improve my backend development skills" error={errors.title?.message} {...register("title")} />
        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-[0.85rem] font-semibold">Tasks</legend>
          {fields.map((f, i) => (
            <div key={f.id} className="flex items-start gap-2">
              <div className="flex-1">
                <input
                  className="nf-input" placeholder={`Task ${i + 1}`} aria-label={`Task ${i + 1}`}
                  aria-invalid={!!errors.tasks?.[i]?.title} {...register(`tasks.${i}.title`)}
                />
                {errors.tasks?.[i]?.title && <p role="alert" className="mt-1 text-xs text-bad">{errors.tasks[i].title.message}</p>}
              </div>
              <button
                type="button" onClick={() => remove(i)} disabled={fields.length === 1} aria-label={`Remove task ${i + 1}`}
                className="grid h-[2.5rem] w-10 shrink-0 place-items-center border border-ink-600 text-muted hover:border-bad hover:text-bad disabled:opacity-40"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          {errors.tasks?.root && <p role="alert" className="text-xs text-bad">{errors.tasks.root.message}</p>}
          {errors.tasks?.message && <p role="alert" className="text-xs text-bad">{errors.tasks.message}</p>}
          <Button variant="ghost" size="sm" icon={Plus} onClick={() => append({ title: "" })}>Add task</Button>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <Button type="submit" size="lg" loading={isSubmitting}>Save and activate plan</Button>
          <Button to={`/experiences/${experienceId}`} variant="ghost" size="lg">Skip planning</Button>
        </div>
      </form>
    </>
  );
}

/* ───── Action Plan Details: tasks and progress ───── */
export function PlanDetails() {
  const { id } = useParams();
  const notice = useLocation().state?.notice;
  const { data: plan, loading, error, setData } = useAsync(() => api.getPlan(id), [id]);
  const [busyId, setBusyId] = useState(null);
  const [err, setErr] = useState("");

  if (loading && !plan) return <Spinner />;
  if (error) return <ErrorNote message={error} />;

  const meta = PLAN_STATUS[plan.status];
  const { total, done, percent } = planProgress(plan);
  const completed = plan.status === "completed"; // completed plans are locked

  const setTask = async (taskId) => {
    if (completed) return;
    const task = plan.tasks.find((t) => t.id === taskId);
    setBusyId(taskId); setErr("");
    try {
      // Reflect what the backend returns (task statuses, progress and plan status), not a local guess.
      const updated = await api.updateTaskStatus(id, taskId, task.status === "completed" ? "active" : "completed");

      setData({ ...plan, ...updated });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <BackLink to="/plans">My action plans</BackLink>
      <PageHeader
        eyebrow={`From ${plan.experienceTitle}`} title={plan.title}
        actions={<>
          <Button to={`/experiences/${plan.experienceId}`} variant="ghost">View entry</Button>
        </>}
      />
      <div className="max-w-2xl space-y-4">
        <SuccessNote message={notice} />
        <ErrorNote message={err} />
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={meta.tone}>{meta.label}</Badge>
          <Badge>{plan.source === "ai" ? "AI-generated plan" : "Written by you"}</Badge>

        </div>

        <div className="nf-card p-4">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-sm text-muted">{done} of {total} tasks completed</span>
            <span className="font-display text-3xl">{percent}%</span>
          </div>
          <ProgressBar percent={percent} label="Plan progress" />
          {completed && <p className="mt-3 text-sm text-ok">Every task is done. Nicely finished.</p>}
        </div>

        <TaskList tasks={plan.tasks} onToggle={completed ? undefined : setTask} busyId={busyId} />
        {completed && <p className="flex items-center gap-2 text-xs text-faint"><Lock size={12} /> This plan is completed, so its tasks are locked.</p>}
        {!completed && (
          <p className="flex items-center gap-2 text-xs text-faint"><Lock size={12} /> A saved plan can't be edited. Tick tasks off as you go.</p>
        )}
      </div>
    </>
  );
}
