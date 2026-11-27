# Ma'lumotlar bazasi sinovlari (RLS)

Toza PostgreSQL 15+ da (Supabase'siz) migratsiya va RLS siyosatlarini tekshirish:

```bash
createdb xadicha_test
psql -d xadicha_test -v ON_ERROR_STOP=1 \
  -f supabase/tests/auth_stub.sql \
  -f supabase/migrations/20261127000000_init.sql \
  -f supabase/seed.sql
psql -d xadicha_test -f supabase/tests/rls_test.sql   # 20 ta "ok:" xabari chiqishi kerak
```

`auth_stub.sql` — Supabase'ning `auth.users`, `auth.uid()`, `auth.role()` va `anon/authenticated/service_role`
rollarining minimal nusxasi. Haqiqiy Supabase loyihasida faqat migratsiya va seed ishlatiladi.

Sinov tranzaksiya ichida ishlaydi va oxirida `rollback` qilinadi.
