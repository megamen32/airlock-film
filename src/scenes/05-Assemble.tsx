import React, {useMemo} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {AdditiveBlending, DoubleSide} from 'three';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {labelTexture} from '../components/LabelTexture';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline, SubLine} from '../components/Headline';
import {Link, Plate, V3, bez} from '../components/Tree';
import {NODES, NODE_H, NODE_POS, NODE_W, ROOT_H, ROOT_LABEL, ROOT_POS, ROOT_W, orbit} from '../components/treeData';
import {decomposeCam} from './04-Decompose';
import {ease, lerp, prog, easeInOut} from '../style';

/** Group transform of the tree once the shelf has slid in. */
export const asmGroup = (f: number) => {
  const k = prog(f, 0, 56, easeInOut) * (1 - prog(f, 216, 280, easeInOut)); // shifts right for the shelf, returns once it is empty
  return {gx: 2.4 * k, s: 1 - 0.2 * k};
};
export const asmCam = (f: number) => {
  const k = prog(f, 0, 80, easeInOut);
  const d = decomposeCam(480);
  const az = lerp(0.2, 0.0, k) + Math.sin(f / 480 * Math.PI * 2) * 0.05;
  const dist = lerp(17.5, 19.2, k);
  void d;
  return orbit(az, dist);
};

const TILE_W = 2.6;
const TILE_H = 0.86;
const SHELF_X = -8.3;
const SHELF = [0, 1, 2, 4, 6, 7]; // node index served by each ready component
const slotY = (k: number) => 3.1 - k * 1.02;
const FLY0 = 46;
const FLY_STEP = 26;
const FLY_DUR = 30;
// the two nodes with no ready component: Цены конкурентов (3), Презентация (5)
const BUILD = [
  {node: 3, from: 202, to: 322, seed: 0},
  {node: 5, from: 226, to: 346, seed: 1},
];

export const Assemble: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 1440) / 30;
  const cam = asmCam(f);
  const {gx, s} = asmGroup(f);
  const world = (p: V3): V3 => [gx + p[0] * s, p[1] * s + (1 - s) * -0.2, p[2] * s];
  const cap = useMemo(() => labelTexture('Готовые компоненты', {size: 54, color: '#9FB0CB', weight: 500, spacing: 0.5, padX: 10}), []);
  const shelfIn = (k: number) => prog(f, 6 + k * 5, 40 + k * 5);

  const lit: number[] = NODES.map(() => 0);
  const flash: number[] = NODES.map(() => 0);
  const eflash: number[] = NODES.map(() => 0);
  SHELF.forEach((n, k) => {
    const land = FLY0 + k * FLY_STEP + FLY_DUR;
    lit[n] = prog(f, land - 4, land + 10);
    flash[n] = f > land - 2 ? Math.exp(-(f - land + 2) / 8) * 0.9 : 0;
  });
  BUILD.forEach((b) => {
    lit[b.node] = prog(f, b.to, b.to + 12);
    eflash[b.node] = f > b.to - 2 ? Math.exp(-(f - b.to + 2) / 10) : 0;
    flash[b.node] = f > b.to - 2 ? Math.exp(-(f - b.to + 2) / 8) * 0.8 : 0;
  });

  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.6} radius={0.6} threshold={0.78}>
        <CameraRig pos={cam.pos} target={cam.target} fov={35} />
        <ParticleField count={1400} seed={41} time={t} form={0} height={height} size={0.035} box={[24, 12, 26]} chaos={0.15} alpha={0.5} />
        <Glow position={[0, 0.9, -3]} size={18} color="#6F8FB8" opacity={0.14} />

        {/* shelf of ready components */}
        <mesh position={[SHELF_X, 4.35, 0]}>
          <planeGeometry args={[0.36 * cap.aspect, 0.36]} />
          <meshBasicMaterial map={cap.tex} transparent opacity={shelfIn(0) * (1 - prog(f, 206, 236))} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} toneMapped={false} />
        </mesh>
        {SHELF.map((n, k) => {
          const a = shelfIn(k);
          const x = lerp(-15, SHELF_X, ease(a));
          const start = FLY0 + k * FLY_STEP;
          const p = prog(f, start, start + FLY_DUR, easeInOut);
          const slot: V3 = [SHELF_X, slotY(k), 0];
          const target = world(NODE_POS[n]);
          const ctrl: V3 = [(slot[0] + target[0]) / 2, Math.max(slot[1], target[1]) + 2.6, 2.5];
          const pos = p > 0 ? bez([x, slot[1], 0], ctrl, target, p) : ([x, slot[1], 0] as V3);
          const sc = lerp(1, (NODE_W * s) / TILE_W, p);
          const out = p > 0.85 ? 1 - prog(f, start + FLY_DUR * 0.85, start + FLY_DUR) : 1;
          return (
            <React.Fragment key={k}>
              {p > 0 ? <Plate label="" w={TILE_W} h={TILE_H} pos={slot} appear={0.4 * (1 - prog(f, 214, 250))} /> : null}
              {p < 1 || out > 0 ? (
                <>
                  {p > 0 && p < 1 ? <Glow position={pos} size={2.2} color="#BFD6FF" opacity={0.35} /> : null}
                  <Plate tile icon={NODES[n].icon} label={NODES[n].label} w={TILE_W} h={TILE_H} pos={pos} appear={a * out} scale={sc} labelSize={50} lit={p * 0.6} />
                </>
              ) : null}
            </React.Fragment>
          );
        })}

        {/* the tree, shifted right to make room */}
        <Plate label={ROOT_LABEL} w={ROOT_W} h={ROOT_H} pos={world(ROOT_POS)} scale={s} />
        {NODES.map((n, i) => {
          const b = BUILD.find((q) => q.node === i);
          const hot = b ? prog(f, b.from, b.from + 16) : 0;
          const build = b ? prog(f, b.from + 10, b.to, (x) => x) : 0;
          return (
            <React.Fragment key={n.label}>
              <Link a={world(ROOT_POS)} b={world(NODE_POS[i])} draw={1} bend={i % 2 ? 0.6 * s : -0.6 * s} flow={0.9} phase={(f * 0.006 + i * 0.125) % 1} />
              <Plate
                label={n.label}
                icon={n.icon}
                sub={n.sub}
                w={NODE_W}
                h={NODE_H}
                pos={world(NODE_POS[i])}
                scale={s}
                lit={lit[i]}
                hot={hot}
                build={build}
                flash={flash[i]}
                eflash={eflash[i]}
                code={b ? b.seed : 0}
                codeT={f}
              />
            </React.Fragment>
          );
        })}
      </SceneCanvas>
      <Stage>
        <Headline text="Берёт готовое." from={30} to={190} />
        <Headline text="Недостающее пишет сам." from={200} to={330} />
        <SubLine text="Любая ваша модель  ·  Ваши серверы" from={340} to={470} top={800} />
      </Stage>
    </AbsoluteFill>
  );
};
