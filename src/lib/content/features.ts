import type { Locale } from "@/lib/i18n/config";

/**
 * Imkoniyatlar katalogi — desktop repozitoriyasining README.md va docs/LIMITATIONS.md
 * fayllaridan (2026-11-27 holati) olingan. Holatni o'zgartirish faqat desktop kodida
 * haqiqiy o'zgarish bo'lganda qilinadi.
 *
 * available    — kodda bor va avtomatik testlar yoki haqiqiy API sinovidan o'tgan
 * experimental — kodda bor, real qurilmada to'liq sinalmagan
 * planned      — hali amalga oshirilmagan
 */
export type FeatureStatus = "available" | "experimental" | "planned";
export type FeatureCategory =
  | "voice"
  | "speech"
  | "nlu"
  | "control"
  | "automation"
  | "browser"
  | "files"
  | "screen"
  | "accessibility"
  | "languages"
  | "localAi"
  | "cloudAi"
  | "safety"
  | "distribution";

type L = Record<Locale, string>;

export interface Feature {
  id: string;
  category: FeatureCategory;
  status: FeatureStatus;
  platforms: ("macos" | "windows")[];
  title: L;
  body: L;
}

const both: Feature["platforms"] = ["macos", "windows"];

export const features: Feature[] = [
  {
    id: "voice-commands",
    category: "voice",
    status: "experimental",
    platforms: both,
    title: { uz: "Ovozli buyruqlar", ru: "Голосовые команды", en: "Voice commands" },
    body: {
      uz: "Bir marta bosing va gapiring: gap tugaganini jimlik orqali sezadi va aniq buyruqni darhol bajaradi. Real mikrofon va shovqinli xonada chegaralar hali sozlanmagan.",
      ru: "Нажмите один раз и говорите: конец фразы определяется по паузе, точная команда выполняется сразу. Пороги для реального микрофона и шумной комнаты ещё не настроены.",
      en: "Tap once and speak: end of speech is detected from silence and a clear command runs immediately. Thresholds for real microphones and noisy rooms are not tuned yet.",
    },
  },
  {
    id: "streaming-stt",
    category: "voice",
    status: "experimental",
    platforms: both,
    title: { uz: "Jonli matn (oqimli STT)", ru: "Живая расшифровка (потоковый STT)", en: "Live transcript (streaming STT)" },
    body: {
      uz: "Gapirayotganda matn jonli chiqadi; gap tugagach birinchi amal taxminan 0,3–0,9 soniyada (sintetik nutq va bir nechta real mikrofon o‘lchovi).",
      ru: "Текст появляется во время речи; первое действие — примерно через 0,3–0,9 с после конца фразы (синтетическая речь и несколько замеров с реальным микрофоном).",
      en: "Text appears while you speak; the first action runs about 0.3–0.9 s after you finish (synthetic speech and a few real-microphone measurements).",
    },
  },
  {
    id: "gemini-live",
    category: "voice",
    status: "experimental",
    platforms: both,
    title: { uz: "Real vaqtli suhbat (Gemini Live)", ru: "Разговор в реальном времени (Gemini Live)", en: "Real-time conversation (Gemini Live)" },
    body: {
      uz: "Ikki tomonlama ovozli suhbat, gapni bo‘lish (barge-in) va sessiyani tiklash. Desktop buyruqlari baribir xavfsizlik va tasdiq qatlamidan o‘tadi. Real mikrofon bilan hali sinalmagan.",
      ru: "Двусторонний голосовой диалог, перебивание (barge-in) и восстановление сессии. Команды для компьютера всё равно проходят проверку безопасности и подтверждение. С реальным микрофоном ещё не проверено.",
      en: "Two-way voice conversation with barge-in and session resumption. Desktop commands still pass through the safety and confirmation layer. Not yet tested with a real microphone.",
    },
  },
  {
    id: "tts",
    category: "voice",
    status: "experimental",
    platforms: both,
    title: { uz: "Ovozli javob (TTS)", ru: "Озвучивание ответов (TTS)", en: "Spoken replies (TTS)" },
    body: {
      uz: "macOS `say` yoki edge-tts. O‘zbekcha ovoz faqat edge-tts orqali (internet kerak); talaffuz tinglash testidan o‘tmagan.",
      ru: "macOS `say` или edge-tts. Узбекский голос — только через edge-tts (нужен интернет); произношение не проходило тест прослушивания.",
      en: "macOS `say` or edge-tts. Uzbek voice is available only via edge-tts (needs internet); pronunciation has not passed a listening test.",
    },
  },
  {
    id: "stt-providers",
    category: "speech",
    status: "experimental",
    platforms: both,
    title: { uz: "Gemini Transcribe yoki lokal Whisper", ru: "Gemini Transcribe или локальный Whisper", en: "Gemini Transcribe or local Whisper" },
    body: {
      uz: "Nutqni aniqlash bulutda yoki lokal (MLX / faster-whisper) bajariladi, maxsus lug‘at va tuzatishlar bilan. Haqiqatan ishlagan provayder har natijada yoziladi. Real odam nutqida WER hali o‘lchanmagan.",
      ru: "Распознавание речи в облаке или локально (MLX / faster-whisper), с пользовательским словарём и исправлениями. Фактически сработавший провайдер записывается в каждом результате. WER на живой речи ещё не измерен.",
      en: "Speech recognition in the cloud or locally (MLX / faster-whisper), with a custom vocabulary and corrections. The provider that actually ran is recorded with every result. WER on real human speech has not been measured yet.",
    },
  },
  {
    id: "clarification",
    category: "speech",
    status: "available",
    platforms: both,
    title: { uz: "Noaniqlikda aniqlashtirish", ru: "Уточнение при неуверенности", en: "Clarification when unsure" },
    body: {
      uz: "Nutq ishonchi va buyruq aniqligi alohida baholanadi. Noaniq bo‘lsa, eshitilgan matn ko‘rsatiladi va siz tanlaysiz — jimgina almashtirish yo‘q.",
      ru: "Уверенность распознавания и точность команды оцениваются отдельно. При сомнении показывается услышанный текст, и вы выбираете сами — без молчаливых подмен.",
      en: "Speech confidence and command certainty are scored separately. When in doubt, the heard text is shown and you choose — no silent substitutions.",
    },
  },
  {
    id: "understanding",
    category: "nlu",
    status: "available",
    platforms: both,
    title: { uz: "Til, niyat va obyektni aniqlash", ru: "Определение языка, намерения и объекта", en: "Language, intent and entity detection" },
    body: {
      uz: "Ko‘rilmagan 60 ta matnli buyruqda: til aniqlash 100%, niyat 90%, obyekt 86,7%. Bu real nutq natijasi emas — tushunish qatlamining yuqori chegarasi.",
      ru: "На 60 новых текстовых командах: язык — 100%, намерение — 90%, объект — 86,7%. Это не результат на живой речи, а верхняя граница слоя понимания.",
      en: "On 60 unseen text commands: language 100%, intent 90%, entity 86.7%. This is not a real-speech result — it is the upper bound of the understanding layer.",
    },
  },
  {
    id: "context",
    category: "nlu",
    status: "available",
    platforms: both,
    title: { uz: "Suhbat konteksti", ru: "Контекст разговора", en: "Conversation context" },
    body: {
      uz: "Oxirgi 20 navbat va obyektlar eslab qolinadi: “uni yana och”, “birinchisini och”, “shu faylni ko‘rsat”. Sahifa yangilansa ham suhbat tiklanadi.",
      ru: "Запоминаются последние 20 реплик и объекты: «открой его снова», «открой первый», «покажи этот файл». Разговор восстанавливается после перезагрузки страницы.",
      en: "The last 20 turns and objects are remembered: “open it again”, “open the first one”, “show that file”. The conversation survives a page reload.",
    },
  },
  {
    id: "routing",
    category: "nlu",
    status: "available",
    platforms: both,
    title: { uz: "Aqlli marshrutlash", ru: "Умная маршрутизация", en: "Smart routing" },
    body: {
      uz: "Oddiy buyruq modelsiz (tezkor yo‘l), qidiruv va fayl — maxsus vosita orqali, murakkab vazifa — LLM sikli orqali bajariladi.",
      ru: "Простая команда выполняется без модели (быстрый путь), поиск и файлы — специальным инструментом, сложная задача — циклом LLM.",
      en: "Simple commands run without a model (fast path), search and files use dedicated tools, complex tasks go through the LLM loop.",
    },
  },
  {
    id: "system-control",
    category: "control",
    status: "experimental",
    platforms: both,
    title: { uz: "Ovoz va yorug‘likni boshqarish", ru: "Управление громкостью и яркостью", en: "Volume and brightness control" },
    body: {
      uz: "“Ovozni 40 ga qo‘y”, “сделай тише”, “brightness down” — modelsiz va tasdiqsiz darhol. macOS’da avtomatik sinalmagan; tashqi monitorda yorug‘lik ishlamasligi mumkin.",
      ru: "«Ovozni 40 ga qo‘y», «сделай тише», «brightness down» — сразу, без модели и подтверждения. На macOS автоматически не проверено; яркость внешнего монитора может не меняться.",
      en: "“Ovozni 40 ga qo‘y”, “сделай тише”, “brightness down” — instantly, with no model and no confirmation. Not automatically tested on macOS; external monitor brightness may not work.",
    },
  },
  {
    id: "apps",
    category: "control",
    status: "experimental",
    platforms: both,
    title: { uz: "Ilovalarni ochish va boshqarish", ru: "Запуск приложений и управление ими", en: "Opening and controlling apps" },
    body: {
      uz: "Ilova ochish, AppleScript, koordinata bo‘yicha bosish va yozish. macOS adapteri real Mac’da avtomatik sinalmagan.",
      ru: "Запуск приложений, AppleScript, клики по координатам и ввод текста. Адаптер macOS автоматически не проверен на реальном Mac.",
      en: "Opening apps, AppleScript, clicking by coordinates and typing. The macOS adapter has not been automatically tested on a real Mac.",
    },
  },
  {
    id: "windows-adapter",
    category: "control",
    status: "planned",
    platforms: ["windows"],
    title: { uz: "Windows’da to‘liq qo‘llab-quvvatlash", ru: "Полная поддержка Windows", en: "Full Windows support" },
    body: {
      uz: "Windows adapteri yozilgan, lekin Windows qurilmasida umuman ishga tushirilmagan. Windows OCR va UI Automation rejada.",
      ru: "Адаптер для Windows написан, но ни разу не запускался на устройстве с Windows. Windows OCR и UI Automation — в планах.",
      en: "The Windows adapter is written but has never been run on a Windows device. Windows OCR and UI Automation are planned.",
    },
  },
  {
    id: "abc-loop",
    category: "automation",
    status: "experimental",
    platforms: both,
    title: { uz: "Reja → bajarish → tekshirish → tiklanish", ru: "План → выполнение → проверка → восстановление", en: "Plan → execute → verify → recover" },
    body: {
      uz: "Uch rejim: A — qoida, B — LLM reja, C — ekran + tekshiruv + tiklanish. Sikl avtomatik testlarda (simulyatsiya) sinalgan; real qurilmada benchmark hali o‘tkazilmagan.",
      ru: "Три режима: A — правила, B — план LLM, C — экран + проверка + восстановление. Цикл проверен автотестами (симуляция); бенчмарк на реальном устройстве ещё не проводился.",
      en: "Three modes: A — rules, B — LLM plan, C — screen + verification + recovery. The loop is covered by automated tests (simulation); a real-device benchmark hasn't been run yet.",
    },
  },
  {
    id: "web-search",
    category: "automation",
    status: "experimental",
    platforms: both,
    title: { uz: "Manbali internet qidiruvi", ru: "Поиск в интернете с источниками", en: "Web search with sources" },
    body: {
      uz: "Google Search grounding (Gemini) yoki bepul zaxira — DuckDuckGo va Wikipedia. Javob faqat topilgan natijalardan, manbalar bilan. Grounding bepul tarifda kvota tufayli ishlamadi.",
      ru: "Google Search grounding (Gemini) или бесплатный резерв — DuckDuckGo и Wikipedia. Ответ только по найденным результатам, с источниками. Grounding на бесплатном тарифе не сработал из-за квоты.",
      en: "Google Search grounding (Gemini) or a free fallback — DuckDuckGo and Wikipedia. Answers use only the retrieved results, with sources. Grounding didn't work on the free tier due to quota.",
    },
  },
  {
    id: "streaming-answers",
    category: "automation",
    status: "planned",
    platforms: both,
    title: { uz: "Javobni oqim bilan chiqarish", ru: "Потоковый вывод ответа", en: "Streaming answers" },
    body: {
      uz: "Hozir to‘liq javob kutiladi va halol “o‘ylayapman” holati ko‘rsatiladi. Oqimli javob va gap-gap TTS rejada.",
      ru: "Сейчас ответ выводится целиком, а пока он готовится, честно показывается «думаю». Потоковый ответ и озвучка по предложениям — в планах.",
      en: "Today the full answer is awaited, with an honest “thinking” state. Streaming answers and sentence-by-sentence TTS are planned.",
    },
  },
  {
    id: "open-url",
    category: "browser",
    status: "experimental",
    platforms: both,
    title: { uz: "Saytlarni ochish va ekran orqali harakat", ru: "Открытие сайтов и действия через экран", en: "Opening sites and acting via the screen" },
    body: {
      uz: "Brauzer vazifalari hozir manzil ochish va ekran/koordinata orqali bajariladi.",
      ru: "Задачи в браузере сейчас выполняются через открытие адреса и действия по экрану/координатам.",
      en: "Browser tasks currently work by opening a URL and acting through the screen and coordinates.",
    },
  },
  {
    id: "dom-automation",
    category: "browser",
    status: "planned",
    platforms: both,
    title: { uz: "DOM orqali brauzer boshqaruvi", ru: "Управление браузером через DOM", en: "DOM-level browser control" },
    body: {
      uz: "Playwright orqali sahifa elementlari bilan bevosita ishlash rejada.",
      ru: "Прямая работа с элементами страницы через Playwright — в планах.",
      en: "Working directly with page elements through Playwright is planned.",
    },
  },
  {
    id: "file-search",
    category: "files",
    status: "experimental",
    platforms: both,
    title: { uz: "Fayl qidirish va ochish", ru: "Поиск и открытие файлов", en: "Finding and opening files" },
    body: {
      uz: "Faqat ruxsat berilgan ish papkasi ichida (Spotlight / os.walk). Sana va tur bo‘yicha filtr hali yo‘q. Savatga o‘tkazish tasdiq bilan.",
      ru: "Только внутри разрешённой рабочей папки (Spotlight / os.walk). Фильтра по дате и типу пока нет. Перемещение в корзину — с подтверждением.",
      en: "Only inside the permitted workspace folder (Spotlight / os.walk). No date or type filters yet. Moving to Trash requires confirmation.",
    },
  },
  {
    id: "screen",
    category: "screen",
    status: "experimental",
    platforms: both,
    title: { uz: "Ekranni tushunish", ru: "Понимание экрана", en: "Screen understanding" },
    body: {
      uz: "Ekran surati vision modelga beriladi. Faqat asosiy monitor. Real Mac’da sinalmagan.",
      ru: "Снимок экрана передаётся vision-модели. Только основной монитор. На реальном Mac не проверено.",
      en: "A screenshot is passed to a vision model. Primary monitor only. Not tested on a real Mac.",
    },
  },
  {
    id: "ocr",
    category: "screen",
    status: "experimental",
    platforms: ["macos"],
    title: { uz: "OCR va accessibility daraxti (macOS)", ru: "OCR и дерево доступности (macOS)", en: "OCR and accessibility tree (macOS)" },
    body: {
      uz: "Ixtiyoriy Apple Vision OCR va AXUIElement daraxti modelga matnli kontekst sifatida. MVP, real Mac’da ishga tushirilmagan.",
      ru: "Необязательный OCR Apple Vision и дерево AXUIElement как текстовый контекст для модели. MVP, на реальном Mac не запускался.",
      en: "Optional Apple Vision OCR and the AXUIElement tree as text context for the model. MVP, not yet run on a real Mac.",
    },
  },
  {
    id: "voice-first",
    category: "accessibility",
    status: "available",
    platforms: both,
    title: { uz: "Ovoz — asosiy boshqaruv usuli", ru: "Голос — основной способ управления", en: "Voice as the primary interface" },
    body: {
      uz: "Interfeys kam harakat (reduced motion), kam shaffoflik va yuqori kontrast sozlamalarini hurmat qiladi.",
      ru: "Интерфейс учитывает настройки уменьшения движения, прозрачности и повышенного контраста.",
      en: "The interface respects reduced motion, reduced transparency and increased contrast settings.",
    },
  },
  {
    id: "screen-reader",
    category: "accessibility",
    status: "planned",
    platforms: both,
    title: { uz: "VoiceOver bilan sinov va ovozli tasdiq", ru: "Тестирование с VoiceOver и голосовое подтверждение", en: "VoiceOver testing and voice confirmation" },
    body: {
      uz: "Yordamchi texnologiyalar bilan sinov, foydalanuvchi tadqiqoti va ovoz bilan “ha/yo‘q” tasdiqlash rejada.",
      ru: "Тестирование со вспомогательными технологиями, исследование с пользователями и голосовое «да/нет» — в планах.",
      en: "Testing with assistive technologies, user research and spoken “yes/no” confirmation are planned.",
    },
  },
  {
    id: "ui-languages",
    category: "languages",
    status: "available",
    platforms: both,
    title: { uz: "3 tilli interfeys va buyruqlar", ru: "Интерфейс и команды на 3 языках", en: "3-language interface and commands" },
    body: {
      uz: "O‘zbek (lotin va kirill), rus va ingliz. Aralash gaplar ham qisman tushuniladi. Backend xato matnlari hozircha faqat o‘zbekcha.",
      ru: "Узбекский (латиница и кириллица), русский и английский. Смешанные фразы понимаются частично. Тексты ошибок бэкенда пока только на узбекском.",
      en: "Uzbek (Latin and Cyrillic), Russian and English. Mixed-language phrases are partially understood. Backend error messages are Uzbek-only for now.",
    },
  },
  {
    id: "ollama",
    category: "localAi",
    status: "available",
    platforms: both,
    title: { uz: "Lokal model — Ollama (Qwen 3.5)", ru: "Локальная модель — Ollama (Qwen 3.5)", en: "Local model — Ollama (Qwen 3.5)" },
    body: {
      uz: "Tarmoq, timeout, 429, 5xx yoki kalit xatosida avtomatik zaxira. Haqiqiy sinovda noto‘g‘ri kalit va uzilgan tarmoqda Ollama javob berdi.",
      ru: "Автоматический резерв при ошибках сети, таймаутах, 429, 5xx или ключа. В реальной проверке Ollama ответила при неверном ключе и отключённой сети.",
      en: "Automatic fallback on network errors, timeouts, 429, 5xx or key errors. In a real test Ollama answered with a wrong key and the network disconnected.",
    },
  },
  {
    id: "gemini",
    category: "cloudAi",
    status: "available",
    platforms: both,
    title: { uz: "Gemini — asosiy model", ru: "Gemini — основная модель", en: "Gemini — primary model" },
    body: {
      uz: "Matn va ekran surati, model zanjiri bilan. Haqiqiy API bilan sinalgan (JSON, rasm, uz/ru/en/aralash buyruqlar). Faol provayder statusda halol ko‘rsatiladi.",
      ru: "Текст и снимок экрана, с цепочкой моделей. Проверено на реальном API (JSON, изображения, команды uz/ru/en/смешанные). Активный провайдер честно показывается в статусе.",
      en: "Text and screenshots, with a model chain. Tested against the real API (JSON, images, uz/ru/en/mixed commands). The active provider is shown honestly in the status.",
    },
  },
  {
    id: "claude",
    category: "cloudAi",
    status: "experimental",
    platforms: both,
    title: { uz: "Claude provayderi", ru: "Провайдер Claude", en: "Claude provider" },
    body: {
      uz: "Kodda qo‘llab-quvvatlanadi, real model bilan avtomatik sinalmagan.",
      ru: "Поддерживается в коде, с реальной моделью автоматически не проверялся.",
      en: "Supported in code, not automatically tested with the real model.",
    },
  },
  {
    id: "safety",
    category: "safety",
    status: "available",
    platforms: both,
    title: { uz: "Tasdiq, xavf tasnifi va favqulodda to‘xtatish", ru: "Подтверждение, оценка риска и экстренная остановка", en: "Confirmation, risk classification and emergency stop" },
    body: {
      uz: "Xavfli amallar tasdiq so‘raydi, taqiqlangan yo‘llar bloklanadi, mahalliy API Host/Origin/sessiya kaliti bilan himoyalangan, loglarda shaxsiy ma’lumot yashiriladi.",
      ru: "Опасные действия требуют подтверждения, запрещённые пути блокируются, локальный API защищён Host/Origin/ключом сессии, личные данные скрываются в логах.",
      en: "Risky actions require confirmation, forbidden paths are blocked, the local API is protected by Host/Origin/session key checks, and personal data is redacted from logs.",
    },
  },
  {
    id: "installers",
    category: "distribution",
    status: "planned",
    platforms: both,
    title: { uz: "O‘rnatuvchilar (.dmg / .exe)", ru: "Установщики (.dmg / .exe)", en: "Installers (.dmg / .exe)" },
    body: {
      uz: "Hozir faqat manba koddan ishga tushiriladi. Imzolangan o‘rnatuvchilar rejada.",
      ru: "Сейчас запуск только из исходников. Подписанные установщики — в планах.",
      en: "Currently runs from source only. Signed installers are planned.",
    },
  },
  {
    id: "auto-update",
    category: "distribution",
    status: "planned",
    platforms: both,
    title: { uz: "Avtomatik yangilanish", ru: "Автообновление", en: "Automatic updates" },
    body: {
      uz: "Sayt yangilanishni tekshirish API kontraktini taqdim etadi; desktop ilovada yangilovchi hali yozilmagan.",
      ru: "Сайт предоставляет API-контракт проверки обновлений; в desktop-приложении модуль обновления ещё не написан.",
      en: "The website provides the update-check API contract; the updater in the desktop app has not been written yet.",
    },
  },
];

export const categoryOrder: FeatureCategory[] = [
  "voice",
  "speech",
  "nlu",
  "control",
  "automation",
  "browser",
  "files",
  "screen",
  "accessibility",
  "languages",
  "localAi",
  "cloudAi",
  "safety",
  "distribution",
];
