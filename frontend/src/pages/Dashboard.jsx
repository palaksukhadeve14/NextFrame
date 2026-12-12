import { Link } from "react-router-dom";
import { Plus, BookOpen, ArrowRight, ShieldCheck } from "lucide-react";
import Button from "../components/ui/Button";
import StatCard from "../components/ui/StatCard";
import ProgressBar from "../components/ui/ProgressBar";
import ExperienceCard from "../components/experience/ExperienceCard";
import PlanCard from "../components/plan/PlanCard";
import { EmptyState, ErrorNote, Spinner } from "../components/ui/Feedback";
import useAsync from "../hooks/useAsync";
import { useAuth } from "../context/AuthContext";
import { planProgress } from "../lib/utils";
import * as api from "../services/api";

function SectionHead({ title, to, linkLabel }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-2xl">{title}</h2>
      {to && <Link to={to} className="inline-flex items-center gap-1 text-[0.82rem] text-muted hover:text-paper">{linkLabel} <ArrowRight size={14} /></Link>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useAsync(async () => {
    const [stats, experiences, plans] = await Promise.all([api.getDashboard(), api.listExperiences(), api.listPlans()]);
    return { stats, experiences, plans };
  }, []);

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorNote message={error} />;
  const { stats, experiences, plans } = data;
  const visiblePlans = plans.slice(0, 3);


  const firstName = user.name.split(" ")[0];
  const initials = user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const activePlans = plans.filter((p) => p.status === "active").slice(0, 4);

  return (
    <>
      {/* Hero: greeting + quick actions on the left, live progress panel on the right */}
      <header
        className="nf-rise relative mb-4 grid overflow-hidden border border-paper bg-frame text-ink-900 lg:grid-cols-[1.4fr_1fr]"
        style={{ backgroundImage: "linear-gradient(rgba(245,244,239,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245,244,239,0.06) 1px, transparent 1px)", backgroundSize: "28px 28px" }}
      >
        <span className="pointer-events-none absolute right-0 top-0 h-12 w-12 bg-zest" aria-hidden="true" />
        <div className="relative p-5 sm:p-6">
          <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-wider text-ink-900/70">
            <span className="h-2 w-2 bg-zest" /> Dashboard
          </p>
          <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">{`Hi ${firstName}, what happened lately?`}</h1>
          <p className="mt-2 max-w-md text-[0.95rem] text-ink-900/75">Log a moment, revisit an old one, or check how your plans are moving.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button to="/experiences/new" variant="accent" size="lg" icon={Plus}>New experience</Button>
            <Button to="/experiences" variant="secondary" size="lg" icon={BookOpen}>My experiences</Button>
          </div>
        </div>
        <div className="relative border-t border-ink-900/25 bg-paper/25 p-5 sm:p-6 lg:border-l lg:border-t-0">
          <p className="font-mono text-[0.68rem] uppercase tracking-wider text-ink-900/70">Overall progress</p>
          <p className="mt-2 font-display text-6xl leading-none">{stats.overallPercent}<span className="text-3xl text-zest">%</span></p>
          <p className="mt-2 text-sm text-ink-900/75">
            {stats.totalTasks === 0 ? "Starts when you keep an action plan." : `${stats.tasksCompleted} of ${stats.totalTasks} tasks completed`}
          </p>
          <div className="mt-4 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats.overallPercent} aria-label="Overall progress">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={`h-3 flex-1 ${stats.overallPercent > i * 10 ? "bg-zest" : "bg-ink-900/25"}`} />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[["Active", stats.activePlans], ["In progress", stats.inProgress], ["Done", stats.completedPlans]].map(([l, v]) => (
              <div key={l} className="border border-ink-900/25 px-2 py-1.5">
                <p className="font-display text-xl leading-none">{v}</p>
                <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-wider text-ink-900/70">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <section aria-label="Overview" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatCard tone="deep" label="Experiences" value={stats.experiences} />
        <StatCard tone="sage" label="Action plans" value={stats.totalPlans} />
        <StatCard tone="lime" label="Active" value={stats.activePlans} />
        <StatCard tone="mist" label="Completed" value={stats.completedPlans} />
        <StatCard tone="deep" label="Tasks done" value={stats.tasksCompleted} hint={`of ${stats.totalTasks}`} />
        <StatCard tone="sage" label="In progress" value={stats.inProgress} />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        {/* Main column */}
        <div className="space-y-5">
          <section>
            <SectionHead title="My experiences" to="/experiences" linkLabel="See all" />
            {experiences.length === 0 ? (
              <EmptyState
                icon={BookOpen} title="Your journal is empty"
                body="Start with one honest experience. It takes under two minutes."
                action={<>
                  <Button to="/experiences/new" icon={Plus}>Add experience</Button>
                </>}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {experiences.slice(0, 4).map((e) => <ExperienceCard key={e.id} experience={e} />)}
              </div>
            )}
          </section>

          <section>
            <SectionHead title="My action plans" to="/plans" linkLabel="See all" />
            {visiblePlans.length === 0 ? (
              <p className="nf-card p-4 text-sm text-muted">No action plans yet, and that's fine. Plans are optional.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {visiblePlans.map((p) => <PlanCard key={p.id} plan={p} />)}
              </div>
            )}
          </section>
        </div>

        {/* Side rail */}
        <aside className="space-y-5">
          <section>
            <SectionHead title="My progress" to="/progress" linkLabel="Details" />
            <div className="nf-card p-4">
              {stats.totalTasks === 0 ? (
                <p className="text-sm text-muted">Progress appears here only if you choose to keep an action plan. No plan is fine too.</p>
              ) : (
                <>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-sm text-muted">{stats.tasksCompleted} of {stats.totalTasks} tasks completed</span>
                    <span className="font-display text-2xl">{stats.overallPercent}%</span>
                  </div>
                  <ProgressBar percent={stats.overallPercent} label="Overall progress" />
                  {activePlans.length > 0 && (
                    <ul className="mt-4 space-y-3 border-t border-line pt-3">
                      {activePlans.map((p) => {
                        const { done, total, percent } = planProgress(p);
                        return (
                          <li key={p.id}>
                            <Link to={`/plans/${p.id}`} className="block hover:text-frame-soft">
                              <div className="flex items-baseline justify-between gap-3 text-[0.82rem]">
                                <span className="truncate font-semibold">{p.title}</span>
                                <span className="shrink-0 font-mono text-[0.68rem] text-faint">{done}/{total}</span>
                              </div>
                              <ProgressBar percent={percent} label={`${p.title} progress`} className="mt-1" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </div>
          </section>

          <section>
            <SectionHead title="My profile" to="/profile" linkLabel="Update" />
            <div className="nf-card p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center border border-paper bg-zest font-display text-lg font-semibold">{initials}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate font-mono text-[0.68rem] text-faint">{user.email}</p>
                </div>
              </div>
              {user.interests.length === 0 ? (
                <p className="mt-3 text-sm text-muted">No interests added yet. They help personalise reflection questions and action plans.</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-2" aria-label="Interests">
                  {user.interests.map((i) => <li key={i} className="border border-frame bg-zest/40 px-2.5 py-0.5 font-mono text-[0.68rem] text-frame">{i}</li>)}
                </ul>
              )}
            </div>
          </section>

          <div className="border border-paper bg-zest p-4">
            <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-wider"><ShieldCheck size={13} /> Your control</p>
            <p className="mt-2 font-display text-lg leading-snug">The student stays in control. AI only assists when invited.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
