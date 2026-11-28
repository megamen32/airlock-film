import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {GlassPane} from '../components/GlassPane';
import {usePaneTexture} from '../components/useImageTexture';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline, SubLine} from '../components/Headline';
import {Link, Plate, V3, lerpV3} from '../components/Tree';
import {NODES, NODE_H, NODE_POS, NODE_W, ROOT_H, ROOT_LABEL, ROOT_POS, ROOT_W, orbit} from '../components/treeData';
import {asmCam, asmGroup} from './05-Assemble';
import {easeInOut, lerp, prog, smooth, ease} from '../style';

const WS_W = 9.6;
const CH_W = 3.4;
const APP_W = 5.3;
const GY = 1.3; // pane centre height
const TY = 0.9; // camera target height

export const Done: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 1920) / 30;
  const ws = usePaneTexture('ui/workspace.png');
  const ch = usePaneTexture('ui/chat.png');
  const app = usePaneTexture('ui/app.png');
  if (!ws || !ch || !app) return null;
  const WS_H = WS_W / ws.aspect;

  // camera: from the end of Assemble into a straight-on view of the workspace
  const c0 = asmCam(480);
  const kc = prog(f, 0, 90, easeInOut);
  const push = prog(f, 150, 420, (x) => x);
  const az = lerp(0, 0, kc) + Math.sin(f / 420 * Math.PI) * 0.05;
  const cam = orbit(az, lerp(19.2, 14.6, kc) - 1.3 * push, lerp(-0.15, TY, kc), lerp(0.5, 0.3, kc));
  void c0;

  // tree -> plane
  const {gx, s} = asmGroup(480);
  const fold = prog(f, 4, 40, easeInOut);
  const rx = f < 40 ? lerp(0, -0.8, prog(f, 0, 38, easeInOut)) : lerp(-0.8, 0, prog(f, 38, 92, easeInOut));
  const cardW = (227 / 1150) * WS_W;
  const cardH = (125 / 660) * WS_H;
  const slot = (u: number, v: number): V3 => [(u - 0.5) * WS_W, (0.5 - v) * WS_H, 0.05];
  const cols = [0.272, 0.477, 0.684, 0.89];
  // node i -> app card (row-major)
  const grid: V3[] = NODES.map((_, i) => slot(cols[i % 4], 0.435 + 0.205 * Math.floor(i / 4)));
  const start = (p: V3): V3 => [gx + p[0] * s, p[1] * s - 0.2 * (1 - s) - GY, p[2] * s];
  const rootStart = start(ROOT_POS);
  const rootEnd = slot(0.5, 0.28);
  const plateA = 1 - prog(f, 22, 48);
  const rootPos = lerpV3(rootStart, rootEnd, fold);

  const paneOp = prog(f, 28, 62);
  const dimK = 1 - 0.74 * smooth(30, 52, f) * (1 - smooth(100, 138, f));
  const chIn = prog(f, 104, 152);
  const apIn = prog(f, 112, 160);

  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.6} radius={0.6} threshold={0.78}>
        <CameraRig pos={cam.pos} target={cam.target} fov={35} />
        <ParticleField count={1300} seed={41} time={t} form={0} height={height} size={0.035} box={[24, 12, 26]} chaos={0.15} alpha={0.45} />
        <Glow position={[0, 0.9, -4]} size={20} color="#6F8FB8" opacity={0.15 + 0.1 * smooth(100, 150, f)} />
        <group position={[0, GY, 0]} rotation={[rx, 0, 0]}>
          <GlassPane tex={ws} width={WS_W} position={[0, 0, 0]} opacity={paneOp} brightness={dimK} halo={0.12} reflect={0.025} />
          {plateA > 0.01 ? (
            <>
              {NODES.map((n, i) => {
                const a = lerpV3(start(NODE_POS[i]), grid[i], fold);
                return (
                  <React.Fragment key={n.label}>
                    <Link a={rootPos} b={a} draw={1} opacity={1 - fold} flow={0} />
                    <Plate label={n.label} sub={n.sub} w={NODE_W} h={NODE_H} pos={a} scale={lerp(s, cardW / NODE_W, fold)} lit={1} appear={plateA} />
                  </React.Fragment>
                );
              })}
              <Plate label={ROOT_LABEL} w={ROOT_W} h={ROOT_H} pos={rootPos} scale={lerp(s, (WS_W * 0.5) / ROOT_W, fold)} appear={plateA} />
            </>
          ) : null}
        </group>
        <GlassPane tex={ch} width={CH_W} position={[lerp(-15, -7.0, ease(chIn)), GY, -0.4]} rotation={[0, 0.34, 0]} opacity={chIn} brightness={1} halo={0.1} reflect={0.025} />
        <GlassPane tex={app} width={APP_W} position={[lerp(15, 6.6, ease(apIn)), GY + 0.2, -2.6]} rotation={[0, -0.4, 0]} opacity={apIn} brightness={1} halo={0.1} reflect={0.025} />
      </SceneCanvas>
      <Stage>
        <Headline text="Готово." from={40} to={102} size={196} top={400} />
        <SubLine text="Каждое утро — ответ, а не выгрузка." from={176} to={405} top={880} size={48} color="#C6D0E2" />
      </Stage>
    </AbsoluteFill>
  );
};
