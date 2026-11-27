-- Tariflar tuzilmasi. Narxlar ataylab NULL: e'lon qilinmaguncha "Narx e'lon qilinmagan" ko'rsatiladi.
insert into public.plans (code, name, description, price_monthly, currency, availability, features, sort_order) values
('free', 'Free',
 '{"uz":"Shaxsiy foydalanish uchun asosiy imkoniyatlar. Ochiq kodli desktop ilova.","ru":"Базовые возможности для личного использования. Desktop-приложение с открытым кодом.","en":"Core features for personal use. The open-source desktop app."}',
 0, null, 'available',
 '[{"label":{"uz":"Ovozli buyruqlar (uz/ru/en)","ru":"Голосовые команды (uz/ru/en)","en":"Voice commands (uz/ru/en)"},"included":true},
   {"label":{"uz":"Lokal AI (Ollama)","ru":"Локальный AI (Ollama)","en":"Local AI (Ollama)"},"included":true},
   {"label":{"uz":"O‘z API kalitingiz bilan bulutli AI","ru":"Облачный AI со своим API-ключом","en":"Cloud AI with your own API key"},"included":true},
   {"label":{"uz":"Kengaytirilgan AI limitlari","ru":"Расширенные лимиты AI","en":"Extended AI limits"},"included":false},
   {"label":{"uz":"Jamoa boshqaruvi","ru":"Управление командой","en":"Team management"},"included":false}]', 1),
('pro', 'Pro',
 '{"uz":"Kengaytirilgan AI imkoniyatlari va yuqori foydalanish limitlari.","ru":"Расширенные возможности AI и повышенные лимиты использования.","en":"Advanced AI capabilities and higher usage limits."}',
 null, null, 'coming-soon',
 '[{"label":{"uz":"Free’dagi hamma narsa","ru":"Всё из Free","en":"Everything in Free"},"included":true},
   {"label":{"uz":"Kengaytirilgan AI limitlari","ru":"Расширенные лимиты AI","en":"Extended AI limits"},"included":true},
   {"label":{"uz":"Ustuvor yordam","ru":"Приоритетная поддержка","en":"Priority support"},"included":true},
   {"label":{"uz":"Jamoa boshqaruvi","ru":"Управление командой","en":"Team management"},"included":false}]', 2),
('business', 'Business',
 '{"uz":"Jamoalar va tashkilotlar uchun imkoniyatlar.","ru":"Возможности для команд и организаций.","en":"Capabilities for teams and organisations."}',
 null, null, 'coming-soon',
 '[{"label":{"uz":"Pro’dagi hamma narsa","ru":"Всё из Pro","en":"Everything in Pro"},"included":true},
   {"label":{"uz":"Jamoa boshqaruvi","ru":"Управление командой","en":"Team management"},"included":true},
   {"label":{"uz":"Qurilmalar va litsenziyalarni markaziy boshqarish","ru":"Централизованное управление устройствами и лицензиями","en":"Central device and license management"},"included":true}]', 3)
on conflict (code) do nothing;

-- Birinchi adminni qo'lda belgilang (o'z emailingiz bilan):
-- update public.profiles set role = 'admin' where email = 'siz@example.com';
