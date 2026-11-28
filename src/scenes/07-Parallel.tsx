import React, {useMemo} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace} from 'three';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline} from '../components/Headline';
import {ICON_IDS, iconImage, iconTexture} from '../components/icons';
import {bez, V3} from '../components/Tree';
import {mulberry32} from '../rng';
import {C, FONT, easeInOut, lerp, prog, smooth} from '../style';

/** Three jobs, at the same time. Phrases in HTML (crisp), icons in 3D (they fly out of an endless store wall). */
const CAM_Z = 14;
const PXU = 1080 / (2 * CAM_Z * Math.tan((17.5 * Math.PI) / 180)); // px per world unit at z = 0 (122.4)
const toWorld = (x: number, y: number): [number, number] => [(x - 960) / PXU, (540 - y) / PXU];

type Col = {role: string; lines: string[]; icons: [string, string][]; cx: number};
const COLS: Col[] = [
  {
    role: 'Директор магазина',
    lines: ['Хочу каждое утро знать,', 'что не так с продажами', 'и что с этим делать'],
    icons: [['metrika', 'Метрика'], ['wordstat', 'Вордстат'], ['gtrends', 'Trends'], ['excel', 'Excel'], ['powerpoint', 'PowerPoint'], ['redmine', 'Redmine']],
    cx: 330,
  },
  {
    role: 'Тендерный отдел',
    lines: ['Найди тендеры', 'под наш каталог', 'и посчитай маржу'],
    icons: [['kontur', 'Контур'], ['onec', '1С'], ['prices', 'Цены'], ['gsheets', 'Таблица'], ['sbis', 'СБИС'], ['redmine', 'Redmine']],
    cx: 960,
  },
  {
    role: 'Офис-менеджер',
    lines: ['Оформи командировку', 'команды', 'по регламенту'],
    icons: [['word', 'Регламент'], ['chrome', 'Браузер'], ['gcal', 'Календарь'], ['outlook', 'Почта'], ['tbank', 'Т-Банк'], ['dion', 'Dion']],
    cx: 1590,
  },
];

const CARD_W = 540;
const CARD_TOP = 196;
const CARD_H = 196;
const ICON_PX = 118;
const ICON_Y0 = 462;
const ICON_PITCH_X = 158;
const ICON_PITCH_Y = 186;
const slotPx = (k: number, cx: number): [number, number] => [cx + ((k % 3) - 1) * ICON_PITCH_X, ICON_Y0 + Math.floor(k / 3) * ICON_PITCH_Y];

// ---- the wall: one merged mesh per depth layer, icons sampled from a single atlas
const AT_COLS = 9;
const AT_ROWS = 8;
const AT_CELL = 224;
let _atlas: CanvasTexture | null = null;
const atlas = () => {
  if (_atlas) return _atlas;
  const c = document.createElement('canvas');
  c.width = AT_COLS * AT_CELL;
  c.height = AT_ROWS * AT_CELL;
  const g = c.getContext('2d')!;
  ICON_IDS.forEach((id, k) => {
    const img = iconImage(id);
    if (img) g.drawImage(img, (k % AT_COLS) * AT_CELL + 4, Math.floor(k / AT_COLS) * AT_CELL + 4, AT_CELL - 8, AT_CELL - 8);
  });
  _atlas = new CanvasTexture(c);
  _atlas.colorSpace = SRGBColorSpace;
  _atlas.minFilter = LinearMipmapLinearFilter;
  _atlas.magFilter = LinearFilter;
  _atlas.generateMipmaps = true;
  _atlas.anisotropy = 4;
  return _atlas;
};

type Layer = {z: number; px: number; gap: number; speed: number; alpha: number; seed: number; vy: number};
const LAYERS: Layer[] = [
  {z: -5, px: 78, gap: 2.1, speed: 0.3, alpha: 0.38, seed: 1, vy: 0.04},
  {z: -14, px: 62, gap: 2.9, speed: -0.25, alpha: 0.3, seed: 2, vy: -0.04},
  {z: -30, px: 48, gap: 3.2, speed: 0.42, alpha: 0.24, seed: 4, vy: 0.04},
];

const layerGeom = (L: Layer) => {
  const d = CAM_Z - L.z;
  const size = L.px * d * ((2 * Math.tan((17.5 * Math.PI) / 180)) / 1080);
  const sp = size * L.gap;
  const hx = d * 0.3153 * 1.778 * 1.18;
  const hy = d * 0.3153 * 1.2;
  const cols = Math.ceil((2 * hx) / sp);
  const rows = Math.ceil((2 * hy) / (sp * 0.92));
  const n = cols * rows;
  const r = mulberry32(L.seed * 991);
  const uv = new Float32Array(n * 8);
  const idx = new Uint32Array(n * 6);
  const pick: number[] = [];
  for (let q = 0; q < n; q++) {
    const k = Math.floor(r() * ICON_IDS.length);
    pick.push(k);
    const u0 = (k % AT_COLS) / AT_COLS;
    const v0 = 1 - (Math.floor(k / AT_COLS) + 1) / AT_ROWS;
    const du = 1 / AT_COLS;
    const dv = 1 / AT_ROWS;
    uv.set([u0, v0, u0 + du, v0, u0 + du, v0 + dv, u0, v0 + dv], q * 8);
    idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(n * 12), 3));
  geo.setAttribute('uv', new BufferAttribute(uv, 2));
  geo.setAttribute('color', new BufferAttribute(new Float32Array(n * 16), 4));
  geo.setIndex(new BufferAttribute(idx, 1));
  return {geo, size, sp, hx, hy, cols, rows, n};
};

