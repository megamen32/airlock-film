# AIRLOCK — v6 production spec (по сценарию Олега)

Source story: `docs/SCRIPT-oleg-2026-11-29.md` (Oleg Karpov, 29.11). This file turns it into frames. It REPLACES the v2–v4 story. Keep the film's visual language from v1–v4: pure black, cool white light with bloom, one ember accent `#FF6A2B` only for "the problem"/"the moment of action", glass panes, Inter Tight with Cyrillic, film grain + vignette, the Airlock light ring (`reference-ring.png`), headline motion from `src/style.ts`. All on-screen text in Russian.

**Length: 150 s = 4500 frames @30fps** (the narration is ~150 s; the owner records the voice himself). On screen we show only short captions (≤ 7 words, one at a time) — the narration itself goes to `vo.ru.txt` with exact timecodes so the owner can record to picture.

## Characters (stylised, no photos of real people)

Three people drawn as elegant minimal figures in the film style: a soft glowing silhouette bust (head circle + shoulders, white 70 % opacity, rim light), with a name tag below in a glass pill.
- **Никита** — at a laptop (glass laptop outline with a live screen). Tag: `Никита · осмотр автомобилей`, small badge `Подписка на ИИ`.
- **Даша** — holding a phone (glass phone outline). Tag: `Даша · приёмка автомобилей`, badge `Без ИИ · работает с телефона`.
- **Олег** — at a laptop. Tag: `Олег · новый сотрудник`, badge `Подписка на ИИ`.
Positions in the "office" shot: Даша left, Никита centre, Олег right, on an invisible floor with soft reflections.

## The app: «Осмотр авто» (Nikita's AI app) — build it as a real-looking UI

A dark glass desktop window (macOS-like chrome, title `Осмотр авто · ИИ-приложение`). Left: drop-zone. Right: car body diagram (top view outline of a sedan, drawn in SVG, white 1.5 px lines) + inspection form. Animation when a photo is dropped:
1. A car photo (stylised but realistic-looking: draw a side view car illustration in SVG with gradients, silver body, on grey ground; or use a royalty-free photo if available offline — no brand logos) drops into the zone.
2. A scan line sweeps the photo; 3 damage boxes appear on the photo (ember outline): `Царапина`, `Вмятина`, `Скол`.
3. On the body diagram the same 3 spots pulse ember with leader lines: `Переднее левое крыло — царапина`, `Задняя правая дверь — вмятина`, `Лобовое стекло — скол`.
4. Form fields fill one by one (typewriter per field, 2 frames/char): `Госномер А 123 ВС 77`, `VIN XW8ZZZ61ZKG000000`, `Пробег 48 210 км`, `Повреждений 3`, `Итог: требуется ремонт`, and a green-white `Отчёт готов` chip.
Reuse this component (`src/components/InspectionApp.tsx`) at desktop size (scene 1) and as a mobile card inside the phone chat (scene 4).

## Scene table (frames)

| # | id | frames | seconds |
|---|----|--------|---------|
| 1 | nikita | 0–1140 | 0–38 |
| 2 | oleg | 1140–1500 | 38–50 |
| 3 | problem | 1500–2010 | 50–67 |
| 4 | airlock | 2010–3240 | 67–108 |
| 5 | scale | 3240–4020 | 108–134 |
| 6 | finale | 4020–4500 | 134–150 |

### 1 · Никита (0–38 s)
- 0–90: black → Никита fades in at centre with laptop; tag + badge appear. Caption f30: **Это Никита.**
- 90–300: "каждую неделю": above the laptop a small week strip `Пн Вт Ср Чт Пт` ticks; each tick a small app tile pops out of the laptop screen (3 tiles). Caption f120: **Каждую неделю — немного автоматизации.**
- 300–750: camera pushes into the laptop screen → full-frame `Осмотр авто` window. Photo drop at f330, scan f360–420, damages f420–520, form fill f520–700. Caption f700: **Фото → готовый отчёт.**
- 750–840: pull back to Никита; a small productivity meter beside him rises; app tiles count `4 ИИ-приложения`.
- 840–1140: Даша fades in on the left with phone; tag + badge. Caption f870: **А это Даша.** At f960 a photo thumbnail flies from her phone to Nikita's laptop (glowing arc), at f1050 a filled form card flies back. Caption f1000: **Даша просит Никиту.**

### 2 · Олег (38–50 s)
- Олег fades in on the right with laptop. Caption f1170: **А это Олег.** sub: *Компания купила ему подписку.*
- f1260–1440: on Олег's laptop the same «Осмотр авто» app is being built from scratch: progress bar with code lines streaming, window appears, identical to Nikita's. Caption f1300: **Он автоматизирует то же самое.**

