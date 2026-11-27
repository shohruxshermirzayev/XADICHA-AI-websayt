"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { Notice } from "@/components/ui/primitives";
import type { AuthState } from "@/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries/uz";

type FieldName = "fullName" | "email" | "password";

export function AuthForm({
  action,
  fields,
  submit,
  locale,
  next,
  t,
  common,
  disabled,
}: {
  action: (s: AuthState, f: FormData) => Promise<AuthState>;
  fields: FieldName[];
  submit: string;
  locale: string;
  next?: string;
  t: Dictionary["auth"];
  common: Dictionary["common"];
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as AuthState);
  const msg: Record<string, string> = {
    checkEmail: t.checkEmail,
    resetSent: t.resetSent,
    passwordUpdated: t.passwordUpdated,
    invalidCredentials: t.invalidCredentials,
    emailNotConfirmed: t.emailNotConfirmed,
    invalid: t.passwordHint,
    rateLimited: t.rateLimited,
    notConfigured: common.notConfigured,
    generic: common.error,
  };

  if (state.status === "ok") return <Notice tone="success" role="status" title={msg[state.message]} />;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      {state.status === "error" ? (
        <Notice tone="danger" role="alert">
          {state.message === "invalid" && !fields.includes("password") ? common.error : msg[state.message]}
        </Notice>
      ) : null}
      {fields.includes("fullName") ? (
        <Field id="fullName" label={t.fullName}>
          <Input id="fullName" name="fullName" autoComplete="name" required minLength={2} maxLength={100} />
        </Field>
      ) : null}
      {fields.includes("email") ? (
        <Field id="email" label={t.email}>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
      ) : null}
      {fields.includes("password") ? (
        <Field id="password" label={fields.length === 1 ? t.passwordNew : t.password} hint={fields.length !== 2 ? t.passwordHint : undefined}>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={fields.length === 2 ? 1 : 8}
            autoComplete={fields.length === 2 ? "current-password" : "new-password"}
            aria-describedby={fields.length !== 2 ? "password-hint" : undefined}
          />
        </Field>
      ) : null}
      <Button type="submit" disabled={pending || disabled} className="w-full">
        {pending ? common.loading : submit}
      </Button>
    </form>
  );
}