const Wall: React.FC<{f: number; cv: number; fade: number}> = ({f, cv, fade}) => {
  const tex = atlas();
  const layers = useMemo(() => LAYERS.map(layerGeom), []);
  return (
    <>
      {layers.map((G, li) => {
        const L = LAYERS[li];
        const pos = G.geo.getAttribute('position') as BufferAttribute;
        const col = G.geo.getAttribute('color') as BufferAttribute;
        const span = G.cols * G.sp;
        const t = f / 30;
        for (let i = 0; i < G.cols; i++) {
          for (let j = 0; j < G.rows; j++) {
            const q = i * G.rows + j;
            let x = (((i * G.sp + t * L.speed * G.sp * 1.1) % span) + span) % span;
            x -= span / 2;
            const y = (j - (G.rows - 1) / 2) * G.sp * 0.92 + (i % 2 ? G.sp * 0.46 : 0) + Math.sin(t * 0.6 + i * 0.7 + li) * G.size * 0.05 + t * L.vy;
            const yy = ((((y + G.hy) % (2 * G.hy)) + 2 * G.hy) % (2 * G.hy)) - G.hy;
            // converge to the centre, shrinking
            const k = 1 - cv;
            const cx = x * k;
            const cy = yy * k;
            const s = (G.size / 2) * (1 - 0.8 * cv);
            const edge = Math.min(1, Math.max(0, (G.hx - Math.abs(x)) / (G.hx * 0.22))) * Math.min(1, Math.max(0, (G.hy - Math.abs(yy)) / (G.hy * 0.2)));
            const a = L.alpha * edge * fade * (1 - Math.pow(cv, 2.5));
            const b = 0.78;
            const o = q * 12;
            const p = pos.array as Float32Array;
            p[o] = cx - s; p[o + 1] = cy - s; p[o + 2] = L.z;
            p[o + 3] = cx + s; p[o + 4] = cy - s; p[o + 5] = L.z;
            p[o + 6] = cx + s; p[o + 7] = cy + s; p[o + 8] = L.z;
            p[o + 9] = cx - s; p[o + 10] = cy + s; p[o + 11] = L.z;
            const c = col.array as Float32Array;
            for (let v = 0; v < 4; v++) {
              c[q * 16 + v * 4] = b;
              c[q * 16 + v * 4 + 1] = b;
              c[q * 16 + v * 4 + 2] = b;
              c[q * 16 + v * 4 + 3] = a;
            }
          }
        }
        pos.needsUpdate = true;
        col.needsUpdate = true;
        return (
          <mesh key={li} geometry={G.geo} frustumCulled={false} renderOrder={-10 + li}>
            <meshBasicMaterial map={tex} vertexColors transparent depthWrite={false} depthTest={false} side={DoubleSide} toneMapped={false} />
          </mesh>
        );
      })}
    </>
  );
};

/** an icon that flies out of the wall and lands in its slot */
const FlyIcon: React.FC<{id: string; f: number; start: number; slot: V3; from: V3; cv: number; seed: number}> = ({id, f, start, slot, from, cv, seed}) => {
  const tex = iconTexture(id);
  if (!tex || f < start) return null;
  const p = prog(f, start, start + 34, easeInOut);
  const ctrl: V3 = [(from[0] + slot[0]) / 2 + (seed % 2 ? 1.6 : -1.6), (from[1] + slot[1]) / 2 + 1.4, 3.5];
  const b = bez(from, ctrl, slot, p);
  const land = f > start + 34 ? Math.exp(-(f - start - 34) / 9) : 0;
  const bob = p >= 1 ? Math.sin((f + seed * 17) / 26) * 0.025 : 0;
  const k = 1 - cv;
  const pos: V3 = [b[0] * k, (b[1] + bob) * k, b[2] * k];
  const sc = lerp(0.86, 1, p) * (1 - 0.85 * cv) * (1 + 0.08 * land);
  const size = (ICON_PX / PXU) * sc;
  const op = Math.min(1, (f - start) / 6) * (1 - Math.pow(cv, 3));
  return (
    <group position={pos}>
      <Glow position={[0, 0, -0.05]} size={size * 2.1} color="#9FB9E4" opacity={(0.1 + 0.5 * land) * op} />
      <mesh renderOrder={50}>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial map={tex} transparent opacity={op} depthTest={false} depthWrite={false} toneMapped={false} side={DoubleSide} />
      </mesh>
    </group>
  );
};

const cardAppear = (f: number, from: number) => {
  const p = prog(f, from, from + 28);
  return {opacity: p, transform: `translateY(${(1 - p) * 26}px)`, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined} as React.CSSProperties;
};