### 3 · Проблема (50–67 s)
- All three on screen. f1500: the two identical app windows on Никита's and Олег's laptops get ember outlines; a thin ember `=` sign pulses between them. Caption: **Одна автоматизация. Оплачена дважды.**
- f1680: Даша's side dims; caption: **А пользуются — единицы.**
- f1800–1950: everything dims to near-black; centred question in two lines (headline size 64 px): **Как дать ИИ-приложение одного сотрудника всей компании —** / **безопасно, внутри вашей инфраструктуры?**
- f1950–2010: pause on black (silence in score).

### 4 · Airlock (67–108 s)
- f2010–2160: the Airlock ring forms from light (reuse ring + bloom swell + organ chord), wordmark **AIRLOCK**, caption: **Знакомьтесь — Airlock.**
- f2160–2400: the ring widens and becomes a **corporate perimeter**: a large luminous rounded boundary (hex-mesh membrane) around the office. Nikita's app window lifts off his laptop, shrinks into a glass cube (an **isolated container**, wireframe edges + inner glow) and settles inside the perimeter. Caption: **Приложение Никиты — в изолированном контейнере.** sub: *Внутри инфраструктуры компании.*
- f2400–2520: a single glowing **chat orb** appears at the perimeter's centre labelled `Единый ИИ-чат`, thin lines to the container. Caption: **Доступно всем. С любого устройства.**
- f2520–2880: close-up of Даша's phone (large glass phone, portrait, centred). Inside: Airlock chat UI in the real Airlock dark style (see `public/ui/chat.png` for look: dark background, rounded input with paperclip and send button, greeting). She attaches a car photo (thumbnail appears), types (2 frames/char) **«Что не так с автомобилем? Подготовь отчёт»**, sends. A status chip appears: `Используется приложение Никиты` (with the app's icon, subtle ember pulse), then the mobile «Осмотр авто» card slides in: photo with 3 ember damage boxes, mini body diagram, `Повреждений 3 · Требуется ремонт`. Caption after: **Даша решает задачу сама.**
- f2880–3060: back to the wide office: Олег's laptop shows a key/check `Доступ к приложению Никиты`, his duplicate app dissolves, and he starts a NEW different app (window titled `Новое приложение`). Caption: **Олег берётся за новые задачи.**
- f3060–3240: the perimeter brightens; three small glass badges orbit it: `Контроль доступа`, `Изоляция приложений`, `Защита данных` (icons: key, cube, shield). Caption: **Централизованный контроль и безопасность.**

### 5 · Масштабирование (108–134 s)
- Camera pulls up and back: the perimeter now holds a whole company. Department clusters appear one by one around the chat orb: `Продажи`, `Маркетинг`, `Финансы`, `Логистика` (+ the existing `Осмотр авто` trio). Each cluster has 3–6 person figures (small version of the characters); from each person a new container cube rises into the perimeter. Reuse/extend `CompanyNet.tsx`.
- A counter at top right: `ИИ-приложений в компании: 1 → 64` ticking; the chat orb grows brighter with each new container and thin lines connect it to all containers.
- Captions (one at a time): f3300 **Сотрудники лучше всех знают свою работу.** f3540 **Каждое приложение — для всех коллег.** f3780 **ИИ компании умеет всё больше.**

### 6 · Финал (134–150 s)
- f4020–4200: everything fades/collapses into the ring; only the ring and **AIRLOCK** remain.
- f4140 caption: **Позвольте компании автоматизировать себя изнутри.**
- f4260 slogan (two lines, 52 px, centred under the wordmark): **Каждый сотрудник, автоматизируя свою работу,** / **автоматизирует работу всей организации.**
- f4470–4500 fade to black.

## Sound (`scripts/score.py` → `public/audio/score.wav`, now 150.0 s)
Keep the instruments (organ, pings, boom, clicks) and loudness (≈ -16 LUFS, TP < -1 dBFS). Re-time cues to this table: soft warm pad under scenes 1–2 with gentle pings on each app tile and on photo drop/scan/form fill; keyboard clicks for Олег's coding; a dissonant low swell under scene 3, silence 1950–2010; big organ chord + sub boom on the ring at f2100; chat-typing clicks + send whoosh + bright ping on `Используется приложение Никиты`; rising pulse and accelerating pings in scene 5; final organ chord at f4140, tail to silence by 150 s. Leave space in the mix for a voice-over (keep mids calm under 300 Hz–3 kHz).

## Narration file
`vo.ru.txt`: Oleg's narrator lines, split into lines with start timecodes matched to the scenes above (mm:ss.s), so the owner can record to picture.

## Remove
Old scenes no longer used (01-Pain … 08-Finale story parts not reused) may be deleted, but reuse components: ring, bloom/Post, Headline, GlassPane, CompanyNet, Wordmark, grain overlay.
