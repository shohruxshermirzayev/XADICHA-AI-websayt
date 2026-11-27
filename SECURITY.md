# Xavfsizlik

## Sirlar
- `SUPABASE_SERVICE_ROLE_KEY`, `GITHUB_TOKEN`, `REVALIDATE_SECRET` — faqat serverda (`server-only` importi bilan himoyalangan modullar).
  Brauzerga faqat `NEXT_PUBLIC_SUPABASE_URL` va `NEXT_PUBLIC_SUPABASE_ANON_KEY` chiqadi (RLS bilan cheklangan).
- `.env*` fayllar git'ga kirmaydi (`.gitignore`), namuna — `.env.example`.

## Autentifikatsiya va avtorizatsiya
- Supabase Auth (email + parol, email tasdiqlash, parol tiklash). Sessiya `@supabase/ssr` cookie'larida, `proxy.ts` yangilaydi.
- Server tomonda har doim `auth.getUser()` (token Supabase serverida tekshiriladi), `getSession()` emas.
- Rollar: `user`, `support`, `admin`. Har bir admin sahifasi va server action rolni o'zi tekshiradi.
- PostgreSQL RLS hamma jadvalda yoqilgan. Foydalanuvchi o'z rolini o'zgartira olmaydi (trigger). Audit log faqat qo'shiladi.
- Ochiq redirect'dan himoya: `safeNextPath` faqat `/<locale>/…` nisbiy yo'llarga ruxsat beradi.
- Ro'yxatdan o'tish va parol tiklash javoblari email mavjudligini oshkor qilmaydi.

## Formalar va suiiste'mol
- Zod validatsiyasi (uzunlik, format, enum) barcha kiritishlarda; DB'da qo'shimcha `CHECK` cheklovlari.
- Yordam formasi: honeypot maydoni, minimal to'ldirish vaqti, IP-xesh bo'yicha cheklov (xotirada 5/soat) va
  DB trigger orqali qat'iy cheklov (5/soat). IP manzilning o'zi saqlanmaydi — faqat tuzli SHA-256 xeshi.
- Auth amallari: 15 daqiqada 10 urinish (IP xeshi bo'yicha).
- Xotiradagi limiter serverless nusxalar orasida umumiy emas — shuning uchun murojaatlarda DB darajasidagi cheklov asosiy.

## HTTP
- Sarlavhalar: HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` (kamera/mikrofon o'chiq).
- Markdown (reliz eslatmalari) xom HTML sifatida chiqarilmaydi — faqat React elementlari, havolalar faqat `http(s)`, `rel="noopener noreferrer nofollow"`.
- `/api/revalidate` — Bearer secret, timing-safe solishtirish.

## Yuklab olish xavfsizligi
- Yuklab olish havolalari faqat desktop repozitoriyasining GitHub relizlaridan; ID bo'yicha tekshiriladi.
- SHA-256 har bir faylda ko'rsatiladi; imzo fayli bo'lmasa, bu ochiq aytiladi.
- Desktop yangilovchi uchun majburiy tekshiruvlar: [API.md](API.md#desktop-yangilovchi-uchun-majburiy-qoidalar).

## Ma'lum cheklovlar
- Content-Security-Policy hali qo'shilmagan (Next.js inline skriptlari uchun nonce kerak) — rejada.
- E2E va penetratsion sinov o'tkazilmagan.

## Zaiflik haqida xabar berish
Ommaviy issue ochmang — muallifga to'g'ridan-to'g'ri yozing (GitHub profili orqali).
