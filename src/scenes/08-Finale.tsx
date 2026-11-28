import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {RingPlane} from '../components/RingPlane';
import {ParticleField} from '../components/ParticleField';
import {Link, Plate, ROOT_POS, lerpV3, V3} from '../components/Tree';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Wordmark} from '../components/Wordmark';
import {Headline} from '../components/Headline';
import {Haze} from './02-Ring';
import {JOBS, NH, NW, POS, twoMoreCam} from './07-TwoMore';
import {easeInOut, lerp, prog, smooth} from '../style';

export const Finale: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 2700) / 30;
  const job = JOBS[1];
  const collapse = prog(f, 0, 72, (x) => x * x * (3 - 2 * x));
  const fade = 1 - smooth(36, 76, f);
  const form = prog(f, 4, 96, easeInOut);
  const ringForm = prog(f, 20, 110, easeInOut);
  const intensity = 0.25 + 1.05 * prog(f, 30, 110);
  const swell = Math.exp(-(((f - 72) / 20) ** 2));
  const bloom = 0.9 + 0.55 * swell;
  const spin = t * 1.0;

  // camera: from the tree view of the last loop into the ring view
  const c0 = twoMoreCam(1, 180);
  const k = prog(f, 0, 100, easeInOut);
  const az = lerp(-0.1, 0.0, k) + Math.sin((f / 300) * Math.PI) * 0.05;
  const elev = lerp(0.03, 0.58, k);
  const dist = lerp(17.4, 4.7, k) - 0.25 * prog(f, 100, 300, (x) => x);
  const ty = lerp(-0.15, -0.8, k);
  const pos: V3 = [Math.sin(az) * Math.cos(elev) * dist, ty + Math.sin(elev) * dist, Math.cos(az) * Math.cos(elev) * dist];
  void c0;
  const centre: V3 = [0, 0, 0];
  const at = (p: V3): V3 => lerpV3(p, centre, collapse);
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={bloom} threshold={0.55}>
        <CameraRig pos={pos} target={[0, ty, 0]} fov={35} />
        <ParticleField
          count={2800}
          seed={21}
          time={t}
          form={form}
          height={height}
          size={0.018}
          spin={spin}
          box={[26, 4, 20]}
          chaos={0.2}
          alpha={0.9 - 0.45 * smooth(100, 180, f)}
        />
        {fade > 0.01 ? (
          <>
            <Plate label={job.phrase} w={6.2} h={1.4} pos={at(ROOT_POS)} scale={lerp(1, 0.1, collapse)} appear={fade} />
            {job.nodes.map(([label, sub], i) => (
              <React.Fragment key={label}>
                <Link a={at(ROOT_POS)} b={at(POS[i])} draw={1} opacity={fade} bend={i % 2 ? 0.5 : -0.5} />
                <Plate label={label} sub={sub} w={NW} h={NH} pos={at(POS[i])} scale={lerp(1, 0.1, collapse)} lit={1} appear={fade} />
              </React.Fragment>
            ))}
          </>
        ) : null}
        <RingPlane time={spin * 1.6} intensity={intensity * (1 + 0.7 * swell)} form={ringForm} core={smooth(20, 100, f)} />
        <Haze k={smooth(40, 120, f) * (1.1 + 0.6 * swell)} />
      </SceneCanvas>
      <Stage>
        <Headline text="Опишите свою работу." from={80} to={134} top={790} />
        <Headline text="Остальное сделает Airlock." from={146} to={204} top={790} />
        <Wordmark from={206} top={770} />
      </Stage>
    </AbsoluteFill>
  );
};
