import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Bot, PenLine, SkipForward } from "lucide-react";
import Button from "../components/ui/Button";
import { BackLink, ErrorNote, Spinner } from "../components/ui/Feedback";
import useAsync from "../hooks/useAsync";

function Option({ icon: Icon, title, body, children }) {
  return (
    <div className="nf-card flex h-full flex-col p-4">
      <span className="grid h-10 w-10 place-items-center  border border-line bg-ink-800 text-frame-soft"><Icon size={18} /></span>
      <h3 className="mt-4 font-sans text-[1rem] font-bold tracking-normal">{title}</h3>
      <p className="mt-1.5 flex-1 text-[0.85rem] leading-relaxed text-muted">{body}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

/** Screen: Next-Step Choice. Reached right after saving an experience. */
export default function NextStep() {
  const { id } = useParams();
  const { data: exp, loading, error } = useAsync(() => api.getExperience(id), [id]);

  if (loading) return <Spinner />;
  if (error) return <ErrorNote message={error} />;


  return (
    <>
      <BackLink to={`/experiences/${id}`}>View entry</BackLink>
      <div className="mb-5 max-w-2xl">
        <p className="inline-flex items-center gap-2 text-sm text-ok"><CheckCircle2 size={16} /> “{exp.title}” is saved.</p>
        <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">What would you like to do next?</h1>
        <p className="mt-2 text-[0.95rem] text-muted">Your experience is safe either way. Nothing below is required.</p>
      </div>


      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Option icon={PenLine} title="Write your own plan" body="Add a plan title and your own tasks. It becomes active as soon as you save it.">
          <Button to={`/experiences/${id}/plan/new`} variant="secondary" className="w-full">Write my plan</Button>
        </Option>

        <Option
          icon={Bot}
          title="Generate an action plan with AI"
          body="Answer a few personalized reflection questions. Gemini will use your answers to create an action plan for you to review."
        >
          <Button
            to={`/experiences/${id}/reflect`}
            className="w-full"
          >
            Start guided reflection
          </Button>
        </Option>

        <Option icon={SkipForward} title="Skip for now" body="Keep the entry as a memory. You can plan or reflect later, or never.">
          <Button to="/dashboard" variant="secondary" className="w-full">Go to dashboard</Button>
        </Option>
      </div>
      <p className="mt-6 text-xs text-faint">
        Prefer to reflect without AI? Re-read your <Link to={`/experiences/${id}`} className="underline underline-offset-4">entry</Link> any time.
      </p>
    </>
  );
}
