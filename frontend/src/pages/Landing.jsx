import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, Clock, NotebookPen, Lightbulb, Compass, Check, Sparkles, Eye, PenLine, SkipForward, Bot, CheckCircle2 } from "lucide-react";
import Button from "../components/ui/Button";
import { ALL_TEMPLATES, EXPERIENCE_GROUPS } from "../lib/constants";
import { cx, tileTone } from "../lib/utils";
import LogoMark from "../components/layout/LogoMark";

const miniCards = [
  ["Hackathons", "Team builds & wins", "bg-frame text-ink-900", "text-ink-900/70"],
  ["Campus life", "Clubs, talks & nights", "bg-sage text-paper", "text-paper/70"],
  ["Solo moments", "Quiet wins & shifts", "bg-zest text-paper", "text-paper/70"],
];

const beats = [
  { tag: "Capture", title: "Save what actually happened", icon: NotebookPen,
    body: "Note the event, where it happened, who you went with, or that you went solo, and what stood out." },
  { tag: "Reflect & decide", title: "Answer a few sharp prompts", icon: Lightbulb,
    body: "Unpack why the moment mattered and decide whether you want to act on it or simply keep it." },
  { tag: "Plan", title: "Shape your next move", icon: Compass,
    body: "Turn a spark into a simple personal plan: write your own steps, refine AI suggestions, or skip ahead." },
];

const controls = [
  { icon: Eye, title: "Reflect on your own", body: "Save an entry and walk away. Nothing else is required." },
  { icon: Bot, title: "Use guided reflection", body: "Up to four questions, asked one at a time, each shaped by your last answer." },
  { icon: PenLine, title: "Write your own next steps", body: "Add a plan title and as many tasks as you like, and edit them later." },
  { icon: Sparkles, title: "Ask AI for a plan, then decide", body: "Accept it as it is, or reject it and write your own. Rejecting never deletes your entry." },
  { icon: SkipForward, title: "Skip planning completely", body: "Your experience stays saved with no progress to chase." },
];

const demoOptions = ["What I built or worked on", "The people I worked with", "What I learned", "The challenges"];

function ReflectionDemo() {
  const [picked, setPicked] = useState(null);
  return (
    <div className="nf-card p-5 sm:p-5" aria-live="polite">
      <div className="flex items-center justify-between">
        <span className="nf-eyebrow">Question 1 of up to 4</span>
        <span className=" bg-zest/50 px-2.5 py-0.5 font-mono text-[0.66rem] uppercase tracking-wider text-frame">Hackathon</span>
      </div>
      <p className="mt-4 font-display text-xl leading-snug">Which part of the hackathon did you enjoy the most?</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {demoOptions.map((o) => (
          <button
            key={o} onClick={() => setPicked(o)} aria-pressed={picked === o}
            className={cx(
              " border px-3.5 py-1.5 text-[0.8rem] transition-colors",
              picked === o ? "border-frame bg-frame text-ink-900" : "border-line bg-ink-950 text-muted hover:border-frame-soft hover:text-paper"
            )}
          >
            {o}
          </button>
        ))}
        <span className=" border border-dashed border-line px-3.5 py-1.5 text-[0.8rem] text-faint">Or write your own</span>
      </div>
      <p className="mt-5 min-h-10 border-t border-line pt-4 text-sm text-muted">
        {picked
          ? `Next, it might ask: “What specifically did you enjoy about “${picked.toLowerCase()}”?” Each question builds on your last answer.`
          : "Pick an answer to see how the next question adapts."}
      </p>
    </div>
  );
}

