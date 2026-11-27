import type { Locale } from "@/lib/i18n/config";

type L = Record<Locale, string>;

export interface PlanView {
  code: string;
  name: string;
  description: L;
  /** null = narx e'lon qilinmagan. Narxni o'ylab topmang: faqat DB'dan yoki haqiqiy qarordan. */
  priceMonthly: number | null;
  currency: string | null;
  availability: "available" | "coming-soon";
  features: { label: L; included: boolean }[];
}

/**
 * Supabase sozlanmagan bo'lsa ko'rsatiladigan standart tuzilma.
 * Haqiqiy qiymatlar `plans` jadvalidan olinadi (admin paneli orqali tahrirlanadi).
 */
export const fallbackPlans: PlanView[] = [
  {
    code: "free",
    name: "Free",
    description: {
      uz: "Shaxsiy foydalanish uchun asosiy imkoniyatlar. Ochiq kodli desktop ilova.",
      ru: "Базовые возможности для личного использования. Desktop-приложение с открытым кодом.",
      en: "Core features for personal use. The open-source desktop app.",
    },
    priceMonthly: 0,
    currency: null,
    availability: "available",
    features: [
      { label: { uz: "Ovozli buyruqlar (uz/ru/en)", ru: "Голосовые команды (uz/ru/en)", en: "Voice commands (uz/ru/en)" }, included: true },
      { label: { uz: "Lokal AI (Ollama)", ru: "Локальный AI (Ollama)", en: "Local AI (Ollama)" }, included: true },
      { label: { uz: "O‘z API kalitingiz bilan bulutli AI", ru: "Облачный AI со своим API-ключом", en: "Cloud AI with your own API key" }, included: true },
      { label: { uz: "Kengaytirilgan AI limitlari", ru: "Расширенные лимиты AI", en: "Extended AI limits" }, included: false },
      { label: { uz: "Jamoa boshqaruvi", ru: "Управление командой", en: "Team management" }, included: false },
    ],
  },
  {
    code: "pro",
    name: "Pro",
    description: {
      uz: "Kengaytirilgan AI imkoniyatlari va yuqori foydalanish limitlari.",
      ru: "Расширенные возможности AI и повышенные лимиты использования.",
      en: "Advanced AI capabilities and higher usage limits.",
    },
    priceMonthly: null,
    currency: null,
    availability: "coming-soon",
    features: [
      { label: { uz: "Free’dagi hamma narsa", ru: "Всё из Free", en: "Everything in Free" }, included: true },
      { label: { uz: "Kengaytirilgan AI limitlari", ru: "Расширенные лимиты AI", en: "Extended AI limits" }, included: true },
      { label: { uz: "Ustuvor yordam", ru: "Приоритетная поддержка", en: "Priority support" }, included: true },
      { label: { uz: "Jamoa boshqaruvi", ru: "Управление командой", en: "Team management" }, included: false },
    ],
  },
  {
    code: "business",
    name: "Business",
    description: {
      uz: "Jamoalar va tashkilotlar uchun imkoniyatlar.",
      ru: "Возможности для команд и организаций.",
      en: "Capabilities for teams and organisations.",
    },
    priceMonthly: null,
    currency: null,
    availability: "coming-soon",
    features: [
      { label: { uz: "Pro’dagi hamma narsa", ru: "Всё из Pro", en: "Everything in Pro" }, included: true },
      { label: { uz: "Jamoa boshqaruvi", ru: "Управление командой", en: "Team management" }, included: true },
      { label: { uz: "Qurilmalar va litsenziyalarni markaziy boshqarish", ru: "Централизованное управление устройствами и лицензиями", en: "Central device and license management" }, included: true },
    ],
  },
];
