import Link from "next/link";
import { resolveLocale } from "@/lib/i18n/params";
import { requireUser } from "@/lib/auth";
import { replyToTicket } from "@/actions/account";
import { ActionForm } from "@/components/account/forms";
import { Textarea } from "@/components/ui/form";
import { Card, Pill } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface Msg { id: string; body: string; is_staff: boolean; created_at: string }
interface Ticket { id: string; subject: string; message: string; status: "open" | "in_progress" | "resolved" | "closed"; type: string; created_at: string; support_messages: Msg[] }

export default async function AccountSupport({ params }: PageProps<"/[locale]/account/support">) {
  const { locale, dict } = await resolveLocale(params);
  const session = await requireUser(locale);
  const { data } = await session.supabase
    .from("support_tickets")
    .select("id, subject, message, status, type, created_at, support_messages(id, body, is_staff, created_at)")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });
  const tickets = (data ?? []) as Ticket[];
  const a = dict.account;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">{a.tickets}</h1>
        <Link href={`/${locale}/support`} className="text-accent-text hover:underline">{a.newTicket} →</Link>
      </div>
      {tickets.length ? (
        <ul className="mt-6 space-y-4">
          {tickets.map((t) => (
            <li key={t.id}>
              <Card>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-semibold">{t.subject}</h2>
                  <Pill>{a.statuses[t.status]}</Pill>
                  <span className="text-xs text-muted">{formatDate(t.created_at, locale)}</span>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-muted">{t.message}</p>
                {t.support_messages?.length ? (
                  <ul className="mt-4 space-y-2 border-l border-line pl-4">
                    {[...t.support_messages].sort((x, y) => x.created_at.localeCompare(y.created_at)).map((m) => (
                      <li key={m.id} className="text-sm">
                        <span className={m.is_staff ? "font-medium text-accent-text" : "font-medium"}>{m.is_staff ? "XADICHA" : "→"}</span>{" "}
                        <span className="whitespace-pre-line text-muted">{m.body}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {t.status !== "closed" ? (
                  <ActionForm action={replyToTicket} submit={a.reply} okText={dict.support.sent} errorText={dict.common.error} variant="secondary" className="mt-4 space-y-3">
                    <input type="hidden" name="ticketId" value={t.id} />
                    <label htmlFor={`r-${t.id}`} className="sr-only">{a.reply}</label>
                    <Textarea id={`r-${t.id}`} name="message" required minLength={2} maxLength={5000} className="min-h-20" />
                  </ActionForm>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-muted">{a.noTickets}</p>
      )}
    </div>
  );
}
