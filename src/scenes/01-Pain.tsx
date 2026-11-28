import React, {useMemo} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {AdditiveBlending, DoubleSide} from 'three';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline} from '../components/Headline';
import {WIN_KINDS, WIN_H, WIN_M, WIN_W, drawHeroChat, makeWinCanvas, winAspect, winTexture, WinKind} from '../components/winTextures';
import {mulberry32} from '../rng';
import {CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace} from 'three';
import {ease, lerp, prog, smooth, interpolate} from '../style';

type Win = {
  kind: WinKind;
  seed: number;
  t: number; // landing start frame
  fly: number;
  w: number;
  fin: [number, number, number];
  from: [number, number, number];
  rot: [number, number, number];
  rotFrom: [number, number, number];
  conv: number; // converge start
};

const FRAME_SCALE = (WIN_W + WIN_M * 2) / WIN_W;

/** The avalanche schedule: one window, then a few, then groups that keep growing and speeding up. */
const buildWins = (): Win[] => {
  const r = mulberry32(777);
  const combos: [WinKind, number][] = [];
  WIN_KINDS.forEach((k) => [0, 1, 2].forEach((s) => combos.push([k, s])));
  // seeded shuffle, but keep the first few iconic
  const first: [WinKind, number][] = [['excel', 0], ['onec', 0], ['mail', 0], ['pdf', 0], ['redmine', 0], ['slides', 0], ['csv', 0]];
  const rest = combos.filter(([k, s]) => !first.some(([a, b]) => a === k && b === s));
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const seq = [...first, ...rest, ...rest.map(([k, s]) => [k, (s + 1) % 3] as [WinKind, number]), ...rest];
  const wins: Win[] = [];
  let t = 8;
  let gap = 24;
  let g = 0;
  while (t < 372 && wins.length < 170) {
    const size = g < 6 ? 1 : Math.min(7, 1 + Math.floor((g - 4) / 1.3));
    for (let k = 0; k < size; k++) {
      const i = wins.length;
      const [kind, seed] = seq[i % seq.length];
      const u = i / 100;
      const spread = i < 7 ? 1.2 + i * 0.5 : 3.4 + 11 * Math.pow(Math.min(1, u), 0.6);
      const w = i === 0 ? 4.8 : i < 4 ? 4.2 : 2.9 + r() * 1.5;
      const x = (r() + r() - 1) * spread * (i < 7 ? 1 : 1.4);
      let y = (r() + r() - 1) * spread * 0.62 + 0.4;
      if (i >= 40) {
        // late arrivals build the mountain: a peaked silhouette
        const top = 6.2 - 0.42 * Math.abs(x);
        y = lerp(-5.2, Math.max(-3, top), Math.pow(r(), 0.75));
      }
      y = Math.max(-5.4, Math.min(6.4, y));
      const dx = (r() - 0.5) * 12;
      wins.push({
        kind,
        seed,
        t: t + Math.floor(r() * 4),
        fly: i < 7 ? 26 : 15,
        w,
        fin: [x, y, 0],
        from: [x + dx, y + 8 + r() * 4, 9 + r() * 4],
        rot: [(r() - 0.5) * 0.16, (r() - 0.5) * 0.16, (r() - 0.5) * 0.34],
        rotFrom: [0.5 + r() * 0.4, (r() - 0.5) * 1.2, (r() - 0.5) * 1.2],
        conv: 388 + r() * 14,
      });
    }
    t += gap;
    gap = Math.max(3.2, gap * 0.9);
    g++;
  }
  return wins;
};

