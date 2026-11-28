# Airlock — фильм о продукте (v2)

100 секунд, 16:9, 30 fps. Remotion + Three.js (React Three Fiber). Весь текст на экране — по-русски
(латиницей только имя AIRLOCK). Сюжет: боль → фраза → разбор работы → сборка → «Готово».
Сценарий и тайминги — в [`SCREENPLAY.md`](./SCREENPLAY.md), реализация следует ему кадр в кадр.

- Композиции: `AirlockFilm` (1920×1080) и `AirlockFilm4K` (3840×2160, тот же фильм).
- 3000 кадров; всё — чистая функция `useCurrentFrame()`, случайность — seeded RNG, рендер детерминирован.
- Интерфейс в кадре — реальные скриншоты стенда из `public/ui/`.
- Шрифт Inter Tight (латиница + кириллица) лежит в `public/fonts/`.
- Необязательный закадровый текст: `vo.ru.txt`.

## Сцены

| # | Сцена | Кадры |
|---|-------|-------|
| 1 | Боль: хаос рабочих вещей | 0–420 |
| 2 | Кольцо и AIRLOCK | 420–660 |
| 3 | Фраза в поле чата | 660–960 |
| 4 | Разбор на 8 возможностей | 960–1440 |
| 5 | Сборка: готовое + дописанное | 1440–1920 |
| 6 | «Готово.» и рабочее пространство | 1920–2340 |
| 7 | Ещё две работы | 2340–2700 |
| 8 | Финал | 2700–3000 |

## Предпросмотр

```bash
npm install
npx remotion studio                                   # выбрать AirlockFilm
npx remotion still AirlockFilm out/frame.png --frame=1100
node scripts/stills.mjs 40 330 1100 2000              # несколько кадров в out/stills/ за один проход
```

## Рендер

```bash
# 1080p (около 15–25 минут на 4 ядрах с программным GL, на Mac с GPU заметно быстрее)
npx remotion render AirlockFilm out/airlock-film-ru-1080p.mp4 --codec h264 --crf 23 --concurrency 4

# 4K
npx remotion render AirlockFilm4K out/airlock-film-ru-4k.mp4 --codec h264 --crf 16
```

4K лучше рендерить на Mac: там WebGL идёт через GPU, на Linux без GPU — программный GL в несколько раз медленнее.

## Заметки по окружению

- `remotion.config.ts` использует `angle` (программный GL) и локальный Chromium из `/opt/pw-browsers/...`,
  если встроенный браузер Remotion недоступен. Свой браузер: `REMOTION_BROWSER=/path/to/chrome`.
- Bloom сделан библиотекой `postprocessing` (`src/components/Post.tsx`) и запускается вручную:
  `@react-three/postprocessing` в headless Chromium под Remotion рисует чёрный кадр.

## Структура

```
src/style.ts            токены: цвета, easing cubic-bezier(0.16,1,0.3,1), движение текста, таблица сцен
src/Film.tsx            Sequence-ы, вспышки между сценами, зерно и виньетка
src/scenes/01..08-*.tsx по файлу на сцену сценария
src/components/         Headline, PhraseField (поле чата), Tree (узлы и связи), GlassPane (скриншоты в 3D),
                        RingPlane (шейдер кольца), ParticleField, Post (bloom) ...
```
