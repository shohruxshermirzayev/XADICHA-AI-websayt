"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/primitives";
import type { SimpleState } from "@/actions/account";
import type { ReactNode } from "react";

/** Oddiy server-action formasi: natija xabari + yuborish tugmasi. */
export function ActionForm({
  action,
  children,
  submit,
  okText,
  errorText,
  variant = "primary",
  className,
}: {
  action: (s: SimpleState, f: FormData) => Promise<SimpleState>;
  children?: ReactNode;
  submit: string;
  okText: string;
  errorText: string;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as SimpleState);
  return (
    <form action={formAction} className={className ?? "space-y-5"}>
      {state.status === "ok" ? <Notice tone="success" role="status">{okText}</Notice> : null}
      {state.status === "error" ? <Notice tone="danger" role="alert">{errorText}</Notice> : null}
      {children}
      <Button type="submit" variant={variant} disabled={pending}>
        {submit}
      </Button>
    </form>
  );
}
