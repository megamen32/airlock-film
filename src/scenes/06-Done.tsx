import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline, SubLine} from '../components/Headline';
import {Link, Plate, V3, lerpV3} from '../components/Tree';
import {NODES, NODE_H, NODE_POS, NODE_W, ROOT_H, ROOT_LABEL, ROOT_POS, ROOT_W, orbit} from '../components/treeData';
import {asmGroup} from './05-Assemble';
import {Dashboard, DASH_H, DASH_W} from '../components/Dashboard';
import {easeInOut, lerp, prog, smooth, ease} from '../style';

const DX = (1920 - DASH_W) / 2;
const DY = 64;

export const Done: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 1920) / 30;

  // camera: the end of Assemble, easing in a little
  const kc = prog(f, 0, 90, easeInOut);
  const cam = orbit(Math.sin((f / 420) * Math.PI) * 0.04, lerp(19.2, 15.5, kc) - 1.2 * smooth(100, 420, f), -0.15, 0.5);

  // the tree folds into a single point of light, from which the dashboard opens
  const {gx, s} = asmGroup(480);
  const fold = prog(f, 4, 54, easeInOut);
  const start = (p: V3): V3 => [gx + p[0] * s, p[1] * s - 0.2 * (1 - s), p[2] * s];
  const core: V3 = [0, 0.9, 0.5];
  const plateA = 1 - prog(f, 34, 58);
  const flash = Math.exp(-(((f - 58) / 14) ** 2));
  const open = prog(f, 78, 128);

  // dashboard drift
  const drift = smooth(128, 420, f);
  const dashS = lerp(0.9, 1, ease(open)) * (1 + 0.025 * drift);
  const proof = smooth(344, 351, f) * (1 - smooth(366, 374, f)); // the real Product Manager screen, under a second
  const dashOp = ease(open) * (1 - 0.82 * proof) * (1 - smooth(396, 418, f));

  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.6} radius={0.6} threshold={0.78}>
        <CameraRig pos={cam.pos} target={cam.target} fov={35} />
        <ParticleField count={1300} seed={41} time={t} form={0} height={height} size={0.035} box={[24, 12, 26]} chaos={0.15} alpha={0.45} />
        <Glow position={[0, 0.9, -4]} size={20} color="#6F8FB8" opacity={0.14 + 0.1 * open} />
        {plateA > 0.01 ? (
          <>
            {NODES.map((n, i) => {
              const a = lerpV3(start(NODE_POS[i]), core, fold);
              return (
                <React.Fragment key={n.label}>
                  <Link a={lerpV3(start(ROOT_POS), core, fold)} b={a} draw={1} opacity={1 - fold} flow={0} />
                  <Plate label={n.label} icon={n.icon} sub={n.sub} w={NODE_W} h={NODE_H} pos={a} scale={lerp(s, 0.06, fold)} lit={1} appear={plateA} />
                </React.Fragment>
              );
            })}
            <Plate label={ROOT_LABEL} w={ROOT_W} h={ROOT_H} pos={lerpV3(start(ROOT_POS), core, fold)} scale={lerp(s, 0.06, fold)} appear={plateA} />
          </>
        ) : null}
        <Glow position={core} size={1.6 + 4.5 * flash} color="#CFE0FF" opacity={Math.min(1, flash * 0.85)} />
        <Glow position={core} size={0.4 + 2 * flash} color="#FFFFFF" opacity={flash} />
      </SceneCanvas>
      <Stage>
        <div
          style={{
            position: 'absolute',
            left: DX,
            top: DY,
            width: DASH_W,
            height: DASH_H,
            opacity: dashOp,
            filter: `blur(${(1 - open) * 14}px)`,
            transform: `scale(${dashS})`,
            transformOrigin: '50% 50%',
          }}
        >
          <Dashboard f={f} />
        </div>
        {proof > 0.001 ? (
          <div
            style={{
              position: 'absolute',
              left: (1920 - 1280) / 2,
              top: 70,
              width: 1280,
              height: 800,
              opacity: proof,
              transform: `scale(${0.97 + 0.03 * proof})`,
              borderRadius: 28,
              overflow: 'hidden',
              border: '2px solid rgba(255,255,255,0.3)',
              boxShadow: '0 0 140px rgba(140,180,240,0.35)',
            }}
          >
            <Img src={staticFile('ui/pm.png')} style={{width: 1280, height: 800, display: 'block'}} />
          </div>
        ) : null}
        <Headline text="Готово." from={40} to={102} size={196} top={400} />
        <SubLine text="Каждое утро — ответ, а не выгрузка." from={176} to={405} top={900} size={48} color="#C6D0E2" />
      </Stage>
    </AbsoluteFill>
  );
};
