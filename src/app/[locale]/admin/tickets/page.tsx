import { resolveLocale } from "@/lib/i18n/params";
import { requireStaff } from "@/lib/admin-guard";
import { setTicketStatus, staffReply } from "@/actions/admin";
import { ActionForm } from "@/components/account/forms";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/form";
import { Card, Pill } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

type Status = "open" | "in_progress" | "resolved" | "closed";
interface Ticket {
  id: string; type: string; name: string; email: string; subject: string; message: string; status: Status;
  platform: string | null; app_version: string | null; created_at: string;
  support_messages: { id: string; body: string; is_staff: boolean; created_at: string }[];
}

export default async function AdminTickets({ params }: PageProps<"/[locale]/admin/tickets">) {
  const { locale, dict } = await resolveLocale(params);
  const s = await requireStaff(locale);
  const { data } = await s.supabase
    .from("support_tickets")
    .select("id, type, name, email, subject, message, status, platform, app_version, created_at, support_messages(id, body, is_staff, created_at)")
    .order("created_at", { ascending: false })
    .limit(100);
  const tickets = (data ?? []) as Ticket[];
  const st = dict.account.statuses;
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.admin.tickets}</h1>
      {!tickets.length ? <p className="mt-6 text-muted">{dict.admin.noData}</p> : null}
      <ul className="mt-6 space-y-4">
        {tickets.map((t) => (
          <li key={t.id}>
            <Card>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-semibold">{t.subject}</h2>
                <Pill>{dict.support.types[t.type as keyof typeof dict.support.types] ?? t.type}</Pill>
                <Pill>{st[t.status]}</Pill>
              </div>
              <p className="mt-1 text-xs text-muted">
                {t.name} · {t.email} · {t.platform ?? "—"} · {t.app_version ?? "—"} · {formatDate(t.created_at, locale)}
              </p>
              <p className="mt-3 whitespace-pre-line text-sm text-muted">{t.message}</p>
              {t.support_messages.length ? (
                <ul className="mt-4 space-y-2 border-l border-line pl-4 text-sm">
                  {[...t.support_messages].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((m) => (
                    <li key={m.id}>
                      <span className={m.is_staff ? "text-accent-text" : ""}>{m.is_staff ? "staff" : "user"}:</span>{" "}
                      <span className="whitespace-pre-line text-muted">{m.body}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-5 grid gap-4 md:grid-cols-[200px_1fr]">
                <form action={setTicketStatus} className="flex items-center gap-2">
                  <input type="hidden" name="ticketId" value={t.id} />
                  <label htmlFor={`st-${t.id}`} className="sr-only">{dict.admin.status}</label>
                  <Select id={`st-${t.id}`} name="status" defaultValue={t.status}>
                    {(Object.keys(st) as Status[]).map((k) => <option key={k} value={k}>{st[k]}</option>)}
                  </Select>
                  <Button type="submit" size="sm" variant="secondary">{dict.common.save}</Button>
                </form>
                <ActionForm action={staffReply} submit={dict.account.reply} okText={dict.support.sent} errorText={dict.common.error} variant="secondary" className="space-y-2">
                  <input type="hidden" name="ticketId" value={t.id} />
                  <label htmlFor={`rep-${t.id}`} className="sr-only">{dict.account.reply}</label>
                  <Textarea id={`rep-${t.id}`} name="message" required minLength={2} className="min-h-20" />
                </ActionForm>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
