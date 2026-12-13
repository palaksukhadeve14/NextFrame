import { z } from "zod";

const required = (label) => z.string().trim().min(1, `${label} is required`);

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: required("Name").max(60, "Keep your name under 60 characters"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(6, "Use at least 6 characters"),
});

export const profileSchema = z.object({
  name: required("Name").max(60, "Keep your name under 60 characters"),
  interests: z
    .array(z.string())
    .min(1, "Select at least one interest to continue")
    .max(12, "Pick up to 12 interests"),
});

export const experienceSchema = z.object({
  title: required("Experience name").max(120, "Keep the name under 120 characters"),
  experienceType: required("Experience type").max(60, "Keep the type under 60 characters"),
  location: required("Location").max(120, "Keep the location under 120 characters"),
  whatExperienced: required("This field"),
  whatLearned: z.string().trim().optional().or(z.literal("")),
  peopleMetOrWentWith: required("This field"),
  memorableMoments: z.string().trim().optional().or(z.literal("")),
  implementOrExplore: z.string().trim().optional().or(z.literal("")),
});

export const planSchema = z.object({
  title: required("Plan title").max(120, "Keep the title under 120 characters"),
  tasks: z
    .array(z.object({ title: z.string().trim().min(1, "Write the task or remove it") }))
    .min(1, "Add at least one task"),
});
