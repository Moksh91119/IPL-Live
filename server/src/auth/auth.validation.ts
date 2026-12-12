import { z } from "zod";

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9_]+$/),

  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  username: z.string().trim().toLowerCase(),
  password: z.string().min(1).max(128),
});
