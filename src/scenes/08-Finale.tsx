import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {RingPlane} from '../components/RingPlane';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import type {V3} from '../components/Tree';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Wordmark} from '../components/Wordmark';
import {Headline} from '../components/Headline';
import {CompanyNet, NetLabels} from '../components/CompanyNet';
import {Haze} from './02-Ring';
import {easeInOut, lerp, prog, smooth} from '../style';

export const Finale: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 2700) / 30;
  const form = prog(f, 4, 96, easeInOut);
  const ringForm = prog(f, 20, 110, easeInOut);
  const intensity = 0.25 + 1.05 * prog(f, 30, 110);
  const swell = Math.exp(-(((f - 72) / 20) ** 2));
  const bloom = 0.9 + 0.55 * swell;
  const spin = t * 1.0;

  // camera: from the tree view of the last loop into the ring view
  const k = prog(f, 0, 100, easeInOut);
  const az = lerp(-0.1, 0.0, k) + Math.sin((f / 300) * Math.PI) * 0.05;
  const elev = lerp(0.03, 0.58, k);
  const dist = lerp(9.5, 4.7, k) - 0.25 * prog(f, 100, 300, (x) => x);
  const ty = lerp(-0.15, -0.8, k);
  const pos: V3 = [Math.sin(az) * Math.cos(elev) * dist, ty + Math.sin(elev) * dist, Math.cos(az) * Math.cos(elev) * dist];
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
        <Glow position={[0, 0, 0]} size={3.2} color="#CFE0FF" opacity={0.9 * (1 - smooth(0, 40, f))} />
        <RingPlane time={spin * 1.6} intensity={intensity * (1 + 0.7 * swell)} form={ringForm} core={smooth(20, 100, f)} />
        <Haze k={smooth(40, 120, f) * (1.1 + 0.6 * swell)} />
      </SceneCanvas>
      <Stage>
        {f < 70 ? (
          <>
            <CompanyNet f={f + 360} collapse={prog(f, 2, 54, (x) => x)} target={[960, 515]} hideSrcIcon={false} />
            <NetLabels f={f + 360} collapse={prog(f, 2, 54, (x) => x)} />
            <div style={{position: 'absolute', left: 960 - 300, top: 515 - 300, width: 600, height: 600, borderRadius: 300, background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(190,215,255,0.35) 35%, rgba(0,0,0,0) 70%)', opacity: Math.exp(-(((f - 52) / 7) ** 2)) * 0.9}} />
          </>
        ) : null}
        <Headline text="Опишите свою работу." from={80} to={134} top={790} />
        <Headline text="Остальное сделает Airlock." from={146} to={204} top={790} />
        <Wordmark from={206} top={770} />
      </Stage>
    </AbsoluteFill>
  );
};
