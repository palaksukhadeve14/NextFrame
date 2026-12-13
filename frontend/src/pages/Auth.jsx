import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Logo from "../components/layout/Logo";
import Button from "../components/ui/Button";
import { TextInput } from "../components/ui/Field";
import { ErrorNote } from "../components/ui/Feedback";
import { useAuth } from "../context/AuthContext";
import { loginSchema, registerSchema } from "../lib/schemas";
import { friendlyErrorMessage } from "../lib/errors";

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="nf-aurora grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-5 flex justify-center"><Logo /></div>
        <div className="nf-card p-5 sm:p-6">
          <h1 className="text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-5 text-center text-sm text-muted">{footer}</p>
      </div>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    setError("");
    try {
      await login(values);
      navigate(location.state?.from ?? "/dashboard", { replace: true });
    } catch (e) {
      setError(friendlyErrorMessage(e));
    }
  };

  return (
    <AuthShell
      title="Welcome back" subtitle="Log in to pick up where you left off."
      footer={<>New here? <Link className="font-semibold text-paper underline underline-offset-4" to="/register">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <ErrorNote message={error} />
        <TextInput label="Email" type="email" autoComplete="email" placeholder="you@college.edu" error={errors.email?.message} {...register("email")} />
        <TextInput label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Log in</Button>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values) => {
    setError("");
    try {
      await signUp(values);
      navigate("/profile-setup", { replace: true });
    } catch (e) {
      setError(friendlyErrorMessage(e));
    }
  };

  return (
    <AuthShell
      title="Start your journal" subtitle="Just a name, an email and a password. Nothing else to begin."
      footer={<>Already have an account? <Link className="font-semibold text-paper underline underline-offset-4" to="/login">Log in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <ErrorNote message={error} />
        <TextInput label="Name" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <TextInput label="Email" type="email" autoComplete="email" placeholder="you@college.edu" error={errors.email?.message} {...register("email")} />
        <TextInput label="Password" type="password" autoComplete="new-password" hint="At least 6 characters." error={errors.password?.message} {...register("password")} />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Create account</Button>
      </form>
    </AuthShell>
  );
}
