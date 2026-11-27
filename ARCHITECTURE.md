# Arxitektura

## Umumiy ko'rinish

```
            ┌──────────────────────────── Vercel / Netlify ────────────────────────────┐
Brauzer ──▶ │ proxy.ts (til yo'naltirish, Supabase sessiyasini yangilash)               │
            │   ├─ /[locale]/…  ommaviy sahifalar — SSG/ISR (10 daq.)                   │
            │   ├─ /[locale]/account, /admin — dinamik, sessiya + RLS                    │
            │   ├─ /api/v1/releases, /api/v1/update/check — ommaviy JSON                 │
            │   ├─ /api/download/:assetId — tekshirilgan redirect + tarix                │
            │   └─ /api/revalidate — desktop workflow webhook'i (Bearer secret)          │
            └───────────────┬───────────────────────────────┬──────────────────────────┘
                            │                               │
                 GitHub Releases API                  Supabase (Auth + Postgres, RLS)
              (desktop repo — yagona manba)
```

## Kataloglar

| Yo'l | Mazmuni |
|---|---|
| `src/app/[locale]/` | barcha sahifalar (til segmenti bilan; `uz` standart) |
| `src/app/api/` | route handler'lar |
| `src/actions/` | server action'lar: auth, kabinet, admin, yordam |
| `src/lib/i18n/` | til konfiguratsiyasi va lug'atlar (uz — manba turi, ru/en shu turga mos bo'lishi shart) |
| `src/lib/content/` | imkoniyatlar katalogi, hujjatlar, standart tariflar (kod orqali boshqariladigan kontent) |
| `src/lib/releases-core.ts` | GitHub reliz metama'lumotini sof tahlil (testlanadi) |
| `src/lib/releases.ts` | GitHub'dan olish + kesh teglari |
| `src/lib/update.ts` | yangilanish qarori (desktop kontrakti) |
| `src/lib/compat.ts` | moslik tekshiruvchisi mantig'i |
| `src/lib/supabase/` | server, admin (service-role) klientlari, konfiguratsiya tekshiruvi |
| `src/components/` | `ui/` (dizayn tizimi), `layout/`, `home/`, `site/`, `auth/`, `account/` |
| `supabase/` | migratsiya, seed, RLS sinovlari |
| `integration/` | desktop repozitoriya uchun reliz workflow shabloni |
| `tests/` | Vitest unit testlari |

## Asosiy qarorlar

1. **Statik birinchi.** Ommaviy sahifalar build vaqtida yaratiladi, relizlarga bog'liqlari ISR (600 s, `desktop-releases` tegi).
   Sarlavhadagi "Kirish / Kabinet" havolasi cookie nomi bo'yicha brauzerda tanlanadi — shu sabab sahifalar dinamik bo'lib qolmaydi.
2. **Relizlar uchun yagona manba — desktop repo.** Sayt kodi reliz uchun o'zgartirilmaydi. Platforma/arxitektura fayl nomidan,
   SHA-256 GitHub `digest` maydonidan yoki `SHA256SUMS.txt` faylidan olinadi. Yangi reliz 10 daqiqa ichida yoki
   `/api/revalidate` webhook'i bilan darhol ko'rinadi.
3. **Ikki qatlamli avtorizatsiya.** Har bir server action va sahifa rolni serverda tekshiradi; qo'shimcha ravishda
   PostgreSQL RLS siyosatlari ma'lumotni himoya qiladi (service-role faqat anonim murojaat yozishda).
4. **Supabase'siz ham ishlaydi.** Konfiguratsiya yo'q bo'lsa, bog'liq bo'limlar aniq "sozlanmagan" holatini ko'rsatadi.
5. **3D kutubxonasi ishlatilmadi.** Brend "orb"i CSS bilan chizilgan: yuklanish tez, `prefers-reduced-motion` hurmat qilinadi.
   Three.js qiymat qo'shadigan joy (masalan, haqiqiy mahsulot modeli) paydo bo'lsa, lazy-load bilan qo'shiladi.
6. **i18n kutubxonasiz.** `[locale]` segmenti + tiplangan lug'atlar; `tests/i18n.test.ts` uch tildagi kalitlar mosligini tekshiradi.

## Ma'lumotlar modeli

`profiles` (rol: user/support/admin) · `plans` (narx NULL = e'lon qilinmagan) · `subscriptions` · `licenses` (faqat xesh + oxirgi 4 belgi)
· `registered_devices` · `support_tickets` · `support_messages` · `feature_requests` · `download_events` · `audit_logs` (faqat qo'shish).
Batafsil: `supabase/migrations/20261127000000_init.sql`.

## Desktop integratsiyasi holati

| Qism | Holat |
|---|---|
| Reliz metama'lumotini o'qish va ko'rsatish | ✅ ishlaydi (mock GitHub API bilan uchidan-uchigacha sinalgan) |
| Yangilanish tekshiruvi API (`/api/v1/update/check`) | ✅ ishlaydi, testlangan |
| Desktop ilovadagi yangilovchi | ❌ desktop repoda hali yo'q |
| Hisob / qurilma sinxronizatsiyasi | ⏳ jadval va RLS tayyor; desktop tomoni va qurilma ro'yxatdan o'tkazish API'si yo'q |
| Reliz workflow | 📄 shablon (`integration/desktop-release.yml`) — paketlash qadami desktop repoda to'ldirilishi kerak |
