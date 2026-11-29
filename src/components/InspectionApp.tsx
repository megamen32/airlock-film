import React from 'react';
import {C, prog, smooth} from '../style';

export const CarPhoto: React.FC<{frame?: number}> = ({frame = -100}) => (
  <svg
    viewBox="0 0 660 390"
    width="100%"
    style={{display: 'block', borderRadius: 16}}
    aria-label="Серебристый седан"
  >
    <defs>
      <linearGradient id="studio" x2=".23" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#222c37" />
        <stop offset=".58" stopColor="#617080" />
        <stop offset=".61" stopColor="#47525e" />
        <stop offset="1" stopColor="#252c35" />
      </linearGradient>
      <linearGradient id="silver" x2=".1" y2="1">
        <stop stopColor="#657487" />
        <stop offset=".25" stopColor="#eff6fd" />
        <stop offset=".43" stopColor="#97a8ba" />
        <stop offset=".55" stopColor="#dbe4ed" />
        <stop offset=".74" stopColor="#728191" />
        <stop offset="1" stopColor="#354353" />
      </linearGradient>
      <linearGradient id="window" x2=".7" y2="1">
        <stop stopColor="#95a6ba" />
        <stop offset=".43" stopColor="#435162" />
        <stop offset="1" stopColor="#17212c" />
      </linearGradient>
    </defs>
    <rect width="660" height="390" fill="url(#studio)" />
    <path d="M0 296 L660 248 M0 346 L660 280" stroke="#a9b6c2" opacity=".13" />
    <ellipse cx="328" cy="275" rx="289" ry="15" fill="#151b23" opacity=".8" />
    <path
      d="M49 220 Q60 201 99 194 L169 184 Q218 137 267 127 Q334 117 387 128 Q423 136 483 177 L560 183 Q590 187 604 209 L614 233 Q609 250 591 253 L556 255 Q549 205 511 206 Q475 208 468 255 L193 259 Q187 209 148 210 Q113 212 107 256 L63 250 Q45 247 49 220Z"
      fill="url(#silver)"
      stroke="#dbe3ed"
      strokeWidth="2"
    />
    <path
      d="M185 183 Q227 141 271 135 Q342 125 385 137 Q420 148 458 177Z"
      fill="url(#window)"
      stroke="#b9c9d6"
      strokeWidth="3"
    />
    <path d="M303 132l-9 48 M385 136l20 43" stroke="#273341" strokeWidth="8" />
    <path
      d="M182 194 Q356 183 551 188 M193 247 Q344 247 467 240"
      fill="none"
      stroke="#f2f5fa"
      opacity=".7"
      strokeWidth="2"
    />
    <path
      d="M305 183 Q296 203 302 241 M404 182 Q429 200 414 239 M194 186 Q177 201 194 231"
      fill="none"
      stroke="#586572"
    />
    {[148, 511].map((x) => (
      <g key={x}>
        <circle cx={x} cy="244" r="34" fill="#151b21" />
        <circle cx={x} cy="244" r="24" fill="#798592" stroke="#cbd4dc" strokeWidth="2" />
        {Array.from({length: 10}, (_, i) => (
          <path
            key={i}
            transform={`rotate(${36 * i} ${x} 244)`}
            d={`M${x - 2} 240 l-4 -16 7 1 4 15Z`}
            fill="#283441"
          />
        ))}
        <circle cx={x} cy="244" r="7" fill="#dce4ed" />
      </g>
    ))}
    <path d="M54 216l47-12-10 10-39 10z M568 193l26 9 4 8-30-8z" fill="#e9f5ff" />
    <path d="M314 194h14 M420 191h13" stroke="#4c5968" strokeWidth="4" />
    {frame >= 30 && frame < 90 && (
      <rect x={prog(frame, 30, 90, (t) => t) * 660} width="4" height="390" fill="#f4f9ff" />
    )}
    {[
      [110, 193, 'Царапина'],
      [382, 184, 'Вмятина'],
      [222, 138, 'Скол'],
    ].map(([x, y, label], i) => (
      <g key={label} opacity={smooth(90 + i * 32, 102 + i * 32, frame)}>
        <rect
          x={x}
          y={y}
          width="69"
          height="42"
          rx="5"
          fill="#ff6a2b18"
          stroke={C.ember}
          strokeWidth="2"
        />
        <rect
          x={x}
          y={Number(y) - 23}
          width={String(label).length * 11 + 12}
          height="23"
          rx="4"
          fill="#261e1c"
        />
        <text x={Number(x) + 6} y={Number(y) - 6} fill="#ffad87" fontSize="17">
          {label}
        </text>
      </g>
    ))}
  </svg>
);

