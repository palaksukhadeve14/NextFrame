
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookOpen,
  Plus,
  Pencil,
  MapPin,
  Users,
  Sparkles,
  Lightbulb,
  Star,
  Trash2,
  ListChecks,
  ArrowRight,
} from "lucide-react";

import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { TextInput, TextArea } from "../components/ui/Field";
import ExperienceCard from "../components/experience/ExperienceCard";
import PlanCard from "../components/plan/PlanCard";
import {
  BackLink,
  EmptyState,
  ErrorNote,
  PageHeader,
  Spinner,
  SuccessNote,
} from "../components/ui/Feedback";

import useAsync from "../hooks/useAsync";
import {
  EXPERIENCE_GROUPS,
  FIELD_LABELS as L,
  getTemplate,
} from "../lib/constants";
import { experienceSchema } from "../lib/schemas";
import { formatDate, tileTone } from "../lib/utils";
import * as api from "../services/api";

/* ───── My Experiences ───── */

export function MyExperiences() {
  const { data, loading, error } = useAsync(
    () => api.listExperiences(),
    []
  );

  const [query, setQuery] = useState("");

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorNote message={error} />;

  const experiences = data ?? [];

  const items = experiences.filter((experience) =>
    `${experience.title} ${experience.experienceType}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <>
      <PageHeader
        eyebrow="Journal"
        title="My experiences"
        subtitle="Everything you've saved. Open one to revisit, update it, or plan what's next."
        actions={
          <Button to="/experiences/new" icon={Plus}>
            New experience
          </Button>
        }
      />

      {experiences.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Nothing saved yet"
          body="Pick a template and log your first experience."
          action={
            <Button to="/experiences/new" icon={Plus}>
              Add experience
            </Button>
          }
        />
      ) : (
        <>
          <input
            className="nf-input mb-5 max-w-sm"
            placeholder="Search by name or type"
            aria-label="Search experiences"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          {items.length === 0 ? (
            <p className="text-sm text-muted">
              No experiences match "{query}".
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((experience) => (
                <ExperienceCard
                  key={experience.id}
                  experience={experience}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}

/* ───── Create Experience: choose a template ───── */

export function CreateExperience() {
  return (
    <>
      <PageHeader
        eyebrow="New experience"
        title="What kind of experience was it?"
        subtitle="Each type shows prompts that fit it. You can change the details later."
      />

      <div className="space-y-6">
        {EXPERIENCE_GROUPS.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`g-${group.id}`}
          >
            <h2
              id={`g-${group.id}`}
              className="mb-4 text-2xl"
            >
              {group.label}
            </h2>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.templates.map(
                ({ id, label, blurb, icon: Icon }) => (
                  <Link
                    key={id}
                    to={`/experiences/new/${id}`}
                    className="nf-card group flex items-start gap-4 p-4"
                  >
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center ${tileTone(id)}`}
                    >
                      <Icon size={18} />
                    </span>

                    <span>
                      <span className="block font-sans text-[0.95rem] font-bold">
                        {label}
                      </span>

                      <span className="mt-0.5 block text-[0.82rem] text-muted">
                        {blurb}
                      </span>
                    </span>
                  </Link>
                )
              )}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

/* ───── Journal form: create + edit ───── */

export function ExperienceForm() {
  const { template: templateParam, id } = useParams();
  const editing = Boolean(id);

  const existing = useAsync(
    () =>
      editing
        ? api.getExperience(id)
        : Promise.resolve(null),
    [id]
  );

  if (editing && existing.loading) return <Spinner />;
  if (existing.error) return <ErrorNote message={existing.error} />;

  const templateId = editing
    ? existing.data.template
    : templateParam;

  return (
    <JournalFormBody
      key={id ?? templateId}
      templateId={templateId}
      experience={existing.data}
    />
  );
}

function JournalFormBody({ templateId, experience }) {
  const navigate = useNavigate();
  const tpl = getTemplate(templateId);
  const editing = Boolean(experience);

  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      title: experience?.title ?? "",
      experienceType:
        experience?.experienceType ??
        (tpl.id === "other" ? "" : tpl.label),
      location: experience?.location ?? "",
      whatExperienced: experience?.whatExperienced ?? "",
      whatLearned: experience?.whatLearned ?? "",
      peopleMetOrWentWith:
        experience?.peopleMetOrWentWith ?? "",
      memorableMoments: experience?.memorableMoments ?? "",
      implementOrExplore: experience?.implementOrExplore ?? "",
    },
  });

  const onSubmit = async (values) => {
    setError("");

    try {
      if (editing) {
        await api.updateExperience(experience.id, {
          ...values,
          template: tpl.id,
        });

        navigate(`/experiences/${experience.id}`);
      } else {
        const saved = await api.createExperience({
          ...values,
          template: tpl.id,
        });

        navigate(`/experiences/${saved.id}/next`);
      }
    } catch (e) {
      setError(e.message || "Unable to save your experience.");
    }
  };

  const prompts = tpl.prompts;

  return (
    <>
      <BackLink
        to={
          editing
            ? `/experiences/${experience.id}`
            : "/experiences/new"
        }
      >
        {editing ? "Back to experience" : "Choose another type"}
      </BackLink>

      <PageHeader
        eyebrow={tpl.label}
        title={
          editing
            ? "Update your entry"
            : "Record the experience"
        }
        subtitle="Required fields give the memory enough context. Everything else is up to you."
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="nf-card max-w-3xl space-y-5 p-4 sm:p-5"
      >
        <ErrorNote message={error} />

        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput
            label={L.title}
            placeholder="e.g. Rack It Up Hackathon"
            error={errors.title?.message}
            {...register("title")}
          />

          <TextInput
            label={L.experienceType}
            hint={
              tpl.id === "other"
                ? "Name this type of experience."
                : undefined
            }
            error={errors.experienceType?.message}
            {...register("experienceType")}
          />
        </div>

        <TextInput
          label={L.location}
          placeholder='City, venue, or "Online"'
          error={errors.location?.message}
          {...register("location")}
        />

        <TextArea
          label={L.whatExperienced}
          placeholder={prompts.whatExperienced}
          error={errors.whatExperienced?.message}
          {...register("whatExperienced")}
        />

        <TextArea
          label={L.whatLearned}
          placeholder={prompts.whatLearned}
          optional
          rows={3}
          {...register("whatLearned")}
        />

        <TextArea
          label={L.people}
          placeholder={prompts.people}
          rows={2}
          hint='Names, relationships, or "I attended alone".'
          error={errors.peopleMetOrWentWith?.message}
          {...register("peopleMetOrWentWith")}
        />

        <TextArea
          label={L.moments}
          placeholder={prompts.moments}
          optional
          rows={3}
          {...register("memorableMoments")}
        />

        <TextArea
          label={L.explore}
          placeholder={prompts.explore}
          optional
          rows={3}
          {...register("implementOrExplore")}
        />

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <Button
            type="submit"
            size="lg"
            loading={isSubmitting}
          >
            {editing ? "Save changes" : "Save experience"}
          </Button>

          <Button
            to={
              editing
                ? `/experiences/${experience.id}`
                : "/dashboard"
            }
            variant="ghost"
            size="lg"
          >
            Cancel
          </Button>
        </div>
      </form>
    </>
  );
}