export default function Landing() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <>
      {/* Hero */}
      <section className="nf-aurora bg-ink-900 px-5 pb-16 pt-12 sm:px-8 lg:pb-20 lg:pt-14">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="nf-rise">
            <span className="nf-eyebrow  border border-white/70 bg-white/60 px-3.5 py-1.5 backdrop-blur">
              Student experience journal
            </span>
            <h1 className="mt-6 max-w-xl text-[2.7rem] leading-[1.06] sm:text-[3.4rem]">
              Your memories deserve{" "}
              <span className="bg-[linear-gradient(transparent_62%,var(--color-zest)_62%)] px-1 [box-decoration-break:clone]">more than a camera roll.</span>
            </h1>
            <p className="mt-5 max-w-lg text-[1rem] leading-relaxed text-muted">
              Save the hackathons, late-night talks, and quiet campus afternoons that shaped your week, and let them point toward what comes next.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button to="/register" size="lg" iconRight={ArrowRight}>Save Your Experience</Button>
              <Button to="/#reflection" variant="secondary" size="lg">See AI Reflection</Button>
            </div>
            <div className="mt-6 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
              {miniCards.map(([k, v, box, sub], i) => (
                <div key={k} className={cx("nf-rise nf-lift  px-4 py-3.5 border border-frame", box)} style={{ animationDelay: `${200 + i * 90}ms` }}>
                  <p className={cx("font-mono text-[0.64rem] uppercase tracking-wider", sub)}>{k}</p>
                  <p className="mt-1.5 text-[0.84rem] font-semibold">{v}</p>
                </div>
              ))}
            </div>
          </div>

          <figure className="nf-rise relative  border border-frame bg-ink-900 p-2 shadow-[6px_6px_0_var(--color-zest)]" style={{ animationDelay: "120ms" }}>
            <div className="grid grid-cols-2 gap-2.5">
              <img
                src="/images/hero-studio.jpg" alt="Students gathered and talking in a bright art studio"
                className="aspect-[3/4] w-full  object-cover"
              />
              <img
                src="/images/hero-camera.jpg" alt="Hands holding a camera to film a crowd"
                className="mt-6 aspect-[3/4] w-full  object-cover"
              />
            </div>
            <span className="absolute left-1/2 top-[46%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center  border border-zest bg-frame" aria-hidden="true">
              <LogoMark size={36} />
            </span>

            {/* floating "app" chips, echoing the product */}
            <div className="nf-float absolute left-2 top-8 flex items-center gap-2.5  border border-frame bg-ink-900 px-3 py-2 shadow-[3px_3px_0_var(--color-frame)] sm:-left-6" aria-hidden="true">
              <span className="grid h-8 w-8 place-items-center  bg-zest text-paper"><CheckCircle2 size={16} /></span>
              <span className="leading-tight">
                <span className="block text-[0.78rem] font-bold">Hackathon saved</span>
                <span className="block font-mono text-[0.62rem] text-faint">just now</span>
              </span>
            </div>
            <div className="nf-float-slow absolute bottom-20 right-2 w-44  bg-zest px-3 py-2.5 text-paper border border-frame shadow-[3px_3px_0_var(--color-frame)] sm:-right-6" aria-hidden="true">
              <p className="font-mono text-[0.6rem] uppercase tracking-wider text-paper/70">Backend skills</p>
              <p className="mt-1 font-display text-2xl leading-none">60%</p>
              <div className="mt-2 h-1.5  bg-white/60"><div className="h-full w-3/5  bg-frame" /></div>
            </div>

            <figcaption className="flex items-center justify-between px-2.5 py-3.5 text-[0.78rem] text-paper">
              <span className="font-semibold">Captured in the moment</span>
              <span className="font-mono text-[0.68rem] text-muted">FRAME 01 · 02</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Scrolling experience types */}
      <div className="overflow-hidden bg-frame py-4" aria-hidden="true">
        <div className="nf-marquee flex w-max">
          {[...ALL_TEMPLATES, ...ALL_TEMPLATES].map(({ id, label, icon: Icon }, i) => (
            <span key={`${id}-${i}`} className="mr-3 inline-flex items-center gap-2  border border-white/20 bg-white/10 px-4 py-1.5 text-[0.82rem] text-ink-900">
              <Icon size={14} className="text-zest" /> {label}
            </span>
          ))}
        </div>
      </div>

      {/* How to start */}
      <section id="how" className="scroll-mt-16 bg-ink-800 px-5 py-9 sm:px-8 lg:py-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="nf-eyebrow">How to start</p>
            <h2 className="mt-3 max-w-xs text-4xl leading-[1.12]">Three quiet beats from memory to clarity.</h2>
            <p className="mt-4 max-w-xs text-[0.9rem] text-muted">Begin with one honest experience. Everything else unfolds at your own pace.</p>
            <p className="mt-5 inline-flex items-center gap-2.5  border border-white/80 bg-ink-900 px-4 py-2.5 text-[0.82rem] shadow-sm">
              <Clock size={15} className="text-frame-soft" /> Takes under two minutes to log a moment.
            </p>
          </div>
          <ol className="space-y-3">
            {beats.map(({ tag, title, body, icon: Icon }, i) => (
              <li key={tag} className="nf-card nf-lift flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="font-mono text-[0.66rem] uppercase tracking-wider text-muted"><span className="mr-1.5 font-display text-lg normal-case tracking-normal text-frame-soft">0{i + 1}</span> {tag}</p>
                  <h3 className="mt-1.5 font-sans text-[1.02rem] font-bold tracking-normal">{title}</h3>
                  <p className="mt-1 max-w-md text-[0.85rem] leading-relaxed text-muted">{body}</p>
                </div>
                <span className={cx("grid h-11 w-11 shrink-0 place-items-center ", tileTone(i))}><Icon size={18} /></span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* AI reflection */}
      <section id="reflection" className="scroll-mt-16 px-5 py-9 sm:px-8 lg:py-12">
        <div className="mx-auto grid max-w-6xl items-center gap-6 lg:grid-cols-2">
          <div>
            <p className="nf-eyebrow">Guided reflection</p>
            <h2 className="mt-3 text-4xl leading-[1.12]">Ask for a nudge only when you want one.</h2>
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">
              Guided reflection asks one question at a time, using your saved experience and your earlier answers. It stops at four, can finish early, and always lets you answer in your own words.
            </p>
            <ul className="mt-5 space-y-2.5 text-[0.88rem] text-muted">
              {["Never repeats a question", "Pick a suggestion or write a custom answer", "Skip it and still plan, or don't plan at all"].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><Check size={15} className="text-ok" /> {t}</li>
              ))}
            </ul>
          </div>
          <ReflectionDemo />
        </div>
      </section>

      {/* Control */}
      <section id="control" className="scroll-mt-16 bg-ink-850 px-5 py-9 sm:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl">
          <p className="nf-eyebrow">Your call</p>
          <h2 className="mt-3 max-w-xl text-4xl leading-[1.12]">Not every memory needs to become a to-do.</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {controls.map(({ icon: Icon, title, body }, i) => (
              <div key={title} className="nf-card nf-lift p-4">
                <span className={cx("grid h-11 w-11 place-items-center ", tileTone(i + 1))}><Icon size={18} /></span>
                <h3 className="mt-4 font-sans text-[0.98rem] font-bold tracking-normal">{title}</h3>
                <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted">{body}</p>
              </div>
            ))}
            <blockquote className="relative flex items-center overflow-hidden  bg-frame p-5 font-display text-xl leading-snug text-ink-900 ">
              <span className="pointer-events-none absolute right-0 top-0 h-10 w-10 bg-zest" aria-hidden="true" />
              <span className="relative">The student stays in control. AI only assists when invited.</span>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Templates */}
      <section className="px-5 py-9 sm:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl">
          <h2 className="max-w-xl text-4xl leading-[1.12]">A prompt set for every kind of day.</h2>
          <p className="mt-3 max-w-lg text-[0.95rem] text-muted">Each experience type shows only the prompts that make sense for it.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {EXPERIENCE_GROUPS.map((g) => (
              <div key={g.id} className="nf-card p-5">
                <h3 className="font-sans text-[0.95rem] font-bold tracking-normal">{g.label}</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {g.templates.map(({ id, label, icon: Icon }) => (
                    <li key={id} className={cx("inline-flex items-center gap-2  px-3.5 py-2 text-[0.82rem] font-medium", tileTone(id))}>
                      <Icon size={14} /> {label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 overflow-hidden  bg-frame p-5 text-ink-900  sm:p-6">
            <span className="pointer-events-none absolute right-0 top-0 h-12 w-12 bg-zest" aria-hidden="true" />
            <LogoMark size={170} className="pointer-events-none absolute -bottom-10 right-40 hidden opacity-[0.12] md:block" />
            <div className="relative">
              <h3 className="text-3xl">Begin with one honest experience.</h3>
              <p className="mt-2 text-sm text-ink-900/75">Free to try. Your entries stay yours.</p>
            </div>
            <Button to="/register" variant="accent" size="lg" iconRight={ArrowRight} className="relative">Create your journal</Button>
          </div>
        </div>
      </section>
    </>
  );
}
