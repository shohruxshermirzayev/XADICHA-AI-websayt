# XADICHA AI — rasmiy sayt

XADICHA AI desktop ilovasining rasmiy sayti va raqamli ekotizimi: mahsulot sahifalari, yuklab olish (GitHub Releases'dan avtomatik),
tizim talablari va moslik tekshiruvchisi, hujjatlar markazi, yordam markazi, foydalanuvchi kabineti, admin paneli va
desktop ilova uchun yangilanish API kontrakti.

> Desktop ilova alohida repozitoriyada: <https://github.com/shohruxshermirzayev/XADICHA-AI>.
> Bu repozitoriya uni o'zgartirmaydi — faqat GitHub Releases metama'lumotini o'qiydi.

## Tez boshlash

```bash
npm install
cp .env.example .env.local      # hammasi ixtiyoriy — bo'sh qolsa sayt baribir ishlaydi
npm run dev                     # http://localhost:3000
```

Supabase sozlanmagan bo'lsa: ommaviy sahifalar to'liq ishlaydi; kirish, kabinet, admin va yordam formasi
"sozlanmagan" holatini halol ko'rsatadi (soxta tugmalar yo'q).

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | lokal server |
| `npm run lint` | ESLint |
| `npm run typecheck` | marshrut turlarini yaratish + TypeScript (strict) |
| `npm test` | Vitest — 58 ta unit test |
| `npm run build` | production build |

Ma'lumotlar bazasi (RLS) sinovlari: [supabase/tests/README.md](supabase/tests/README.md).

## Stek

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript strict · Tailwind CSS 4 · Motion-siz CSS animatsiyalar ·
Supabase (Auth + PostgreSQL, RLS) · Zod · Vitest · GitHub Actions · Vercel (yoki Netlify).

## Hujjatlar

- [ARCHITECTURE.md](ARCHITECTURE.md) — tuzilma, ma'lumot oqimi, qarorlar
- [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) — bosqichlar va holat
- [DEPLOYMENT.md](DEPLOYMENT.md) — GitHub, Vercel, Supabase sozlash
- [API.md](API.md) — ommaviy API va desktop yangilanish kontrakti
- [SECURITY.md](SECURITY.md) — xavfsizlik modeli
- [integration/INTEGRATION.md](integration/INTEGRATION.md) — desktop repozitoriya bilan ulash

## Halollik qoidasi

Saytda faqat desktop ilovaning hozirgi kodida haqiqatan mavjud imkoniyatlar ko'rsatiladi. Har bir imkoniyat
`available` / `experimental` / `planned` deb belgilanadi (`src/lib/content/features.ts`). Reliz, narx yoki
skrinshot o'ylab topilmaydi — ular paydo bo'lmaguncha "hali yo'q" holati ko'rsatiladi.
