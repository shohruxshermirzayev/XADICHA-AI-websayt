# Rivojlantirish rejasi

| # | Bosqich | Holat |
|---|---|---|
| 1 | Loyiha asosi, arxitektura, i18n (uz/ru/en) | ✅ |
| 2 | Dizayn tizimi va bosh sahifa | ✅ |
| 3 | Imkoniyatlar, yuklab olish, tizim talablari + moslik tekshiruvchisi | ✅ |
| 4 | Hujjatlar markazi (16 maqola × 3 til, qidiruv) va yordam markazi | ✅ |
| 5 | Supabase Auth va foydalanuvchi kabineti | ✅ kod; ⏳ haqiqiy Supabase loyihasida sinash |
| 6 | Reliz metama'lumoti integratsiyasi | ✅ (mock API bilan sinalgan; haqiqiy reliz hali yo'q) |
| 7 | GitHub Actions (CI) va avtomatik deploy | ✅ workflow; ⏳ GitHub/Vercel'ga ulash foydalanuvchi tomonidan |
| 8 | Desktop yangilanish kontrakti | ✅ sayt tomoni; ❌ desktop yangilovchi |
| 9 | Admin panel va tariflar arxitekturasi | ✅ kod; to'lov provayderi ulanmagan (ataylab) |
| 10 | Testlar, optimizatsiya, xavfsizlik | ✅ 58 unit + 20 RLS test, lint, typecheck, build |

## Keyingi qadamlar

1. Supabase loyihasi yaratish → migratsiya → `.env` → haqiqiy ro'yxatdan o'tish/kirish/parol tiklashni sinash.
2. Desktop repoda paketlash (PyInstaller/Tauri) → `integration/desktop-release.yml` ni ko'chirish → birinchi `v0.1.0` reliz.
3. Haqiqiy skrinshotlar va demo videoni qo'shish (hozir halol "birinchi reliz bilan" holati).
4. Playwright e2e testlari va avtomatik accessibility (axe) tekshiruvi.
5. Desktop yangilovchi (SHA-256 + imzo tekshiruvi, xavfsiz o'rnatish, qayta tiklash) — `API.md` kontrakti asosida.
6. Qurilmani ro'yxatdan o'tkazish API'si (`registered_devices`) — desktop hisob sinxronizatsiyasi uchun.