/* ───── Experience details ───── */

function Detail({ icon: Icon, label, children }) {
  if (!children) return null;

  return (
    <div className="py-5 first:pt-0 last:pb-0">
      <h3 className="mb-1.5 flex items-center gap-2 font-sans text-[0.8rem] font-bold tracking-normal text-muted">
        <Icon size={14} />
        {label}
      </h3>

      <p className="whitespace-pre-line text-[0.95rem] leading-relaxed">
        {children}
      </p>
    </div>
  );
}

export function ExperienceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: exp,
    loading,
    error,
  } = useAsync(() => api.getExperience(id), [id]);

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const notice = useLocation().state?.notice;

  if (loading) return <Spinner />;
  if (error) return <ErrorNote message={error} />;
  if (!exp) {
    return (
      <ErrorNote message="This experience could not be found." />
    );
  }

  const tpl = getTemplate(exp.template);
  const plans = exp.plans ?? [];

  const remove = async () => {
    setDeleting(true);
    setDeleteError("");

    try {
      await api.deleteExperience(id);
      navigate("/experiences");
    } catch (e) {
      setDeleteError(
        e.message || "Unable to delete this experience."
      );
      setDeleting(false);
    }
  };

  return (
    <>
      <BackLink to="/experiences">
        My experiences
      </BackLink>

      <PageHeader
        eyebrow={`${tpl.label} · ${formatDate(exp.createdAt)}`}
        title={exp.title}
        actions={
          <>
            <Button
              to={`/experiences/${id}/edit`}
              variant="secondary"
              icon={Pencil}
            >
              Update entry
            </Button>

            <Button
              to={`/experiences/${id}/next`}
              icon={ListChecks}
            >
              Next steps
            </Button>
          </>
        }
      />

      {notice && (
        <div className="mb-5">
          <SuccessNote message={notice} />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <article className="nf-card divide-y divide-line p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3 pb-5">
            <Badge tone="frame">
              {exp.experienceType}
            </Badge>

            {exp.location && (
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                <MapPin size={14} />
                {exp.location}
              </span>
            )}
          </div>

          <Detail
            icon={Sparkles}
            label={L.whatExperienced}
          >
            {exp.whatExperienced}
          </Detail>

          <Detail
            icon={Lightbulb}
            label={L.whatLearned}
          >
            {exp.whatLearned}
          </Detail>

          <Detail
            icon={Users}
            label={L.people}
          >
            {exp.peopleMetOrWentWith}
          </Detail>

          <Detail
            icon={Star}
            label={L.moments}
          >
            {exp.memorableMoments}
          </Detail>

          <Detail
            icon={ArrowRight}
            label={L.explore}
          >
            {exp.implementOrExplore}
          </Detail>
        </article>

        <aside className="space-y-5">
          {/* Reflection */}

          <div className="nf-card p-4">
            <h2 className="text-xl">
              Reflect on this experience
            </h2>

            <p className="mt-1.5 text-sm text-muted">
              Take a moment to reflect on what you experienced
              and learned. You can then turn your reflections
              into an action plan.
            </p>

            <Button
              to={`/experiences/${id}/reflect`}
              variant="secondary"
              className="mt-4 w-full"
            >
              Start reflection
            </Button>
          </div>

          {/* Action plans */}

          <div className="nf-card p-4">
            <h2 className="text-xl">
              Action plans
            </h2>

            {plans.length === 0 ? (
              <p className="mt-1.5 text-sm text-muted">
                No action plans yet. You can create one after
                reflecting on this experience.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {plans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={{
                      ...plan,
                      experienceTitle: exp.title,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Delete experience */}

          <div className="border border-line p-4">
            <ErrorNote message={deleteError} />

            {confirming ? (
              <div className="space-y-3">
                <p className="text-sm">
                  Delete this experience? This action can't
                  be undone.
                </p>

                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={remove}
                    loading={deleting}
                  >
                    Delete entry
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={deleting}
                    onClick={() => setConfirming(false)}
                  >
                    Keep it
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                icon={Trash2}
                onClick={() => setConfirming(true)}
              >
                Delete entry
              </Button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
