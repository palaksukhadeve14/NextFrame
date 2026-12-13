import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Check, CornerDownLeft } from "lucide-react";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { ErrorNote, Spinner } from "../ui/Feedback";
import { TextArea } from "../ui/Field";
import { cx } from "../../lib/utils";
import * as api from "../../services/api";

const DEFAULT_MAX_QUESTIONS = 4;

/** Only one suggestion is active at a time: clicking the active one clears it. */
export function toggleOptionSelection(current, option) {
  return current === option ? null : option;
}

/** Exactly one answer is sent: the chosen suggestion, otherwise the typed text. */
export function composeAnswer(selected, draft) {
  return selected ?? draft.trim();
}

/**
 * The adaptive AI planning conversation.
 *
 * Gemini asks one question at a time, using the experience details and the
 * answers so far, and may write the plan as soon as it has enough to go on
 * (four questions at most). Nothing is saved here: the finished preview is
 * handed to the page, which asks the student to accept or reject it.
 */
export default function AiPlanConversation({ experienceId, onPlanReady }) {
  const [answers, setAnswers] = useState([]);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [maxQuestions, setMaxQuestions] = useState(DEFAULT_MAX_QUESTIONS);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const started = useRef(false);

  const step = useCallback(
    async (history) => {
      setBusy(true);
      setError("");

      try {
        const data = await api.sendAiPlanStep(experienceId, history);

        if (data?.step === "plan" && data.preview) {
          onPlanReady?.(data.preview);
          return;
        }

        if (data?.step === "question" && data.question) {
          setQuestion(data.question);
          setOptions(Array.isArray(data.options) ? data.options : []);
          // Every question starts unanswered: nothing picked, nothing typed.
          setSelected(null);
          setDraft("");
          setQuestionNumber(data.questionNumber ?? history.length + 1);
          setMaxQuestions(data.maxQuestions ?? DEFAULT_MAX_QUESTIONS);
          return;
        }

        throw new Error(
          "We couldn't continue the AI plan just now. Please try again."
        );
      } catch (e) {
        setError(
          e?.message || "We couldn't continue the AI plan just now. Please try again."
        );
      } finally {
        setBusy(false);
      }
    },
    [experienceId, onPlanReady]
  );

  // Ask the first question once, when the page opens.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    step([]);
  }, [step]);

  // One suggested answer or a custom answer, never both.
  const answer = composeAnswer(selected, draft);

  const submit = (event) => {
    event.preventDefault();

    if (!answer || busy || !question) return;

    const history = [...answers, { question, answer }];
    setAnswers(history);
    setDraft("");
    setSelected(null);
    setOptions([]);
    setQuestion("");
    step(history);
  };

  const waiting = busy && !question;

  return (
    <div className="space-y-4">
      {answers.length > 0 && (
        <ol className="nf-card space-y-3 p-4 sm:p-5">
          {answers.map((item, index) => (
            <li key={index} className="border-l border-line pl-3">
              <p className="text-[0.8rem] text-muted">{item.question}</p>
              <p className="mt-1 text-[0.9rem]">{item.answer}</p>
            </li>
          ))}
        </ol>
      )}

      <div className="nf-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <Bot size={11} /> Gemini
          </Badge>
          {questionNumber > 0 && (
            <span className="font-mono text-[0.68rem] text-faint">
              Question {questionNumber} of up to {maxQuestions}
            </span>
          )}
        </div>

        {waiting ? (
          <Spinner label="Gemini is thinking…" className="py-6" />
        ) : error ? (
          <div className="mt-4 space-y-3">
            <ErrorNote message={error} />
            <Button
              variant="secondary"
              onClick={() => step(answers)}
              loading={busy}
              disabled={busy}
            >
              Try again
            </Button>
          </div>
        ) : question ? (
          <>
            <h2 className="mt-4 text-2xl leading-snug">{question}</h2>

            <form onSubmit={submit} className="mt-4 space-y-3">
              {options.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[0.85rem] font-semibold text-paper">Suggested answers</p>
                  <div className="grid gap-2" role="group" aria-label="Suggested answers">
                    {options.map((option, index) => {
                      const active = selected === option;
                      return (
                        <button
                          key={`${index}-${option}`}
                          type="button"
                          onClick={() => setSelected(toggleOptionSelection(selected, option))}
                          aria-pressed={active}
                          disabled={busy}
                          className={cx(
                            "flex items-center justify-between gap-3 border px-3.5 py-2 text-left text-[0.85rem] leading-relaxed transition-colors",
                            active
                              ? "border-frame-soft bg-frame/20 text-paper"
                              : "border-line text-muted hover:text-paper"
                          )}
                        >
                          <span>{option}</span>
                          {active && <Check size={14} className="shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <TextArea
                label="Your answer"
                rows={4}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={
                  selected
                    ? "Click the selected suggestion again to write your own answer."
                    : "Answer in your own words…"
                }
                hint={
                  selected
                    ? "A suggestion is selected, so the answer box is locked."
                    : "Pick one suggestion above, or write your own answer."
                }
                maxLength={1000}
                disabled={busy || Boolean(selected)}
                className={selected ? "cursor-not-allowed opacity-50" : undefined}
              />

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  icon={CornerDownLeft}
                  disabled={busy || !answer}
                >
                  Send answer
                </Button>
                <p className="text-xs text-faint">
                  Gemini writes the plan as soon as it has enough to go on.
                </p>
              </div>
            </form>
          </>
        ) : null}
      </div>
    </div>
  );
}
