"use client";

import { useActionState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { submitTicket, type TicketState } from "@/actions/support";
import { Button } from "@/components/ui/button";
import { BotFields, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/primitives";
import type { Dictionary } from "@/lib/i18n/dictionaries/uz";

export function SupportForm({ t, common, issuesUrl }: { t: Dictionary["support"]; common: Dictionary["common"]; issuesUrl: string }) {
  const [state, action, pending] = useActionState<TicketState, FormData>(submitTicket, { status: "idle" });
  const startedRef = useRef<HTMLInputElement>(null);
  // Forma ochilgan vaqt (spam-himoya). Statik sahifa keshlangani uchun brauzerda yoziladi.
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, [state]);

  const invalid = state.status === "invalid" ? new Set(state.fields) : new Set<string>();
  const err = (f: string) => (invalid.has(f) ? t.invalid : undefined);

  if (state.status === "sent") {
    return (
      <Notice tone="success" role="status" title={t.sent}>
        {t.history}
      </Notice>
    );
  }

  return (
    <form action={action} className="relative grid gap-5 sm:grid-cols-2" noValidate>
      <BotFields inputRef={startedRef} />
      {state.status === "invalid" ? <Notice tone="danger" role="alert" className="sm:col-span-2">{t.invalid}</Notice> : null}
      {state.status === "rate-limited" ? <Notice tone="warning" role="alert" className="sm:col-span-2">{t.rateLimited}</Notice> : null}
      {state.status === "error" ? <Notice tone="danger" role="alert" className="sm:col-span-2">{common.error}</Notice> : null}
      {state.status === "unavailable" ? (
        <Notice tone="warning" role="alert" className="sm:col-span-2">
          {t.unavailable}{" "}
          <a href={issuesUrl} target="_blank" rel="noopener noreferrer" className="text-accent-text underline">{t.github}</a>
        </Notice>
      ) : null}

      <Field id="type" label={t.type} error={err("type")}>
        <Select id="type" name="type" defaultValue="question" required>
          {(Object.keys(t.types) as (keyof typeof t.types)[]).map((k) => (
            <option key={k} value={k}>{t.types[k]}</option>
          ))}
        </Select>
      </Field>
      <Field id="platform" label={t.platform} error={err("platform")}>
        <Select id="platform" name="platform" defaultValue="">
          <option value="">—</option>
          <option value="macos">macOS</option>
          <option value="windows">Windows</option>
          <option value="other">Other</option>
        </Select>
      </Field>
      <Field id="name" label={t.name} error={err("name")}>
        <Input id="name" name="name" autoComplete="name" required minLength={2} maxLength={100} aria-invalid={invalid.has("name")} />
      </Field>
      <Field id="email" label={t.email} error={err("email")}>
        <Input id="email" name="email" type="email" autoComplete="email" required maxLength={254} aria-invalid={invalid.has("email")} />
      </Field>
      <div className="sm:col-span-2">
        <Field id="subject" label={t.subject} error={err("subject")}>
          <Input id="subject" name="subject" required minLength={3} maxLength={150} aria-invalid={invalid.has("subject")} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field id="message" label={t.message} error={err("message")}>
          <Textarea id="message" name="message" required minLength={10} maxLength={5000} aria-invalid={invalid.has("message")} />
        </Field>
      </div>
      <Field id="appVersion" label={t.version} error={err("appVersion")}>
        <Input id="appVersion" name="appVersion" maxLength={40} placeholder="0.1.0" />
      </Field>
      <div className="flex items-end">
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          <Send aria-hidden className="size-4" />
          {pending ? common.loading : common.submit}
        </Button>
      </div>
      <p className="text-xs text-muted sm:col-span-2">{t.privacy}</p>
    </form>
  );
}
