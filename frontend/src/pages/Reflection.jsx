import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Sparkles, Check } from "lucide-react";
import Button from "../components/ui/Button";
import { TextArea } from "../components/ui/Field";
import ProgressBar from "../components/ui/ProgressBar";
import { BackLink, ErrorNote, PageHeader, Spinner } from "../components/ui/Feedback";
import { MAX_REFLECTION_QUESTIONS } from "../lib/constants";
import { cx } from "../lib/utils";
import * as api from "../services/api";

export default function Reflection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exp, setExp] = useState(null);
  const [session, setSession] = useState(null);
  const [choice, setChoice] = useState("");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        setBusy("Preparing your first question…");
        setExp(await api.getExperience(id));
        setSession(await api.startSession(id));
      } catch (e) {
        setError(e.message);
      } finally {
        setBusy("");
      }
    })();
  }, [id]);

  if (!session && !error) return <Spinner label={busy || "Loading…"} />;
  if (!session) return <ErrorNote message={error} />;

  const finished = session.status !== "in_progress";
  const current = finished ? null : session.questions.at(-1);
  const answered = session.questions.filter((q) => q.answer);
  const answer = choice || custom.trim();

  const submit = async () => {
    setError(""); setBusy("Thinking about your answer…");
    try {
      setSession(await api.answerSession(session.id, answer));
      setChoice(""); setCustom("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const generate = async () => {
    setError(""); setBusy("Drafting a plan from your answers…");
    try {
      const preview = await api.generatePlan(session.id); // preview only, nothing is saved yet
      navigate(`/experiences/${id}/plan/review`, { state: { preview } });
    } catch (e) {
      setError(e.message); // the saved experience is never lost if AI fails
      setBusy("");
    }
  };

  return (
    <>
      <BackLink to={`/experiences/${id}`}>{exp?.title ?? "Experience"}</BackLink>
      <PageHeader
        eyebrow="Guided reflection" title={finished ? "Reflection complete" : "One question at a time"}
        subtitle="Optional. Answer with a suggestion or in your own words, and leave whenever you like."
      />
      <div className="max-w-2xl space-y-5">
        <ErrorNote message={error} />

        {answered.length > 0 && (
          <ol className="space-y-2" aria-label="Your earlier answers">
            {answered.map((q, i) => (
              <li key={i} className=" border border-line bg-ink-950/60 px-4 py-3">
                <p className="text-xs text-faint">{q.question}</p>
                <p className="mt-0.5 flex items-center gap-2 text-sm"><Check size={14} className="text-ok" /> {q.answer}</p>
              </li>
            ))}
          </ol>
        )}

        {!finished && current && (
          <section className="nf-card p-4 sm:p-5" aria-live="polite">
            <div className="mb-3 flex items-center justify-between gap-4">
              <span className="nf-eyebrow">Question {session.questions.length} of up to {MAX_REFLECTION_QUESTIONS}</span>
              <div className="w-28"><ProgressBar percent={(answered.length / MAX_REFLECTION_QUESTIONS) * 100} label="Reflection progress" /></div>
            </div>
            <h2 className="text-2xl leading-snug">{current.question}</h2>
            <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Suggested answers">
              {current.options.map((o) => (
                <button
                  key={o} type="button" role="radio" aria-checked={choice === o && !custom.trim()}
                  onClick={() => {
                    if (choice === o) {
                      setChoice("");
                    } else {
                      setChoice(o);
                      setCustom("");
                    }
                  }}
                  className={cx(
                    " border px-4 py-2 text-[0.85rem] transition-colors",
                    choice === o && !custom.trim() ? "border-frame-soft bg-frame/20 text-paper" : "border-line text-muted hover:border-ink-600 hover:text-paper"
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
            {current.allowCustomAnswer && (
              <div className="mt-5">
                <TextArea label="Or answer in your own words" optional rows={3} value={custom} disabled={Boolean(choice)} onChange={(e) => setCustom(e.target.value)} />
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button onClick={submit} disabled={!answer} loading={!!busy}>{busy ? busy : "Submit answer"}</Button>
              <Button to={`/experiences/${id}/next`} variant="ghost">Stop for now</Button>
            </div>
          </section>
        )}

        {finished && (
          <section className="nf-card p-4 sm:p-5">
            <span className="grid h-10 w-10 place-items-center  border border-line bg-ink-800 text-ok"><Check size={18} /></span>
            <h2 className="mt-4 text-2xl">That's enough to work with.</h2>
            <p className="mt-2 text-sm text-muted">What would you like to do next? Every option is optional.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {session.status === "ready_to_plan" && (
                <Button icon={Sparkles} onClick={generate} loading={!!busy}>{busy || "Generate with AI"}</Button>
              )}
              <Button to={`/experiences/${id}`} variant="ghost">Skip for now</Button>
            </div>
            {session.status === "completed" && <p className="mt-4 text-xs text-faint">You already accepted a plan from this reflection. Find it in My Action Plans.</p>}
          </section>
        )}
      </div>
    </>
  );
}
