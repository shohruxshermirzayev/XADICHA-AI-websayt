import { resolveLocale } from "@/lib/i18n/params";
import { Container, Notice } from "@/components/ui/primitives";
import { SideNav } from "@/components/account/side-nav";
import { requireUser, isAdmin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signOut } from "@/actions/auth";
import { Button } from "@/components/ui/button";

// Sessiyaga bog'liq: hech qachon statik keshlanmasin.
export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false } };

export default async function AccountLayout({ children, params }: LayoutProps<"/[locale]/account">) {
  const { locale, dict } = await resolveLocale(params);
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-20">
        <h1 className="text-3xl font-semibold">{dict.account.title}</h1>
        <Notice tone="warning" className="mt-6">{dict.common.notConfigured}</Notice>
      </Container>
    );
  }
  const { user, profile } = await requireUser(locale);
  const n = dict.account.nav;
  const base = `/${locale}/account`;
  const items = [
    { href: base, label: n.overview, exact: true },
    { href: `${base}/profile`, label: n.profile },
    { href: `${base}/devices`, label: n.devices },
    { href: `${base}/license`, label: n.license },
    { href: `${base}/subscription`, label: n.subscription },
    { href: `${base}/downloads`, label: n.downloads },
    { href: `${base}/security`, label: n.security },
    { href: `${base}/support`, label: n.support },
  ];
  if (isAdmin(profile)) items.push({ href: `/${locale}/admin`, label: dict.nav.admin });

  return (
    <Container className="grid gap-10 py-12 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted">{dict.account.title}</p>
          <p className="mt-1 truncate font-medium" title={user.email ?? ""}>{profile?.full_name || user.email}</p>
        </div>
        <SideNav items={items} label={dict.account.title} />
        <form action={signOut}>
          <input type="hidden" name="locale" value={locale} />
          <Button type="submit" variant="ghost" size="sm">{dict.auth.logout}</Button>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
