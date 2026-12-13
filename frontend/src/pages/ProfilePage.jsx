import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import Button from "../components/ui/Button";
import { Field, TextInput } from "../components/ui/Field";
import InterestPicker from "../components/ui/InterestPicker";
import Logo from "../components/layout/Logo";
import { ErrorNote, PageHeader } from "../components/ui/Feedback";
import { useAuth } from "../context/AuthContext";
import { profileSchema } from "../lib/schemas";
import { friendlyErrorMessage } from "../lib/errors";

function ProfileForm({ onDone, submitLabel }) {
  const { user, saveProfile } = useAuth();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      interests: user?.interests || [],
    },
  });

  useEffect(() => {
    reset({
      name: user?.name || "",
      interests: user?.interests || [],
    });
  }, [user?.name, user?.interests, reset]);

  const onSubmit = async (values) => {
    setError("");
    setSaved(false);

    try {
      await saveProfile(values);
      setSaved(true);
      onDone?.();
    } catch (e) {
      setError(friendlyErrorMessage(e));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="nf-card space-y-6 p-5">
      <ErrorNote message={error} />

      <TextInput
        label="Name"
        error={errors.name?.message}
        {...register("name")}
      />

      <Field label="Interests" hint="Interests help personalise your action plans.">
        <Controller
          name="interests"
          control={control}
          render={({ field }) => (
            <InterestPicker
              value={field.value}
              onChange={field.onChange}
              error={errors.interests?.message}
            />
          )}
        />
      </Field>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>

        {saved && (
          <span className="inline-flex items-center gap-1.5 text-sm text-ok">
            <Check size={15} /> Profile saved
          </span>
        )}
      </div>
    </form>
  );
}

export function ProfileSetup() {
  const navigate = useNavigate();

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-5 flex justify-center">
          <Logo to="/dashboard" />
        </div>

        <h1 className="text-3xl sm:text-4xl">Tell us a little about you</h1>

        <p className="mb-4 mt-2 text-sm text-muted">
          Only your name and interests. We don't ask for your college, course or branch.
        </p>

        <ProfileForm
          submitLabel="Continue to dashboard"
          onDone={() => navigate("/dashboard", { replace: true })}
        />
      </div>
    </div>
  );
}

export function Profile() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="My profile"
        subtitle={`Signed in as ${user.email}`}
      />
      <div className="max-w-xl">
        <ProfileForm submitLabel="Save changes" />
      </div>
    </>
  );
}
