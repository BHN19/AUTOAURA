import { z } from "zod";
import { cleanName } from "@/lib/normalize";

const nameField = (label: string) =>
  z
    .string({ error: `${label} is required` })
    .transform(cleanName)
    .pipe(
      z
        .string()
        .min(1, `${label} is required`)
        .max(80, `${label} must be 80 characters or fewer`),
    );

export const nameSchema = (label: string) => z.object({ name: nameField(label) });

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required").max(100),
  password: z.string().min(1, "Password is required").max(200),
});

export const MAX_ADD_COUNT = 1_000_000;

export const idsSchema = z.object({
  ids: z
    .array(z.string().min(1).max(60))
    .min(1, "Select at least one row")
    .max(200, "Too many rows selected"),
});

export const soldStockSchema = z.object({
  quantity: z
    .number({ error: "Enter a whole number" })
    .int("Enter a whole number")
    .positive("Enter a number greater than zero")
    .max(MAX_ADD_COUNT, `Maximum ${MAX_ADD_COUNT.toLocaleString()} per update`),
});

export const addStockSchema = z.object({
  quantity: z
    .number({ error: "Enter a whole number" })
    .int("Enter a whole number")
    .positive("Enter a number greater than zero")
    .max(MAX_ADD_COUNT, `Maximum ${MAX_ADD_COUNT.toLocaleString()} per update`),
});
