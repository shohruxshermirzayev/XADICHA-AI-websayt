import { resolveLocale } from "@/lib/i18n/params";
import { Container, Notice } from "@/components/ui/primitives";
import { SideNav } from "@/components/account/side-nav";
import { requireUser, isAdmin, isStaff } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Sessiyaga bog'liq: hech qachon statik keshlanmasin.
export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale, dict } = await resolveLocale(params);
  if (!isSupabaseConfigured()) {
    return (
      <Container className="py-20">
        <h1 className="text-3xl font-semibold">{dict.admin.title}</h1>
        <Notice tone="warning" className="mt-6">{dict.common.notConfigured}</Notice>
      </Container>
    );
  }
  const { profile } = await requireUser(locale);
  if (!isStaff(profile)) {
    return (
      <Container className="py-20">
        <Notice tone="danger" role="alert" title={dict.admin.forbidden} />
      </Container>
    );
  }
  const n = dict.admin.nav;
  const base = `/${locale}/admin`;
  const items = [
    { href: base, label: n.overview, exact: true },
    { href: `${base}/tickets`, label: n.tickets },
    ...(isAdmin(profile)
      ? [
          { href: `${base}/users`, label: n.users },
          { href: `${base}/plans`, label: n.plans },
          { href: `${base}/releases`, label: n.releases },
          { href: `${base}/audit`, label: n.audit },
        ]
      : []),
  ];
  return (
    <Container className="grid gap-10 py-12 lg:grid-cols-[200px_1fr]">
      <aside>
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-warning">{dict.admin.title}</p>
        <SideNav items={items} label={dict.admin.title} />
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