export const Parallel: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 2340) / 30;
  const cv = prog(f, 282, 352, (x) => x * x * (3 - 2 * x));
  const wallIn = smooth(10, 50, f);
  const flyFrom = useMemo(() => {
    const r = mulberry32(31337);
    return COLS.map(() => Array.from({length: 6}, () => [(r() - 0.5) * 17, (r() - 0.5) * 9, -4] as V3));
  }, []);
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.5 + 0.4 * cv} threshold={0.9 - 0.3 * cv} radius={0.7}>
        <CameraRig pos={[0, 0, CAM_Z]} target={[0, 0, 0]} fov={35} />
        <ParticleField count={900} seed={77} time={t} form={0} height={height} size={0.03} box={[26, 14, 30]} chaos={0.2} alpha={0.35 * (1 - cv)} />
        <Glow position={[0, 0, -20]} size={50} color="#6F8FB8" opacity={0.14 * wallIn} />
        <Wall f={f} cv={cv} fade={wallIn} />
        {COLS.map((c, ci) =>
          c.icons.map(([id], k) => {
            const [sx, sy] = slotPx(k, c.cx);
            const [wx, wy] = toWorld(sx, sy);
            return <FlyIcon key={`${ci}-${k}`} id={id} f={f} start={46 + k * 9 + ci * 2} slot={[wx, wy, 0]} from={flyFrom[ci][k]} cv={cv} seed={ci * 6 + k} />;
          })
        )}
        {cv > 0.001 ? (
          <>
            <Glow position={[0, 0, 5]} size={1.5 + 5 * cv} opacity={0.75 * cv} color="#CFE0FF" />
            <Glow position={[0, 0, 5]} size={0.3 + 1.3 * cv} opacity={cv} color="#FFFFFF" />
          </>
        ) : null}
      </SceneCanvas>
      <Stage>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 300, background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.72) 60%, rgba(0,0,0,0.85) 100%)', opacity: smooth(90, 130, f) * (1 - cv)}} />
        {COLS.map((c, ci) => {
          const from = 8 + ci * 0; // all three appear together
          const k = 1 - cv;
          const move = `translate(${(960 - c.cx) * cv}px, ${(540 - 400) * cv}px) scale(${1 - 0.8 * cv})`;
          return (
            <div key={c.role} style={{position: 'absolute', left: c.cx - CARD_W / 2, top: 0, width: CARD_W, height: 1080, opacity: k * k, transform: move, transformOrigin: '50% 400px'}}>
              <div style={{position: 'absolute', left: 0, top: CARD_TOP - 52, width: CARD_W, textAlign: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 500, color: '#D2DCEE', letterSpacing: '0.01em', textShadow: '0 2px 18px rgba(0,0,0,0.9), 0 0 6px rgba(0,0,0,0.7)', ...cardAppear(f, from)}}>{c.role}</div>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: CARD_TOP,
                  width: CARD_W,
                  height: CARD_H,
                  borderRadius: 34,
                  background: 'linear-gradient(180deg, rgba(34,40,54,0.86), rgba(12,15,22,0.90))',
                  border: '2px solid rgba(255,255,255,0.30)',
                  boxShadow: '0 0 70px rgba(150,185,235,0.22), inset 0 1px 0 rgba(255,255,255,0.22)',
                  backdropFilter: 'blur(18px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT,
                  fontSize: 37,
                  fontWeight: 500,
                  lineHeight: 1.22,
                  letterSpacing: '-0.015em',
                  color: C.white,
                  ...cardAppear(f, from + 4),
                }}
              >
                {c.lines.map((l, i) => (
                  <div key={i} style={{whiteSpace: 'nowrap'}}>
                    {i === 0 ? '«' : ''}
                    {l}
                    {i === c.lines.length - 1 ? '»' : ''}
                  </div>
                ))}
              </div>
              {c.icons.map(([id, label], k2) => {
                const [sx, sy] = slotPx(k2, c.cx);
                const st = 46 + k2 * 9 + ci * 2;
                const o = prog(f, st + 24, st + 40);
                return (
                  <div key={id + k2} style={{position: 'absolute', left: sx - c.cx + CARD_W / 2 - 80, top: sy + ICON_PX / 2 + 10, width: 160, textAlign: 'center', fontFamily: FONT, fontSize: 22, fontWeight: 500, color: '#D6DFF0', textShadow: '0 2px 14px rgba(0,0,0,0.95), 0 0 5px rgba(0,0,0,0.8)', opacity: o, whiteSpace: 'nowrap'}}>
                    {label}
                  </div>
                );
              })}
              <div style={{position: 'absolute', left: 0, top: ICON_Y0 + ICON_PITCH_Y + 112, width: CARD_W, textAlign: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 600, color: '#fff', opacity: prog(f, 170 + ci * 8, 190 + ci * 8), textShadow: '0 0 24px rgba(180,210,255,0.6)'}}>
                Готово
              </div>
            </div>
          );
        })}
        <Headline text="Три работы. Одна система." from={118} to={262} top={868} size={96} />
      </Stage>
    </AbsoluteFill>
  );
};
void AdditiveBlending;
