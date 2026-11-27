import { resolveLocale } from "@/lib/i18n/params";
import { requireAdmin } from "@/lib/admin-guard";
import { updatePlan } from "@/actions/admin";
import { ActionForm } from "@/components/account/forms";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Card, Notice } from "@/components/ui/primitives";

interface PlanRow {
  code: string; name: string; description: { uz?: string; ru?: string; en?: string };
  price_monthly: number | null; currency: string | null; availability: "available" | "coming-soon"; is_active: boolean;
}

export default async function AdminPlans({ params }: PageProps<"/[locale]/admin/plans">) {
  const { locale, dict } = await resolveLocale(params);
  const s = await requireAdmin(locale);
  const { data } = await s.supabase
    .from("plans")
    .select("code, name, description, price_monthly, currency, availability, is_active")
    .order("sort_order");
  const plans = (data ?? []) as PlanRow[];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{dict.admin.nav.plans}</h1>
      <Notice tone="warning" className="mt-6">{dict.admin.priceNote}</Notice>
      <div className="mt-6 space-y-6">
        {plans.map((p) => (
          <Card key={p.code}>
            <ActionForm action={updatePlan} submit={dict.common.save} okText={dict.common.saved} errorText={dict.common.error} className="grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="code" value={p.code} />
              <Field id={`n-${p.code}`} label="Name"><Input id={`n-${p.code}`} name="name" defaultValue={p.name} required /></Field>
              <Field id={`a-${p.code}`} label={dict.admin.status}>
                <Select id={`a-${p.code}`} name="availability" defaultValue={p.availability}>
                  <option value="available">{dict.pricing.current}</option>
                  <option value="coming-soon">{dict.pricing.comingSoon}</option>
                </Select>
              </Field>
              <Field id={`p-${p.code}`} label="Price / month"><Input id={`p-${p.code}`} name="price" inputMode="decimal" defaultValue={p.price_monthly ?? ""} placeholder={dict.pricing.priceTbd} /></Field>
              <Field id={`c-${p.code}`} label="Currency (ISO)"><Input id={`c-${p.code}`} name="currency" defaultValue={p.currency ?? ""} placeholder="USD / UZS" maxLength={3} /></Field>
              {(["uz", "ru", "en"] as const).map((l) => (
                <div key={l} className="sm:col-span-2">
                  <Field id={`d-${l}-${p.code}`} label={`Description (${l})`}>
                    <Textarea id={`d-${l}-${p.code}`} name={`desc${l[0]!.toUpperCase()}${l[1]}`} defaultValue={p.description?.[l] ?? ""} className="min-h-16" />
                  </Field>
                </div>
              ))}
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" name="isActive" defaultChecked={p.is_active} className="size-4" /> {dict.admin.planActive}
              </label>
            </ActionForm>
          </Card>
        ))}
        {!plans.length ? <p className="text-muted">{dict.admin.noData}</p> : null}
      </div>
    </div>
  );
}
