import React, {useMemo} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {AdditiveBlending, DoubleSide} from 'three';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {Poly, rectPts} from '../components/Lines';
import {labelTexture} from '../components/LabelTexture';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline} from '../components/Headline';
import {mulberry32} from '../rng';
import {smooth} from '../style';

const SLOTS: [number, number][] = [[-5.2, 2.4], [-1.8, 3.1], [2.4, 2.7], [5.4, 1.5], [-5.6, -0.4], [-2.6, 0.9], [0.8, -0.2], [3.8, -0.9], [-3.8, -1.7], [1.4, -2.0]];
const LABELS = ['Метрика', 'выгрузка.xlsx', 'Вордстат', 'Redmine', 'Dion', 'отчёт_пятница.pptx', 'цены конкурентов', 'письмо', 'сводная', 'тендер.pdf'];

type ChipDef = {
  base: [number, number, number];
  vel: [number, number, number];
  rot: [number, number, number];
  spin: [number, number, number];
  w: number;
  h: number;
  label: string | null;
  ph: number;
};

const Chip: React.FC<{c: ChipDef; t: number; alpha: number}> = ({c, t, alpha}) => {
  const lab = useMemo(
    () => (c.label ? labelTexture(c.label, {size: 64, color: '#E6EEFB', weight: 500, spacing: -0.5, padX: 14, padY: 10}) : null),
    [c.label]
  );
  const lh = 0.3;
  const w = lab ? lh * lab.aspect + 0.5 : c.w;
  const h = lab ? 0.62 : c.h;
  const pts = useMemo(() => rectPts(w, h), [w, h]);
  const k = c.label ? 0.28 : 1; // labelled chips tumble gently so the text stays readable
  const pos: [number, number, number] = [
    c.base[0] + c.vel[0] * t + Math.sin(t * 0.4 + c.ph) * 0.3,
    c.base[1] + c.vel[1] * t + Math.cos(t * 0.35 + c.ph) * 0.25,
    c.base[2] + c.vel[2] * t,
  ];
  const rot: [number, number, number] = [(c.rot[0] + c.spin[0] * t) * k, (c.rot[1] + c.spin[1] * t) * k, (c.rot[2] + c.spin[2] * t) * k * 0.6];
  return (
    <group position={pos} rotation={rot}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#9DB6DA" transparent opacity={(lab ? 0.07 : 0.03) * alpha} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} toneMapped={false} />
      </mesh>
      <Poly points={pts} loop color="#B5CAE8" opacity={(lab ? 0.75 : 0.42) * alpha} />
      {lab ? (
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[lh * lab.aspect, lh]} />
          <meshBasicMaterial map={lab.tex} transparent opacity={0.95 * alpha} depthWrite={false} blending={AdditiveBlending} side={DoubleSide} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};

export const Pain: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = f / 30;
  const chips = useMemo<ChipDef[]>(() => {
    const r = mulberry32(2024);
    return Array.from({length: 44}, (_, i) => {
      const w = 0.5 + r() * 0.7;
      const lab = i < LABELS.length;
      return {
        base: lab
          ? ([SLOTS[i][0], SLOTS[i][1], -6 + r() * 5] as [number, number, number])
          : ([(r() - 0.5) * 17, (r() - 0.5) * 9, -13 + r() * 14] as [number, number, number]),
        vel: [(r() - 0.5) * 0.35, (r() - 0.5) * 0.25, (r() - 0.5) * 0.3] as [number, number, number],
        rot: [(r() - 0.5) * 1.4, (r() - 0.5) * 1.4, (r() - 0.5) * 1.2] as [number, number, number],
        spin: [(r() - 0.5) * 0.25, (r() - 0.5) * 0.3, (r() - 0.5) * 0.2] as [number, number, number],
        w,
        h: w * (0.5 + r() * 0.25),
        label: i < LABELS.length ? LABELS[i] : null,
        ph: r() * 6.28,
      };
    });
  }, []);
  const chipAlpha = smooth(35, 95, f);
  const dot = smooth(0, 22, f) * (1 - smooth(34, 80, f) * 0.85);
  const breathe = 0.5 + 0.5 * Math.sin(f / 30 * 2.2);
  const camZ = 9.5 - 3.2 * (f / 420);
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.9} threshold={0.35}>
        <CameraRig
          pos={[Math.sin(f / 420 * 2.0) * 0.35, Math.cos(f / 420 * 1.6) * 0.18, camZ]}
          target={[0, 0, -4]}
          fov={35}
        />
        <Glow size={0.55 + 0.16 * breathe} opacity={dot} />
        <Glow size={0.12} opacity={dot} color="#FFFFFF" />
        <ParticleField
          count={1500}
          seed={5}
          time={t}
          form={0}
          height={height}
          size={0.045}
          box={[20, 11, 24]}
          chaos={0.5}
          alpha={smooth(24, 80, f) * 0.9}
          center={[0, 0, -4]}
        />
        {chips.map((c, i) => (
          <Chip key={i} c={c} t={t} alpha={chipAlpha} />
        ))}
      </SceneCanvas>
      <Stage>
        <Headline text="Выгрузки. Таблицы. Отчёты. Задачи." from={30} to={145} />
        <Headline text="Каждый день — вручную." from={160} to={275} />
        <Headline text="ИИ есть. Работу он не делает." from={290} to={405} />
      </Stage>
    </AbsoluteFill>
  );
};
