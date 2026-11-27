# Deploy

## 1. GitHub repozitoriyasi

```bash
cd "~/MAGISTRATURA/XADICHA AI websayt "
git init -b main
git add .
git commit -m "XADICHA AI rasmiy sayti"
gh repo create XADICHA-AI-website --public --source . --push   # yoki GitHub saytida yarating va git remote add …
```

Har push'da `.github/workflows/ci.yml` ishga tushadi: lint → typecheck → test → build + migratsiya/RLS sinovlari.

## 2. Supabase

1. <https://supabase.com> → New project (region: Frankfurt).
2. SQL Editor → `supabase/migrations/20261127000000_init.sql` mazmunini ishga tushiring, keyin `supabase/seed.sql`.
   (yoki Supabase CLI: `supabase link` → `supabase db push`)
3. Authentication → URL Configuration:
   - Site URL: `https://<domeningiz>`
   - Redirect URLs: `https://<domeningiz>/auth/confirm`, `http://localhost:3000/auth/confirm`
4. Authentication → Email Templates → "Confirm signup" va "Reset password" havolalarini quyidagicha o'zgartiring
   (server-side tasdiqlash uchun):
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}` (reset uchun `type=recovery`).
   Standart shablonlar (`code` bilan) ham `/auth/confirm` orqali ishlaydi.
5. Settings → API: `URL`, `anon` va `service_role` kalitlarini oling.
6. Birinchi admin: ro'yxatdan o'ting, keyin SQL Editor'da
   `update public.profiles set role = 'admin' where email = 'siz@example.com';`

## 3. Vercel

1. <https://vercel.com/new> → GitHub repozitoriyasini import qiling (framework avtomatik: Next.js).
2. Environment Variables (Production + Preview):

| O'zgaruvchi | Qiymat |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<domeningiz>` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon kalit |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role kalit (**faqat server**) |
| `GITHUB_RELEASES_REPO` | `shohruxshermirzayev/XADICHA-AI` |
| `GITHUB_TOKEN` | ixtiyoriy, fine-grained token: faqat public repo o'qish (API limiti 60 → 5000/soat) |
| `REVALIDATE_SECRET` | `openssl rand -hex 32` |

3. Deploy. Har `main` push'ida Vercel avtomatik deploy qiladi; PR'lar uchun preview.
4. Tekshirish: `https://<domen>/api/health` — barcha qiymatlar `true` bo'lishi kerak.

### Netlify (muqobil)
`netlify.toml` tayyor. Netlify → Add new site → GitHub → shu repo; o'zgaruvchilar yuqoridagi bilan bir xil.

## 4. Desktop repozitoriya bilan ulash
[integration/INTEGRATION.md](integration/INTEGRATION.md) ga qarang. Qisqasi: desktop repoda `WEBSITE_URL` (variable) va
`WEBSITE_REVALIDATE_SECRET` (secret = sayt `REVALIDATE_SECRET`) qo'shing — reliz chiqqanda sayt darhol yangilanadi.

## Real qurilmada sinash kerak bo'lganlar
- Ro'yxatdan o'tish → email tasdiqlash → kirish → parol tiklash (haqiqiy Supabase bilan).
- Yordam formasi → admin panelda ko'rinishi → javob → foydalanuvchi kabinetida ko'rinishi.
- Haqiqiy GitHub relizi bilan yuklab olish sahifasi va `/api/v1/update/check`.
- Ekran o'quvchi (VoiceOver, NVDA) bilan asosiy sahifalar.
