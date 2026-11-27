import { z } from "zod";
import { locales } from "@/lib/i18n/config";

const email = z.string().trim().toLowerCase().email().max(254);

export const ticketSchema = z.object({
  type: z.enum(["question", "bug", "feature", "other"]),
  name: z.string().trim().min(2).max(100),
  email,
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(5000),
  platform: z.enum(["", "macos", "windows", "other"]).default(""),
  appVersion: z
    .string()
    .trim()
    .max(40)
    .regex(/^[0-9A-Za-z.+\- ]*$/)
    .default(""),
});
export type TicketInput = z.infer<typeof ticketSchema>;

export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });
export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email,
  password: z.string().min(8).max(200),
});
export const emailOnlySchema = z.object({ email });
export const passwordSchema = z.object({ password: z.string().min(8).max(200) });
export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  preferredLocale: z.enum(locales),
});
export const replySchema = z.object({
  ticketId: z.string().uuid(),
  message: z.string().trim().min(2).max(5000),
});

/** Spam-himoya: honeypot maydoni bo'sh va forma kamida 3 soniya ochiq turgan bo'lishi kerak. */
export function looksLikeBot(form: FormData, now = Date.now()): boolean {
  const honeypot = String(form.get("website") ?? "");
  const started = Number(form.get("startedAt") ?? 0);
  if (honeypot.length > 0) return true;
  if (!Number.isFinite(started) || started <= 0) return true;
  const elapsed = now - started;
  return elapsed < 3000 || elapsed > 1000 * 60 * 60 * 24;
}
