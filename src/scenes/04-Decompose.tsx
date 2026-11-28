import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline} from '../components/Headline';
import {PhraseField} from '../components/PhraseField';
import {Link, Plate} from '../components/Tree';
import {NODES, NODE_H, NODE_POS, NODE_W, ROOT_H, ROOT_LABEL, ROOT_POS, ROOT_W, orbit} from '../components/treeData';
import {GlassPane} from '../components/GlassPane';
import {usePaneTexture} from '../components/useImageTexture';
import {easeInOut, ease, lerp, prog, smooth} from '../style';

/** Nodes that first show the real web interface of the service, then shrink into its app icon. */
export const WEB = [
  {node: 0, file: 'ui/web-metrika.png', start: 96},
  {node: 1, file: 'ui/web-wordstat.png', start: 156},
  {node: 2, file: 'ui/web-trends.png', start: 216},
];
const HOLD = 44;
const PANEL_W = 7.4;
const PANEL_C: [number, number, number] = [0, 0.9, 5.2];

export const decomposeCam = (f: number) => orbit(lerp(-0.2, 0.2, f / 480), lerp(18.5, 17.5, f / 480));

export const Decompose: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 960) / 30;
  const cam = decomposeCam(f);
  const split = prog(f, 4, 50, (x) => x);
  const rootAppear = prog(f, 26, 56);
  const flow = smooth(150, 200, f);
  const texM = usePaneTexture('ui/web-metrika.png');
  const texW = usePaneTexture('ui/web-wordstat.png');
  const texT = usePaneTexture('ui/web-trends.png');
  const texs = [texM, texW, texT];
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.6} radius={0.6} threshold={0.78}>
        <CameraRig pos={cam.pos} target={cam.target} fov={35} />
        <ParticleField count={1400} seed={41} time={t} form={0} height={height} size={0.035} box={[24, 12, 26]} chaos={0.15} alpha={0.5} />
        <Glow position={[0, 0.9, -3]} size={18} color="#6F8FB8" opacity={0.14} />
        <Plate label={ROOT_LABEL} w={ROOT_W} h={ROOT_H} pos={ROOT_POS} appear={rootAppear} flash={Math.exp(-Math.max(0, f - 40) / 10) * (f > 40 ? 1 : 0) * 0.6} />
        {NODES.map((n, i) => {
          const start = 46 + i * 8;
          const appear = prog(f, start, start + 24);
          const draw = prog(f, start - 6, start + 20);
          let flash = f > start + 12 ? Math.exp(-(f - start - 12) / 7) * 0.55 : 0;
          const web = WEB.find((w) => w.node === i);
          let icon: string | undefined = n.icon;
          if (web) {
            const swap = web.start + 22 + HOLD + 20;
            icon = f >= swap ? n.icon : undefined;
            if (f >= swap) flash = Math.max(flash, Math.exp(-(f - swap) / 9) * 0.95);
          }
          return (
            <React.Fragment key={n.label}>
              <Link a={ROOT_POS} b={NODE_POS[i]} draw={draw} bend={i % 2 ? 0.6 : -0.6} flow={flow} phase={(f * 0.006 + i * 0.125) % 1} />
              <Plate label={n.label} sub={n.sub} w={NODE_W} h={NODE_H} pos={NODE_POS[i]} appear={appear} flash={flash} icon={icon} />
            </React.Fragment>
          );
        })}
        {WEB.map((w, k) => {
          const tex = texs[k];
          if (!tex || f < w.start) return null;
          const pin = prog(f, w.start, w.start + 22, ease);
          const pout = prog(f, w.start + 22 + HOLD, w.start + 22 + HOLD + 22, easeInOut);
          const np = NODE_POS[w.node];
          const pos: [number, number, number] = [lerp(lerp(np[0], PANEL_C[0], pin), np[0], pout), lerp(lerp(np[1], PANEL_C[1], pin), np[1], pout), lerp(lerp(np[2], PANEL_C[2], pin), np[2] + 0.5, pout)];
          const sc = lerp(0.16, 1, pin) * lerp(1, 0.16, pout);
          const op = Math.min(1, pin * 1.6) * (1 - smooth(0.78, 1, pout));
          if (op <= 0.003) return null;
          return (
            <group key={w.file} position={pos} scale={[sc, sc, sc]}>
              <GlassPane tex={tex} width={PANEL_W} opacity={op} halo={0.22} reflect={0} order={20} />
            </group>
          );
        })}
      </SceneCanvas>
      <Stage>
        <PhraseField appear={1 - smooth(34, 52, f)} split={split} caption="Директор интернет-магазина" />
        <Headline text="Airlock разбирает работу на части." from={40} to={330} />
      </Stage>
    </AbsoluteFill>
  );
};
