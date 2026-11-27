import type { Locale } from "@/lib/i18n/config";

/**
 * Hujjatlar markazi kontenti. Har bir maqola uch tilda.
 * Manba: desktop repozitoriyasining README.md, docs/VOICE_AND_GEMINI.md, docs/SECURITY.md, docs/LIMITATIONS.md.
 * Yangi maqola qo'shish: shu massivga obyekt qo'shing — navigatsiya, qidiruv va sitemap avtomatik yangilanadi.
 */
export type Block = string | { code: string } | { list: string[] } | { note: string };
type L<T> = Record<Locale, T>;

export interface DocSection {
  id: string;
  heading: L<string>;
  blocks: L<Block[]>;
}

export interface DocArticle {
  slug: string;
  group: "start" | "setup" | "use" | "help";
  title: L<string>;
  summary: L<string>;
  sections: DocSection[];
  related: string[];
}

const RUN_BACKEND = `cd ~/MAGISTRATURA/"XADICHA AI"/backend
source .venv/bin/activate
python -m xadicha serve`;

const SETUP = `git clone https://github.com/shohruxshermirzayev/XADICHA-AI.git
cd XADICHA-AI/backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
cd .. && npm install`;

export const docs: DocArticle[] = [
  {
    slug: "getting-started",
    group: "start",
    title: { uz: "Boshlash", ru: "Начало работы", en: "Getting started" },
    summary: {
      uz: "XADICHA AI nima, qanday ishlaydi va hozir qaysi bosqichda.",
      ru: "Что такое XADICHA AI, как она работает и на каком этапе сейчас.",
      en: "What XADICHA AI is, how it works and where it stands today.",
    },
    sections: [
      {
        id: "what",
        heading: { uz: "XADICHA nima", ru: "Что такое XADICHA", en: "What XADICHA is" },
        blocks: {
          uz: [
            "XADICHA AI — kompyuterni tabiiy nutq va ekran konteksti orqali boshqaruvchi multimodal agent. U ikki qismdan iborat: Python’dagi backend (nutq, ekran, model, boshqaruv, xavfsizlik) va Next.js’dagi lokal interfeys.",
            { list: ["Siz buyruq aytasiz yoki yozasiz.", "Agent tilni va niyatni aniqlaydi.", "Oddiy buyruq darhol bajariladi; murakkab vazifa uchun reja tuziladi.", "Har qadam interfeysda ko‘rinadi, xavfli amal tasdiq so‘raydi."] },
          ],
          ru: [
            "XADICHA AI — мультимодальный агент, который управляет компьютером через естественную речь и контекст экрана. Он состоит из двух частей: бэкенд на Python (речь, экран, модель, управление, безопасность) и локальный интерфейс на Next.js.",
            { list: ["Вы произносите или пишете команду.", "Агент определяет язык и намерение.", "Простая команда выполняется сразу; для сложной задачи строится план.", "Каждый шаг виден в интерфейсе, опасное действие требует подтверждения."] },
          ],
          en: [
            "XADICHA AI is a multimodal agent that controls your computer through natural speech and screen context. It has two parts: a Python backend (speech, screen, model, control, safety) and a local Next.js interface.",
            { list: ["You speak or type a command.", "The agent detects the language and intent.", "Simple commands run immediately; complex tasks get a plan.", "Every step is visible in the interface; risky actions ask for confirmation."] },
          ],
        },
      },
      {
        id: "status",
        heading: { uz: "Hozirgi holat", ru: "Текущее состояние", en: "Current status" },
        blocks: {
          uz: [{ note: "Rasmiy o‘rnatuvchi hali chiqmagan. Hozir XADICHA’ni manba koddan ishga tushirish mumkin. Hech bir platforma “production-ready” deb belgilanmagan." }],
          ru: [{ note: "Официального установщика пока нет. Сейчас XADICHA можно запустить из исходного кода. Ни одна платформа не объявлена готовой к продакшену." }],
          en: [{ note: "No official installer has shipped yet. Today XADICHA can be run from source. No platform is declared production-ready." }],
        },
      },
    ],
    related: ["installation", "first-launch", "system-requirements"],
  },
  {
    slug: "installation",
    group: "start",
    title: { uz: "O‘rnatish", ru: "Установка", en: "Installation" },
    summary: {
      uz: "Manba koddan o‘rnatish (hozirgi yagona yo‘l) va rasmiy o‘rnatuvchilar haqida.",
      ru: "Установка из исходников (сейчас единственный способ) и об официальных установщиках.",
      en: "Installing from source (the only way today) and about official installers.",
    },
    sections: [
      {
        id: "source",
        heading: { uz: "Manba koddan", ru: "Из исходного кода", en: "From source" },
        blocks: {
          uz: ["Talab: Python 3.12 va Node.js 20+. Quyidagi buyruqlarni Terminal’da bajaring:", { code: SETUP }, "So‘ng `backend/.env` faylida kerakli kalitlarni yozing (masalan, `GEMINI_API_KEY`). Kalitlar faqat shu faylda saqlanadi va brauzerga chiqmaydi."],
          ru: ["Требуется Python 3.12 и Node.js 20+. Выполните в Терминале:", { code: SETUP }, "Затем укажите нужные ключи в `backend/.env` (например, `GEMINI_API_KEY`). Ключи хранятся только в этом файле и не попадают в браузер."],
          en: ["You need Python 3.12 and Node.js 20+. Run in a terminal:", { code: SETUP }, "Then put the required keys in `backend/.env` (for example `GEMINI_API_KEY`). Keys live only in that file and never reach the browser."],
        },
      },
      {
        id: "installers",
        heading: { uz: "Rasmiy o‘rnatuvchilar", ru: "Официальные установщики", en: "Official installers" },
        blocks: {
          uz: ["`.dmg` (macOS) va `.exe` (Windows) o‘rnatuvchilar rejada. Ular chiqqanda “Yuklab olish” sahifasida SHA-256 bilan birga avtomatik paydo bo‘ladi."],
          ru: ["Установщики `.dmg` (macOS) и `.exe` (Windows) в планах. Когда они выйдут, они автоматически появятся на странице «Скачать» вместе с SHA-256."],
          en: ["`.dmg` (macOS) and `.exe` (Windows) installers are planned. Once published they appear automatically on the Download page together with their SHA-256."],
        },
      },
    ],
    related: ["first-launch", "ai-providers", "troubleshooting"],
  },
  {
    slug: "first-launch",
    group: "start",
    title: { uz: "Birinchi ishga tushirish", ru: "Первый запуск", en: "First launch" },
    summary: { uz: "Backend va interfeysni ishga tushirish.", ru: "Запуск бэкенда и интерфейса.", en: "Starting the backend and the interface." },
    sections: [
      {
        id: "run",
        heading: { uz: "Ikki Terminal oynasi", ru: "Две вкладки Терминала", en: "Two terminal tabs" },
        blocks: {
          uz: ["1-oyna — backend (agent):", { code: RUN_BACKEND }, "2-oyna — interfeys:", { code: `cd ~/MAGISTRATURA/"XADICHA AI"\nnpm run dev` }, "Keyin brauzerda http://localhost:3000 ni oching."],
          ru: ["Вкладка 1 — бэкенд (агент):", { code: RUN_BACKEND }, "Вкладка 2 — интерфейс:", { code: `cd ~/MAGISTRATURA/"XADICHA AI"\nnpm run dev` }, "Затем откройте в браузере http://localhost:3000."],
          en: ["Tab 1 — backend (agent):", { code: RUN_BACKEND }, "Tab 2 — interface:", { code: `cd ~/MAGISTRATURA/"XADICHA AI"\nnpm run dev` }, "Then open http://localhost:3000 in your browser."],
        },
      },
      {
        id: "terminal-only",
        heading: { uz: "Faqat terminalda", ru: "Только в терминале", en: "Terminal only" },
        blocks: {
          uz: ["Interfeyssiz: `python -m xadicha` (matn) yoki `python -m xadicha --voice --lang uz` (ovoz)."],
          ru: ["Без интерфейса: `python -m xadicha` (текст) или `python -m xadicha --voice --lang ru` (голос)."],
          en: ["Without the interface: `python -m xadicha` (text) or `python -m xadicha --voice --lang en` (voice)."],
        },
      },
    ],
    related: ["voice-setup", "microphone", "language-settings"],
  },
  {
    slug: "voice-setup",
    group: "setup",
    title: { uz: "Ovozni sozlash", ru: "Настройка голоса", en: "Voice setup" },
    summary: { uz: "Nutqni aniqlash (STT) va ovozli javob (TTS) sozlamalari.", ru: "Настройки распознавания (STT) и озвучивания (TTS).", en: "Speech recognition (STT) and spoken reply (TTS) settings." },
    sections: [
      {
        id: "stt",
        heading: { uz: "Nutqni aniqlash", ru: "Распознавание речи", en: "Speech recognition" },
        blocks: {
          uz: ["`XADICHA_STT=auto|gemini|whisper`. `gemini` — bulutda Gemini Transcribe; `whisper` — lokal (Apple Silicon’da MLX, boshqalarda faster-whisper); `auto` — mavjudiga qarab tanlaydi.", "Ismlar va maxsus so‘zlar uchun `backend/vocabulary.json` lug‘atini yarating (namuna: `vocabulary.example.json`)."],
          ru: ["`XADICHA_STT=auto|gemini|whisper`. `gemini` — облачный Gemini Transcribe; `whisper` — локально (MLX на Apple Silicon, иначе faster-whisper); `auto` — выбирает доступный.", "Для имён и особых слов создайте словарь `backend/vocabulary.json` (образец: `vocabulary.example.json`)."],
          en: ["`XADICHA_STT=auto|gemini|whisper`. `gemini` — cloud Gemini Transcribe; `whisper` — local (MLX on Apple Silicon, faster-whisper elsewhere); `auto` — picks what's available.", "For names and special words create `backend/vocabulary.json` (template: `vocabulary.example.json`)."],
        },
      },
      {
        id: "tts",
        heading: { uz: "Ovozli javob", ru: "Озвучивание", en: "Spoken replies" },
        blocks: {
          uz: ["macOS `say` da o‘zbek ovozi yo‘q. O‘zbekcha javob uchun `TTS_ENGINE=edge` qo‘ying (internet kerak)."],
          ru: ["В macOS `say` нет узбекского голоса. Для узбекских ответов установите `TTS_ENGINE=edge` (нужен интернет)."],
          en: ["macOS `say` has no Uzbek voice. For Uzbek replies set `TTS_ENGINE=edge` (requires internet)."],
        },
      },
    ],
    related: ["microphone", "language-settings", "offline-mode"],
  },
  {
    slug: "microphone",
    group: "setup",
    title: { uz: "Mikrofonni sozlash", ru: "Настройка микрофона", en: "Microphone configuration" },
    summary: { uz: "Mikrofon ruxsati va tanlash.", ru: "Разрешение и выбор микрофона.", en: "Microphone permission and selection." },
    sections: [
      {
        id: "permission",
        heading: { uz: "Ruxsat berish", ru: "Разрешение", en: "Permission" },
        blocks: {
          uz: ["Mikrofonni faqat backend yozadi, brauzer emas. macOS’da: Tizim sozlamalari → Maxfiylik va xavfsizlik → Mikrofon — backend ishga tushirilgan Terminal (yoki ilova) uchun ruxsatni yoqing.", "Mikrofon qurilmasini Sozlamalar → Ishlash sozlamalari bo‘limida tanlash mumkin."],
          ru: ["Микрофон записывает только бэкенд, не браузер. В macOS: Системные настройки → Конфиденциальность и безопасность → Микрофон — включите доступ для Терминала (или приложения), в котором запущен бэкенд.", "Устройство микрофона выбирается в Настройки → Параметры работы."],
          en: ["Only the backend records the microphone, never the browser. On macOS: System Settings → Privacy & Security → Microphone — enable access for the Terminal (or app) running the backend.", "The microphone device can be selected under Settings → Runtime settings."],
        },
      },
      {
        id: "echo",
        heading: { uz: "Aks-sado", ru: "Эхо", en: "Echo" },
        blocks: {
          uz: [{ note: "macOS’da aks-sadoni so‘ndirish yo‘q: Gemini Live’da quloqchinsiz gaplashsangiz, XADICHA o‘z ovozini ham eshitishi mumkin. Quloqchin tavsiya etiladi." }],
          ru: [{ note: "В macOS нет эхоподавления: в Gemini Live без наушников XADICHA может слышать собственный голос. Рекомендуются наушники." }],
          en: [{ note: "There is no echo cancellation on macOS: in Gemini Live without headphones XADICHA may hear its own voice. Headphones are recommended." }],
        },
      },
    ],
    related: ["voice-setup", "troubleshooting"],
  },
  {
    slug: "language-settings",
    group: "setup",
    title: { uz: "Til sozlamalari", ru: "Языковые настройки", en: "Language settings" },
    summary: { uz: "Interfeys va buyruqlar tili.", ru: "Язык интерфейса и команд.", en: "Interface and command language." },
    sections: [
      {
        id: "languages",
        heading: { uz: "Qo‘llab-quvvatlanadigan tillar", ru: "Поддерживаемые языки", en: "Supported languages" },
        blocks: {
          uz: ["Interfeys tili Sozlamalarda o‘zgartiriladi (o‘zbek, rus, ingliz). Buyruq tili har safar avtomatik aniqlanadi; o‘zbek tilida lotin va kirill yozuvi tushuniladi.", "Ovozli rejimda tilni oldindan ko‘rsatish mumkin: `--lang uz|ru|en`."],
          ru: ["Язык интерфейса меняется в Настройках (узбекский, русский, английский). Язык команды определяется автоматически каждый раз; узбекский понимается на латинице и кириллице.", "В голосовом режиме язык можно указать заранее: `--lang uz|ru|en`."],
          en: ["The interface language is changed in Settings (Uzbek, Russian, English). The command language is detected automatically each time; Uzbek is understood in Latin and Cyrillic.", "In voice mode you can set the language up front: `--lang uz|ru|en`."],
        },
      },
    ],
    related: ["voice-setup"],
  },
  {
    slug: "ai-providers",
    group: "setup",
    title: { uz: "AI provayderlari", ru: "AI-провайдеры", en: "AI providers" },
    summary: { uz: "Gemini, Ollama va Claude — tanlash va zaxira.", ru: "Gemini, Ollama и Claude — выбор и резерв.", en: "Gemini, Ollama and Claude — choice and fallback." },
    sections: [
      {
        id: "choose",
        heading: { uz: "Provayderni tanlash", ru: "Выбор провайдера", en: "Choosing a provider" },
        blocks: {
          uz: ["`XADICHA_PROVIDER=gemini` — asosiy. Model `GEMINI_MODEL` bilan sozlanadi; xatoda model zanjiri, keyin Ollama zaxirasi ishlaydi. Faol provayder statusda ko‘rsatiladi.", "Claude ham qo‘llab-quvvatlanadi, lekin real model bilan avtomatik sinalmagan."],
          ru: ["`XADICHA_PROVIDER=gemini` — основной. Модель задаётся `GEMINI_MODEL`; при ошибке работает цепочка моделей, затем резерв Ollama. Активный провайдер показывается в статусе.", "Claude тоже поддерживается, но с реальной моделью автоматически не проверялся."],
          en: ["`XADICHA_PROVIDER=gemini` is the primary option. The model is set with `GEMINI_MODEL`; on errors a model chain runs, then the Ollama fallback. The active provider is shown in the status.", "Claude is also supported but hasn't been automatically tested with the real model."],
        },
      },
      {
        id: "keys",
        heading: { uz: "Kalitlar", ru: "Ключи", en: "Keys" },
        blocks: {
          uz: [{ note: "API kalitlari faqat `backend/.env` da saqlanadi va hech qachon brauzerga yuborilmaydi." }],
          ru: [{ note: "API-ключи хранятся только в `backend/.env` и никогда не отправляются в браузер." }],
          en: [{ note: "API keys are stored only in `backend/.env` and are never sent to the browser." }],
        },
      },
    ],
    related: ["local-models", "offline-mode", "security-privacy"],
  },
  {
    slug: "local-models",
    group: "setup",
    title: { uz: "Lokal AI modellari", ru: "Локальные AI-модели", en: "Local AI models" },
    summary: { uz: "Ollama va Qwen 3.5 ni o‘rnatish.", ru: "Установка Ollama и Qwen 3.5.", en: "Installing Ollama and Qwen 3.5." },
    sections: [
      {
        id: "ollama",
        heading: { uz: "Ollama", ru: "Ollama", en: "Ollama" },
        blocks: {
          uz: ["ollama.com saytidan Ollama’ni o‘rnating, keyin modelni yuklab oling:", { code: "ollama pull qwen3.5:9b" }, "9B model taxminan 6 GB joy egallaydi va kamida 16 GB RAM tavsiya etiladi. Ollama ishlab tursa, bulutli model ishlamaganda XADICHA unga avtomatik o‘tadi."],
          ru: ["Установите Ollama с сайта ollama.com и скачайте модель:", { code: "ollama pull qwen3.5:9b" }, "Модель 9B занимает около 6 ГБ, рекомендуется минимум 16 ГБ ОЗУ. Если Ollama запущена, XADICHA автоматически переключается на неё при сбое облачной модели."],
          en: ["Install Ollama from ollama.com, then pull the model:", { code: "ollama pull qwen3.5:9b" }, "The 9B model takes about 6 GB and at least 16 GB of RAM is recommended. With Ollama running, XADICHA switches to it automatically when the cloud model fails."],
        },
      },
    ],
    related: ["ai-providers", "offline-mode", "system-requirements"],
  },
  {
    slug: "browser-automation",
    group: "use",
    title: { uz: "Brauzer avtomatizatsiyasi", ru: "Автоматизация браузера", en: "Browser automation" },
    summary: { uz: "Brauzerda nima qila oladi va nima hali yo‘q.", ru: "Что умеет в браузере и чего пока нет.", en: "What it can do in the browser and what's missing." },
    sections: [
      {
        id: "now",
        heading: { uz: "Hozir", ru: "Сейчас", en: "Today" },
        blocks: {
          uz: ["Saytni ochish (“YouTube’ni och”), internetda qidirish va ekran orqali bosish/yozish. Sahifa elementlarini DOM orqali bevosita boshqarish (Playwright) — rejada."],
          ru: ["Открытие сайта («открой YouTube»), поиск в интернете и клики/ввод через экран. Прямое управление элементами страницы через DOM (Playwright) — в планах."],
          en: ["Opening a site (“open YouTube”), web search and clicking/typing via the screen. Direct control of page elements through the DOM (Playwright) is planned."],
        },
      },
    ],
    related: ["computer-control"],
  },
  {
    slug: "computer-control",
    group: "use",
    title: { uz: "Kompyuterni boshqarish", ru: "Управление компьютером", en: "Computer control" },
    summary: { uz: "Tizim buyruqlari, ilovalar, fayllar va tasdiq.", ru: "Системные команды, приложения, файлы и подтверждение.", en: "System commands, apps, files and confirmation." },
    sections: [
      {
        id: "examples",
        heading: { uz: "Buyruq misollari", ru: "Примеры команд", en: "Example commands" },
        blocks: {
          uz: [{ list: ["“Ovozini ko‘tar”, “ovozni o‘chir”, “ovozni 40 ga qo‘y”", "“Yorug‘likni oshir”", "“Telegram’ni och”", "“Shartnoma faylini top”", "“Uni yana och”, “birinchisini och”"] }],
          ru: [{ list: ["«Сделай громче», «выключи звук», «сделай громкость 40»", "«Прибавь яркость»", "«Открой Telegram»", "«Найди файл договора»", "«Открой его снова», «открой первый»"] }],
          en: [{ list: ["“Volume up”, “mute”, “set the volume to 40”", "“Brightness up”", "“Open Telegram”", "“Find the contract file”", "“Open it again”, “open the first one”"] }],
        },
      },
      {
        id: "safety",
        heading: { uz: "Tasdiq va to‘xtatish", ru: "Подтверждение и остановка", en: "Confirmation and stopping" },
        blocks: {
          uz: ["Oddiy tizim buyruqlari tasdiqsiz bajariladi. Fayl o‘chirish kabi xavfli amallar tasdiq dialogini chiqaradi. Istalgan vazifani interfeysdagi to‘xtatish tugmasi bilan darhol bekor qilish mumkin."],
          ru: ["Простые системные команды выполняются без подтверждения. Опасные действия, например удаление файлов, вызывают диалог подтверждения. Любую задачу можно сразу отменить кнопкой остановки."],
          en: ["Simple system commands run without confirmation. Risky actions such as deleting files open a confirmation dialog. Any task can be cancelled immediately with the stop button."],
        },
      },
    ],
    related: ["security-privacy", "accessibility"],
  },
  {
    slug: "accessibility",
    group: "use",
    title: { uz: "Qulaylik (accessibility)", ru: "Доступность", en: "Accessibility" },
    summary: { uz: "Ko‘rishda qiynaladigan foydalanuvchilar uchun.", ru: "Для незрячих и слабовидящих пользователей.", en: "For blind and low-vision users." },
    sections: [
      {
        id: "design",
        heading: { uz: "Dizayn tamoyillari", ru: "Принципы", en: "Principles" },
        blocks: {
          uz: ["XADICHA ovoz bilan boshqarish uchun yaratilgan. Interfeys tizimning kam harakat, kam shaffoflik va yuqori kontrast sozlamalariga moslashadi.", { note: "VoiceOver va boshqa yordamchi texnologiyalar bilan sinov hali o‘tkazilmagan. Ovoz bilan “ha/yo‘q” tasdiqlash rejada — hozir tasdiq kartasi faqat ekranda." }],
          ru: ["XADICHA создана для голосового управления. Интерфейс подстраивается под системные настройки уменьшения движения, прозрачности и повышенного контраста.", { note: "Тестирование с VoiceOver и другими вспомогательными технологиями ещё не проводилось. Голосовое «да/нет» — в планах; сейчас карточка подтверждения только на экране." }],
          en: ["XADICHA is built for voice control. The interface adapts to system settings for reduced motion, reduced transparency and increased contrast.", { note: "Testing with VoiceOver and other assistive technologies hasn't been done yet. Spoken “yes/no” confirmation is planned — today the confirmation card is on-screen only." }],
        },
      },
    ],
    related: ["computer-control", "voice-setup"],
  },
  {
    slug: "offline-mode",
    group: "use",
    title: { uz: "Oflayn rejim", ru: "Офлайн-режим", en: "Offline mode" },
    summary: { uz: "Internetsiz nima ishlaydi.", ru: "Что работает без интернета.", en: "What works without internet." },
    sections: [
      {
        id: "offline",
        heading: { uz: "Sozlash", ru: "Настройка", en: "Setup" },
        blocks: {
          uz: ["Sozlamalar → Ishlash sozlamalari → Oflayn rejim. Bunda Ollama (lokal model) va lokal Whisper ishlatiladi.", { list: ["Ishlaydi: tizim buyruqlari, ilova ochish, lokal model bilan muloqot, lokal nutqni aniqlash.", "Ishlamaydi: Gemini, Gemini Live, internet qidiruvi, edge-tts orqali o‘zbekcha ovoz."] }],
          ru: ["Настройки → Параметры работы → Офлайн-режим. Используются Ollama (локальная модель) и локальный Whisper.", { list: ["Работает: системные команды, запуск приложений, диалог с локальной моделью, локальное распознавание речи.", "Не работает: Gemini, Gemini Live, поиск в интернете, узбекская озвучка через edge-tts."] }],
          en: ["Settings → Runtime settings → Offline mode. This uses Ollama (local model) and local Whisper.", { list: ["Works: system commands, opening apps, chatting with the local model, local speech recognition.", "Doesn't work: Gemini, Gemini Live, web search, Uzbek voice via edge-tts."] }],
        },
      },
    ],
    related: ["local-models", "ai-providers"],
  },
  {
    slug: "troubleshooting",
    group: "help",
    title: { uz: "Muammolarni hal qilish", ru: "Решение проблем", en: "Troubleshooting" },
    summary: { uz: "Eng ko‘p uchraydigan muammolar.", ru: "Самые частые проблемы.", en: "The most common problems." },
    sections: [
      {
        id: "common",
        heading: { uz: "Tez-tez uchraydigan holatlar", ru: "Частые ситуации", en: "Common situations" },
        blocks: {
          uz: [{ list: ["Interfeys “offline” ko‘rsatyapti — backend ishga tushirilganini tekshiring (`python -m xadicha serve`).", "Birinchi javob ~20 soniya kechikdi — asosiy Gemini modeli vaqtincha javob bermagan bo‘lishi mumkin; zanjir keyingi modelga o‘tadi.", "Whisper sekin — Apple Silicon’da MLX faol ekanini tekshiring; faster-whisper (CPU) sekinroq.", "Ekran harakatlari ishlamayapti — macOS’da Ekranni yozish va Accessibility ruxsatlari kerak."] }, "Mac’da o‘z-o‘zini tekshirish: `python backend/scripts/mac_selftest.py`."],
          ru: [{ list: ["Интерфейс показывает «offline» — проверьте, что бэкенд запущен (`python -m xadicha serve`).", "Первый ответ задержался на ~20 с — основная модель Gemini могла временно не ответить; цепочка переходит к следующей.", "Whisper медленный — проверьте, что на Apple Silicon активен MLX; faster-whisper (CPU) медленнее.", "Не работают действия на экране — в macOS нужны разрешения «Запись экрана» и «Универсальный доступ»."] }, "Самопроверка на Mac: `python backend/scripts/mac_selftest.py`."],
          en: [{ list: ["The interface shows “offline” — check the backend is running (`python -m xadicha serve`).", "The first reply took ~20 s — the primary Gemini model may have been temporarily unavailable; the chain moves on.", "Whisper is slow — check MLX is active on Apple Silicon; faster-whisper (CPU) is slower.", "Screen actions don't work — macOS needs Screen Recording and Accessibility permissions."] }, "Self-test on a Mac: `python backend/scripts/mac_selftest.py`."],
        },
      },
    ],
    related: ["microphone", "system-requirements", "faq"],
  },
  {
    slug: "security-privacy",
    group: "help",
    title: { uz: "Xavfsizlik va maxfiylik", ru: "Безопасность и приватность", en: "Security and privacy" },
    summary: { uz: "Ma’lumotlaringiz qanday himoyalanadi.", ru: "Как защищены ваши данные.", en: "How your data is protected." },
    sections: [
      {
        id: "local",
        heading: { uz: "Lokal himoya", ru: "Локальная защита", en: "Local protection" },
        blocks: {
          uz: [{ list: ["Mahalliy API Host, Origin va sessiya kaliti bilan himoyalangan; masofadan kirish nazarda tutilmagan.", "Har bir amal xavf darajasiga ko‘ra tasniflanadi; xavflilari tasdiq so‘raydi.", "Taqiqlangan yo‘llar (tizim papkalari va h.k.) bloklanadi.", "Loglarda shaxsiy ma’lumotlar yashiriladi (redaksiya)."] }],
          ru: [{ list: ["Локальный API защищён проверкой Host, Origin и ключом сессии; удалённый доступ не предусмотрен.", "Каждое действие классифицируется по уровню риска; опасные требуют подтверждения.", "Запрещённые пути (системные папки и т. п.) блокируются.", "Личные данные скрываются в логах (редакция)."] }],
          en: [{ list: ["The local API is protected by Host, Origin and session-key checks; remote access is not intended.", "Every action is classified by risk; risky ones require confirmation.", "Forbidden paths (system folders etc.) are blocked.", "Personal data is redacted from logs."] }],
        },
      },
      {
        id: "cloud",
        heading: { uz: "Bulutli modellar", ru: "Облачные модели", en: "Cloud models" },
        blocks: {
          uz: ["Bulutli provayder (Gemini, Claude) tanlansa, buyruq matni va kerak bo‘lsa ekran surati o‘sha provayderga yuboriladi. To‘liq lokal ishlash uchun oflayn rejimdan foydalaning."],
          ru: ["При облачном провайдере (Gemini, Claude) текст команды и при необходимости снимок экрана отправляются этому провайдеру. Для полностью локальной работы используйте офлайн-режим."],
          en: ["With a cloud provider (Gemini, Claude), the command text and, when needed, a screenshot are sent to that provider. For fully local operation use offline mode."],
        },
      },
    ],
    related: ["ai-providers", "offline-mode", "computer-control"],
  },
  {
    slug: "system-requirements",
    group: "help",
    title: { uz: "Tizim talablari", ru: "Системные требования", en: "System requirements" },
    summary: { uz: "Qisqacha talablar va batafsil sahifa.", ru: "Кратко о требованиях и подробная страница.", en: "Requirements in brief and the full page." },
    sections: [
      {
        id: "brief",
        heading: { uz: "Qisqacha", ru: "Кратко", en: "In brief" },
        blocks: {
          uz: [{ list: ["RAM: 16 GB (lokal AI)", "Bo‘sh joy: ~10 GB", "macOS: Apple Silicon tavsiya etiladi", "Windows: 10 yoki 11, NVIDIA GPU tavsiya etiladi"] }, "Batafsil va moslik tekshiruvchisi: “Tizim talablari” sahifasida."],
          ru: [{ list: ["ОЗУ: 16 ГБ (локальный AI)", "Место: ~10 ГБ", "macOS: рекомендуется Apple Silicon", "Windows: 10 или 11, рекомендуется NVIDIA GPU"] }, "Подробности и проверка совместимости — на странице «Системные требования»."],
          en: [{ list: ["RAM: 16 GB (local AI)", "Disk: ~10 GB", "macOS: Apple Silicon recommended", "Windows: 10 or 11, NVIDIA GPU recommended"] }, "Details and the compatibility checker are on the System requirements page."],
        },
      },
    ],
    related: ["local-models", "installation"],
  },
  {
    slug: "faq",
    group: "help",
    title: { uz: "Ko‘p beriladigan savollar", ru: "Частые вопросы", en: "Frequently asked questions" },
    summary: { uz: "Qisqa javoblar.", ru: "Короткие ответы.", en: "Short answers." },
    sections: [
      {
        id: "faq",
        heading: { uz: "Savollar", ru: "Вопросы", en: "Questions" },
        blocks: {
          uz: ["**Telefonda ishlaydimi?** Yo‘q, faqat macOS va Windows rejalashtirilgan.", "**Xadicha o‘zi biror narsa qiladimi?** Yo‘q, faqat aytilgan amalni bajaradi.", "**Kodni qayerdan ko‘raman?** Desktop repozitoriyasi GitHub’da ochiq."],
          ru: ["**Работает на телефоне?** Нет, запланированы только macOS и Windows.", "**XADICHA что-то делает сама?** Нет, только то, что вы сказали.", "**Где посмотреть код?** Desktop-репозиторий открыт на GitHub."],
          en: ["**Does it work on phones?** No, only macOS and Windows are planned.", "**Does XADICHA act on its own?** No, it only does what you said.", "**Where's the code?** The desktop repository is public on GitHub."],
        },
      },
    ],
    related: ["getting-started", "troubleshooting"],
  },
];

export function getDoc(slug: string): DocArticle | undefined {
  return docs.find((d) => d.slug === slug);
}

export function blockText(block: Block): string {
  if (typeof block === "string") return block;
  if ("code" in block) return block.code;
  if ("list" in block) return block.list.join(" ");
  return block.note;
}

/** Oddiy, deterministik qidiruv: sarlavha > xulosa > matn. */
export function searchDocs(query: string, locale: Locale, list: DocArticle[] = docs) {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return [];
  return list
    .map((d) => {
      const title = d.title[locale].toLowerCase();
      const summary = d.summary[locale].toLowerCase();
      const headings = d.sections.map((s) => s.heading[locale]).join(" ").toLowerCase();
      const body = d.sections.map((s) => s.blocks[locale].map(blockText).join(" ")).join(" ").toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (title.includes(t)) score += 5;
        if (summary.includes(t)) score += 3;
        if (headings.includes(t)) score += 2;
        score += Math.min(body.split(t).length - 1, 5);
      }
      return { slug: d.slug, title: d.title[locale], summary: d.summary[locale], score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}
