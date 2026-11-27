import type { ReactNode } from "react";
import { Container, Notice } from "@/components/ui/primitives";
import { LogoMark } from "@/components/layout/logo";

export function AuthShell({ title, children, notice, footer }: { title: string; children: ReactNode; notice?: string; footer?: ReactNode }) {
  return (
    <Container className="flex justify-center py-20">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark className="size-12" />
          <h1 className="mt-5 text-3xl font-semibold">{title}</h1>
        </div>
        {notice ? <Notice tone="warning" className="mb-6">{notice}</Notice> : null}
        <div className="glass rounded-3xl p-7">{children}</div>
        {footer ? <div className="mt-6 text-center text-sm text-muted">{footer}</div> : null}
      </div>
    </Container>
  );
}
