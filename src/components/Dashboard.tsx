import React from 'react';
import {staticFile} from 'remotion';
import {C, FONT, ease, easeInOut, lerp, prog, smooth} from '../style';

/**
 * The live "Product Manager" morning dashboard, drawn in code in the film's dark glass style.
 * Everything is monochrome except one ember accent: the problem. `f` is the scene-local frame.
 * Stage size 1620 x 770.
 */
export const DASH_W = 1620;
export const DASH_H = 770;

const W0 = '#F2F6FF';
const SUB = '#8A94A6';
const LINE = 'rgba(255,255,255,0.12)';
const STEEL = '#7F9CC4';
const EMBER = C.ember;

const appear = (f: number, from: number, dur = 26) => {
  const p = prog(f, from, from + dur);
  return {opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: p < 1 ? `blur(${(1 - p) * 9}px)` : undefined} as React.CSSProperties;
};

const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ---- chart data: 12 weeks. The last week of our product falls off the control.
const CTRL = [100, 102, 101, 104, 106, 105, 108, 110, 111, 113, 114, 116];
const OURS = [98, 101, 103, 102, 105, 107, 106, 109, 112, 114, 113, 93];
const X0 = 70;
const X1 = 960;
const Y0 = 22;
const Y1 = 300;
const VMIN = 86;
const VMAX = 124;
const px = (i: number) => X0 + ((X1 - X0) * i) / (CTRL.length - 1);
const py = (v: number) => Y1 - ((v - VMIN) / (VMAX - VMIN)) * (Y1 - Y0);

/** Catmull-Rom -> cubic bezier path through points */
const smoothPath = (pts: [number, number][]) => {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
};

const Card: React.FC<{style: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => (
  <div
    style={{
      position: 'absolute',
      borderRadius: 22,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.055), rgba(255,255,255,0.018))',
      border: '1.5px solid rgba(255,255,255,0.13)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
      ...style,
    }}
  >
    {children}
  </div>
);

const Spark: React.FC<{vals: number[]; w: number; h: number; draw: number; color?: string; sw?: number}> = ({vals, w, h, draw, color = '#DDE8FA', sw = 2.5}) => {
  const mn = Math.min(...vals);
  const mx = Math.max(...vals);
  const pts = vals.map((v, i) => [(w * i) / (vals.length - 1), h - 4 - ((v - mn) / (mx - mn || 1)) * (h - 8)] as [number, number]);
  const id = `sp${Math.round(w)}${Math.round(vals[0] * 7)}${Math.round(vals[vals.length - 1] * 3)}`;
  return (
    <svg width={w} height={h} style={{overflow: 'visible', display: 'block'}}>
      <defs>
        <clipPath id={id}>
          <rect x={-4} y={-6} width={(w + 8) * draw} height={h + 12} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={3.6} fill={color} opacity={draw > 0.97 ? 1 : 0} />
    </svg>
  );
};