export function InspectionIcon() {
  return (
    <svg className="inspection-icon" viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="7" fill="#324353" stroke="#7e94a8" />
      <g stroke="#dae5ee" strokeWidth="1.4" fill="none">
        <path d="m5 17 1-4 3-1 3-4h6l3 4 2 1v5H5z M9 12h12" />
        <circle cx="9" cy="18" r="2" fill="#324353" />
        <circle cx="20" cy="18" r="2" fill="#324353" />
      </g>
    </svg>
  );
}

const damages = [
  'Переднее левое крыло — царапина',
  'Задняя правая дверь — вмятина',
  'Лобовое стекло — скол',
];
function Diagram({frame, mini}: {frame: number; mini: boolean}) {
  return (
    <svg
      viewBox={mini ? '0 0 155 165' : '0 0 530 165'}
      style={{width: '100%', height: mini ? 110 : 165}}
    >
      <g stroke="#b4c4d8" fill="#17212b" strokeWidth="1.5">
        <rect x="40" y="7" width="73" height="151" rx="25" />
        <path
          d="M48 57Q76 42 105 57L99 74H54Z M54 118H99L105 133Q76 146 48 133Z M48 67l6 13v34l-6 8z M105 67l-6 13v34l6 8z"
          fill="#344354"
        />
      </g>
      {damages.map((d, i) => {
        const x = [44, 107, 76][i],
          y = [40, 110, 61][i],
          labelY = [24, 128, 76][i];
        return (
          <g key={d} opacity={smooth(90 + i * 32, 106 + i * 32, frame)}>
            <circle cx={x} cy={y} r={8 + 2 * Math.sin(frame / 12 + i)} fill="#ff6a2b33" />
            <circle cx={x} cy={y} r="3.4" fill={C.ember} />
            {!mini && (
              <>
                <path d={`M${x},${y} L132,${labelY} H151`} fill="none" stroke="#a6684e" />
                <text x="161" y={labelY + 6} fill="#d5dfe9" fontSize="19">
                  {d}
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
const fields = [
  ['Госномер', 'А 123 ВС 77'],
  ['VIN', 'XW8ZZZ61ZKG000000'],
  ['Пробег', '48 210 км'],
  ['Повреждений', '3'],
  ['Итог:', 'требуется ремонт'],
];
export function InspectionApp({frame, mobile = false}: {frame: number; mobile?: boolean}) {
  const photo = (
    <div
      style={{
        opacity: prog(frame, -1, 14),
        transform: `translateY(${-24 * (1 - prog(frame, 0, 20))}px)`,
      }}
    >
      <CarPhoto frame={frame} />
    </div>
  );
  return (
    <section className={'inspection ' + (mobile ? 'mobile' : '')}>
      <header>
        <span className="chrome-dots">● ● ●</span>
        <InspectionIcon />
        Осмотр авто · ИИ-приложение
      </header>
      <div className="inspection-grid">
        <div>
          <div className="eyebrow">Фотография автомобиля</div>
          <div className="drop">{frame < 0 ? 'Перетащите фотографию' : photo}</div>
        </div>
        <div>
          <div className="eyebrow">Схема повреждений</div>
          <Diagram frame={frame} mini={mobile} />
          {mobile ? (
            <b>Повреждений 3 · Требуется ремонт</b>
          ) : (
            fields.map(([label, value], i) => (
              <div className="field" key={label}>
                <span>{label}</span>
                <strong>
                  {value.slice(0, Math.max(0, Math.floor((frame - 190 - [0, 30, 72, 100, 118][i]) / 2)))}
                </strong>
              </div>
            ))
          )}
        </div>
      </div>
      {!mobile && (
        <footer>
          <span>Карта осмотра</span>
          <b style={{opacity: prog(frame, 360, 370)}}>✓　Отчёт готов</b>
        </footer>
      )}
    </section>
  );
}
