# Changelog — Decision Helper

Всі значущі зміни проекту документуються тут.
Формат базується на [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Версіонування за [Semantic Versioning](https://semver.org/):
- **MAJOR** — Breaking changes
- **MINOR** — Нова функціональність (backwards-compatible)
- **PATCH** — Виправлення багів

---

## [2.1.0] — 2026-03-04

### Added
- `.env` та `.env.example` для зберігання API ключів
- `.gitignore` для захисту sensitive даних та виключення build-артефактів
- `CHANGELOG.md` для документування змін

### Changed
- `src/services/ai.js` — ключ тепер читається з `VITE_ANTHROPIC_API_KEY` (.env)
  з fallback на `localStorage` для зворотньої сумісності

### Security
- API ключ більше не потрібно вводити вручну в консолі браузера при кожному запуску

---

## [2.0.0] — 2026-02 (initial v2 build)

### Added
- Повністю переписаний UI на React + Tailwind CSS
- 4-кроковий flow: Input → Analysis → Research → Results
- Інтеграція з Claude API (включно з вбудованим web search)
- `DecisionContext` — глобальний стан з автозбереженням у localStorage
- `AnalysisStep` — вибір пріоритетних критеріїв, додавання кастомних
- `ResearchStep` — animated progress bar, покроковий статус дослідження
- `ResultsStep` — 3 таби: Порівняння / Деталі / Відгуки; Winner banner
- PWA-конфігурація (vite-plugin-pwa, service worker, manifest)
- Anxiety-friendly UX: заспокійливі повідомлення, прогрес-бар, кнопка "Пропустити"
- Animated placeholders та example queries в InputStep
- Framer Motion анімації між кроками

### Architecture
- Vite + React 18
- Tailwind CSS (custom calm-* палітра)
- framer-motion для анімацій
- PWA: offline-ready, installable

---

## Плани (Backlog)

### [2.2.0] — найближче
- [ ] Кнопка "Я обрав" з конфеті — психологічне закриття гештальту
- [ ] Research режим у InputStep (AI знаходить варіанти)
- [ ] Budget Dead-End Response (коли нічого не знайдено)

### [2.3.0]
- [ ] Зображення товарів (Google CSE або Tavily)
- [ ] Історія рішень

### [3.0.0]
- [ ] Модуль Smart Product Search (пошук по маркетплейсах)
- [ ] Geo-aware пошук (локальні платформи за регіоном)