const KPI: React.FC<{f: number; i: number; label: string; value: number; dec?: number; suffix?: string; delta: string; spark: number[]}> = ({f, i, label, value, dec = 0, suffix = '', delta, spark}) => {
  const from = 118 + i * 9;
  const cnt = prog(f, from + 6, from + 56, (t) => 1 - Math.pow(1 - t, 3));
  const v = value * cnt;
  const shown = dec ? v.toFixed(dec).replace('.', ',') : fmt(v);
  return (
    <Card style={{left: 36 + i * 392, top: 128, width: 372, height: 132, ...appear(f, from)}}>
      <div style={{position: 'absolute', left: 26, top: 20, fontFamily: FONT, fontSize: 21, fontWeight: 500, color: SUB, letterSpacing: '0.01em'}}>{label}</div>
      <div style={{position: 'absolute', left: 26, top: 40, fontFamily: FONT, fontSize: 52, fontWeight: 600, color: W0, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums'}}>
        {shown}
        <span style={{fontSize: 30, fontWeight: 500, color: '#B8C4DA', marginLeft: 8, letterSpacing: 0}}>{suffix}</span>
      </div>
      <div style={{position: 'absolute', left: 28, top: 104, fontFamily: FONT, fontSize: 18, color: '#A9B5CB', opacity: smooth(0.7, 1, cnt)}}>{delta}</div>
      <div style={{position: 'absolute', right: 24, top: 26}}>
        <Spark vals={spark} w={104} h={40} draw={prog(f, from + 20, from + 70, easeInOut)} sw={2.2} color="#9FB2D0" />
      </div>
    </Card>
  );
};

const STORES: [string, number][] = [
  ['Москва', 412],
  ['Санкт-Петербург', 286],
  ['Казань', 174],
  ['Екатеринбург', 151],
  ['Новосибирск', 129],
];

export const Dashboard: React.FC<{f: number}> = ({f}) => {
  // chart reveal: weeks 0..10 white, last segment ember
  const draw = prog(f, 134, 246, easeInOut);
  const revealX = X0 + (px(10) - X0) * draw + (draw >= 1 ? 0 : 0);
  const emberDraw = prog(f, 250, 274, ease);
  const dip = prog(f, 268, 292);
  const pulse = f > 272 ? 0.5 + 0.5 * Math.sin((f - 272) / 30 * Math.PI * 2 * 1.2) : 0;
  const ring = f > 272 ? ((f - 272) % 40) / 40 : 0;
  const callout = prog(f, 286, 312);
  const task = prog(f, 322, 352);

  const ours = OURS.map((v, i) => [px(i), py(v)] as [number, number]);
  const ctrl = CTRL.map((v, i) => [px(i), py(v)] as [number, number]);
  const whiteD = smoothPath(ours.slice(0, 11));
  const ctrlD = smoothPath(ctrl);
  const areaD = `${whiteD} L${px(10)},${Y1} L${X0},${Y1} Z`;
  const dipPt = ours[11];
  const lastWhite = ours[10];
  // the ember segment reveals from week 10 to 11
  const eX = lastWhite[0] + (dipPt[0] - lastWhite[0]) * emberDraw;
  const eY = lastWhite[1] + (dipPt[1] - lastWhite[1]) * emberDraw;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: DASH_W, height: DASH_H, fontFamily: FONT, color: W0}}>
      {/* glass body */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 34,
          background: 'linear-gradient(180deg, rgba(30,36,50,0.80), rgba(9,11,17,0.90))',
          border: '2px solid rgba(255,255,255,0.20)',
          boxShadow: '0 0 120px rgba(120,160,225,0.22), 0 40px 120px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.22), inset 0 0 90px rgba(120,160,220,0.05)',
        }}
      />
      {/* header */}
      <div style={{position: 'absolute', left: 40, top: 26, ...appear(f, 104)}}>
        <div style={{fontSize: 54, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1}}>Утро · 08:00</div>
        <div style={{marginTop: 10, fontSize: 22, color: SUB}}>Интернет-магазин · неделя 5–11 октября</div>
      </div>
      <div style={{position: 'absolute', right: 40, top: 38, display: 'flex', alignItems: 'center', gap: 14, ...appear(f, 112)}}>
        {['metrika', 'wordstat', 'gtrends', 'prices'].map((id) => (
          <img key={id} src={staticFile(`icons/${id}.png`)} width={42} height={42} style={{borderRadius: 11, display: 'block'}} />
        ))}
        <div style={{fontSize: 20, color: SUB, marginLeft: 8, display: 'flex', alignItems: 'center', gap: 10}}>
          <span style={{width: 10, height: 10, borderRadius: 5, background: '#DDE8FA', boxShadow: `0 0 ${10 + 8 * Math.sin(f / 12)}px #BFD6FF`, display: 'inline-block'}} />
          Данные обновлены в 07:58
        </div>
      </div>

      <KPI f={f} i={0} label="Заказы за неделю" value={1284} delta="−18% к прошлой неделе" spark={[100, 104, 103, 108, 111, 112, 92]} />
      <KPI f={f} i={1} label="Выручка" value={5.3} dec={1} suffix="млн ₽" delta="−11% к прошлой неделе" spark={[100, 103, 102, 106, 108, 107, 96]} />
      <KPI f={f} i={2} label="Конверсия" value={2.4} dec={1} suffix="%" delta="−0,5 п.п." spark={[2.9, 2.8, 2.9, 3.0, 2.9, 2.8, 2.4]} />
      <KPI f={f} i={3} label="Средний чек" value={4120} suffix="₽" delta="+3% к прошлой неделе" spark={[100, 99, 101, 100, 102, 103, 103]} />

      {/* main chart */}
      <Card style={{left: 36, top: 280, width: 1010, height: 456, ...appear(f, 126)}}>
        <div style={{position: 'absolute', left: 28, top: 22, fontSize: 25, fontWeight: 600, letterSpacing: '-0.01em'}}>Продажи Kaspersky Small Office Security</div>
        <div style={{position: 'absolute', left: 28, top: 58, display: 'flex', gap: 28, fontSize: 19, color: SUB}}>
          <span style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <span style={{width: 26, height: 3, background: '#fff', display: 'inline-block', borderRadius: 2}} /> Заказы, индекс
          </span>
          <span style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <span style={{width: 26, height: 0, borderTop: `3px dashed ${STEEL}`, display: 'inline-block'}} /> Контроль · Astra Linux
          </span>
        </div>
        <div style={{position: 'absolute', right: 30, top: 18, textAlign: 'right', opacity: dip, transform: `scale(${0.92 + 0.08 * dip})`, transformOrigin: 'right top'}}>
          <div style={{fontSize: 56, fontWeight: 700, color: EMBER, letterSpacing: '-0.03em', lineHeight: 1, textShadow: `0 0 ${24 + 18 * pulse}px rgba(255,106,43,0.55)`}}>−18%</div>
          <div style={{fontSize: 19, color: '#FFB48A', marginTop: 4}}>за неделю</div>
        </div>
        <svg width={1010} height={456} viewBox="0 0 1010 456" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id="reveal">
              <rect x={0} y={0} width={revealX + 6} height={456} />
            </clipPath>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.16" />
              <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <filter id="soft" x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          <g transform="translate(0 112)">
            {[90, 100, 110, 120].map((v) => (
              <g key={v}>
                <line x1={X0 - 8} x2={X1 + 20} y1={py(v)} y2={py(v)} stroke={LINE} strokeWidth={1} />
                <text x={X0 - 18} y={py(v) + 6} textAnchor="end" fill={SUB} fontSize={19} fontFamily={FONT}>
                  {v}
                </text>
              </g>
            ))}
            {['20 июл', '3 авг', '17 авг', '31 авг', '14 сен', '5 окт'].map((t, i) => (
              <text key={t} x={px(i * 2 + (i === 5 ? 0 : 0))} y={Y1 + 34} textAnchor="middle" fill={SUB} fontSize={19} fontFamily={FONT}>
                {t}
              </text>
            ))}
            <g clipPath="url(#reveal)">
              <path d={ctrlD} fill="none" stroke={STEEL} strokeWidth={3} strokeDasharray="9 9" strokeLinecap="round" opacity={0.95} />
              <path d={areaD} fill="url(#area)" />
              <path d={whiteD} fill="none" stroke="#fff" strokeWidth={9} opacity={0.22} filter="url(#soft)" />
              <path d={whiteD} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
            {/* the problem: one ember segment */}
            {emberDraw > 0.001 ? (
              <>
                <line x1={lastWhite[0]} y1={lastWhite[1]} x2={eX} y2={eY} stroke={EMBER} strokeWidth={11} opacity={0.35} filter="url(#soft)" />
                <line x1={lastWhite[0]} y1={lastWhite[1]} x2={eX} y2={eY} stroke={EMBER} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : null}
            {dip > 0.001 ? (
              <>
                <circle cx={dipPt[0]} cy={dipPt[1]} r={14 + ring * 46} fill="none" stroke={EMBER} strokeWidth={3} opacity={(1 - ring) * 0.8 * dip} />
                <circle cx={dipPt[0]} cy={dipPt[1]} r={22 + 6 * pulse} fill={EMBER} opacity={0.22 * dip} />
                <circle cx={dipPt[0]} cy={dipPt[1]} r={9} fill={EMBER} opacity={dip} />
                <circle cx={dipPt[0]} cy={dipPt[1]} r={3.6} fill="#FFE0CE" opacity={dip} />
              </>
            ) : null}
            {/* callout */}
            {callout > 0.001 ? (
              <g opacity={callout}>
                <path d={`M${dipPt[0] - 108},${dipPt[1] - 30} L${dipPt[0] - 22},${dipPt[1] - 6}`} fill="none" stroke={EMBER} strokeWidth={2.5} strokeDasharray="4 5" />
                <rect x={dipPt[0] - 500} y={dipPt[1] - 62} width={392} height={64} rx={16} fill="rgba(255,106,43,0.12)" stroke={EMBER} strokeWidth={2} />
                <text x={dipPt[0] - 304} y={dipPt[1] - 22} textAnchor="middle" fill="#FFD9C4" fontSize={26} fontWeight={600} fontFamily={FONT}>
                  Цена у конкурента ниже на 12%
                </text>
              </g>
            ) : null}
          </g>
        </svg>
      </Card>

      {/* stores */}
      <Card style={{left: 1066, top: 280, width: 518, height: 226, ...appear(f, 150)}}>
        <div style={{position: 'absolute', left: 26, top: 18, fontSize: 22, fontWeight: 600}}>Заказы по магазинам</div>
        {STORES.map(([name, v], i) => {
          const g = prog(f, 176 + i * 8, 176 + i * 8 + 38);
          return (
            <div key={name} style={{position: 'absolute', left: 26, top: 56 + i * 32, width: 470, height: 26}}>
              <div style={{position: 'absolute', left: 0, top: 1, fontSize: 18, color: '#C6D0E2', width: 170, whiteSpace: 'nowrap'}}>{name}</div>
              <div style={{position: 'absolute', left: 172, top: 5, height: 16, width: (v / 412) * 232 * g, borderRadius: 8, background: i === 0 ? 'linear-gradient(90deg,#8FA6C8,#E8F0FF)' : 'linear-gradient(90deg,#5E7394,#B8C8E0)'}} />
              <div style={{position: 'absolute', right: 0, top: 1, fontSize: 18, color: W0, fontVariantNumeric: 'tabular-nums', opacity: g}}>{fmt(v * g)}</div>
            </div>
          );
        })}
      </Card>

      {/* sparklines */}
      <Card style={{left: 1066, top: 522, width: 518, height: 104, ...appear(f, 170)}}>
        {[
          ['Визиты', '48,2 тыс.', [30, 33, 32, 36, 35, 38, 37, 39, 36]],
          ['Поиск', '+6%', [20, 22, 21, 25, 24, 27, 29, 28, 31]],
          ['Интерес', '71', [60, 58, 63, 61, 66, 64, 70, 69, 71]],
        ].map(([n, v, vals], i) => (
          <div key={n as string} style={{position: 'absolute', left: 22 + i * 164, top: 14, width: 150}}>
            <div style={{fontSize: 17, color: SUB}}>{n as string}</div>
            <div style={{fontSize: 27, fontWeight: 600, marginTop: 1, letterSpacing: '-0.02em'}}>{v as string}</div>
            <div style={{marginTop: 4}}>
              <Spark vals={vals as number[]} w={128} h={26} draw={prog(f, 196 + i * 10, 250 + i * 10, easeInOut)} color="#C9D6EC" sw={2.2} />
            </div>
          </div>
        ))}
      </Card>

      {/* the task is created */}
      <Card
        style={{
          left: 1066,
          top: 642,
          width: 518,
          height: 94,
          opacity: task,
          transform: `translateX(${(1 - ease(task)) * 60}px)`,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))',
          border: '1.5px solid rgba(255,255,255,0.28)',
          boxShadow: `0 0 ${40 * task}px rgba(160,190,235,0.25), inset 0 1px 0 rgba(255,255,255,0.14)`,
        }}
      >
        <img src={staticFile('icons/redmine.png')} width={54} height={54} style={{position: 'absolute', left: 22, top: 20, borderRadius: 14}} />
        <div style={{position: 'absolute', left: 94, top: 16, fontSize: 24, fontWeight: 600, letterSpacing: '-0.01em'}}>Задача в Redmine создана</div>
        <div style={{position: 'absolute', left: 94, top: 52, fontSize: 18, color: SUB, whiteSpace: 'nowrap'}}>#4521 · Проверить цену конкурента</div>
        <svg style={{position: 'absolute', right: 22, top: 28}} width={38} height={38} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={12} cy={12} r={10} stroke="rgba(255,255,255,0.35)" />
          <path d="m7.5 12.5 3 3 6-7" strokeDasharray={20} strokeDashoffset={20 * (1 - prog(f, 340, 360))} />
        </svg>
      </Card>
    </div>
  );
};
void lerp;