const HERO_COUNT = (f: number) =>
  Math.round(interpolate(f, [62, 150, 235, 345], [3, 12, 47, 128], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

const Win: React.FC<{w: Win; i: number; f: number}> = ({w, i, f}) => {
  const tex = useMemo(() => winTexture(w.kind, w.seed), [w.kind, w.seed]);
  const p = prog(f, w.t, w.t + w.fly, (x) => 1 - Math.pow(1 - x, 3.4));
  if (f < w.t) return null;
  const c = prog(f, w.conv, 420, (x) => x * x * (3 - 2 * x));
  const alpha = Math.min(1, (f - w.t) / 4) * (1 - Math.pow(c, 3));
  if (alpha <= 0.003) return null;
  const pos: [number, number, number] = [
    lerp(lerp(w.from[0], w.fin[0], p), 0, c),
    lerp(lerp(w.from[1], w.fin[1], p), 0, c),
    lerp(lerp(w.from[2], w.fin[2], p), 0, c),
  ];
  const rot: [number, number, number] = [lerp(w.rotFrom[0], w.rot[0], p), lerp(w.rotFrom[1], w.rot[1], p), lerp(w.rotFrom[2], w.rot[2], p) + c * 2.4];
  const s = lerp(1.25, 1, p) * (1 - 0.97 * c) * (1 + 0.05 * Math.sin(Math.PI * p) * (1 - p));
  const ww = w.w * FRAME_SCALE;
  const hh = ww / winAspect;
  const b = 0.9;
  return (
    <mesh position={pos} rotation={rot} scale={[s, s, s]} renderOrder={i + 1}>
      <planeGeometry args={[ww, hh]} />
      <meshBasicMaterial map={tex} transparent opacity={alpha} color={[b, b, b] as any} depthTest={false} depthWrite={false} side={DoubleSide} toneMapped={false} />
    </mesh>
  );
};

export const camZof = (f: number) =>
  lerp(7.4, 17.5, Math.pow(Math.min(1, f / 340), 0.85)) + (33 - 17.5) * prog(f, 330, 402, (x) => x * x * (3 - 2 * x)) + 3 * smooth(402, 420, f);

const Hero: React.FC<{f: number}> = ({f}) => {
  const {canvas, tex} = useMemo(() => {
    const canvas = makeWinCanvas();
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    return {canvas, tex};
  }, []);
  const t0 = 58;
  if (f < t0) return null;
  const n = HERO_COUNT(f);
  drawHeroChat(canvas, n);
  tex.needsUpdate = true;
  const p = prog(f, t0, t0 + 26, (x) => 1 - Math.pow(1 - x, 3.4));
  const c = prog(f, 392, 420, (x) => x * x * (3 - 2 * x));
  const wv = camZof(f) * 0.56;
  const base: [number, number, number] = [Math.min(4.2, wv - 2.5), 0.6 + 0.2 * smooth(60, 340, f), 0];
  const pos: [number, number, number] = [lerp(lerp(8, base[0], p), 0, c), lerp(lerp(7, base[1], p), 0, c), lerp(lerp(8, 0.4, p), 0, c)];
  const s = lerp(1.2, 1, p) * (1 - 0.97 * c) * (1 + 0.03 * Math.sin(f * 0.4) * smooth(300, 345, f) * 0 + 0);
  const ww = 4.5 * FRAME_SCALE;
  return (
    <mesh position={pos} rotation={[0, 0, -0.04 * (1 - c) + c * 2.4]} scale={[s, s, s]} renderOrder={900}>
      <planeGeometry args={[ww, ww / winAspect]} />
      <meshBasicMaterial map={tex} transparent opacity={Math.min(1, (f - t0) / 4) * (1 - Math.pow(c, 3))} color={[0.92, 0.92, 0.92] as any} depthTest={false} depthWrite={false} side={DoubleSide} toneMapped={false} />
    </mesh>
  );
};

export const Pain: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = f / 30;
  const wins = useMemo(buildWins, []);
  const dot = smooth(0, 22, f) * (1 - smooth(14, 44, f));
  const camZs = camZof(f);
  const conv = smooth(386, 418, f);
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.55 + 0.45 * conv} threshold={0.9 - 0.3 * conv} radius={0.7}>
        <CameraRig pos={[Math.sin(f / 420 * 2.0) * 0.6, 0.4 + 1.2 * smooth(330, 400, f), camZs]} target={[0, 0.3 * smooth(300, 400, f), 0]} fov={35} />
        <ParticleField count={1500} seed={5} time={t} form={0} height={height} size={0.045} box={[34, 18, 30]} chaos={0.5} alpha={0.5 * smooth(0, 40, f) * (1 - conv * 0.7)} center={[0, 0, -8]} />
        <Glow size={0.55} opacity={dot} />
        <Glow size={0.12} opacity={dot} color="#FFFFFF" />
        <Glow position={[0, 0, -2]} size={30} color="#6F8FB8" opacity={0.1 * smooth(50, 300, f)} />
        {wins.map((w, i) => (
          <Win key={i} w={w} i={i} f={f} />
        ))}
        <Hero f={f} />
        {conv > 0.001 ? (
          <>
            <Glow position={[0, 0, 5]} size={1.5 + 5 * conv} opacity={0.75 * conv} color="#CFE0FF" />
            <Glow position={[0, 0, 5]} size={0.3 + 1.3 * conv} opacity={conv} color="#FFFFFF" />
          </>
        ) : null}
      </SceneCanvas>
      <Stage>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 420,
            background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.7) 50%, rgba(0,0,0,0.88) 100%)',
            opacity: smooth(8, 50, f) * (1 - smooth(395, 418, f)),
          }}
        />
        <Headline text="Выгрузки. Таблицы. Отчёты. Задачи." from={30} to={145} />
        <Headline text="Каждый день — вручную." from={160} to={275} />
        <Headline text="ИИ есть. Работу он не делает." from={290} to={405} />
      </Stage>
    </AbsoluteFill>
  );
};
void WIN_H;
