import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {Poly, circlePts} from '../components/Lines';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {PhraseField, PHRASE, FIELD_Y} from '../components/PhraseField';
import {prog, smooth, easeInOut} from '../style';

export const TYPE_START = 74;
export const FRAMES_PER_CHAR = 2;
export const SEND_AT = 236;

export const Phrase: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 660) / 30;
  const chars = Math.max(0, Math.min(PHRASE.length, Math.floor((f - TYPE_START) / FRAMES_PER_CHAR)));
  const appear = prog(f, 6, 44);
  const caret = f > TYPE_START - 10 && f < SEND_AT ? (Math.floor(f / 15) % 2 === 0 ? 1 : 0.15) : 0;
  const pressK = f >= SEND_AT ? Math.exp(-((f - SEND_AT) / 9)) : 0;
  const press = f < SEND_AT ? 0 : Math.min(1, pressK * 1.2);
  const wave = f >= SEND_AT ? (f - SEND_AT) / 40 : -1;
  // the camera has just passed through the ring: light streaks away behind, then slow drift forward
  const warp = 1 - prog(f, 0, 70);
  const camZ = 12 - 0.8 * prog(f, 0, 300, (x) => x) - warp * 3;
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.95} threshold={0.4}>
        <CameraRig pos={[Math.sin(f / 300) * 0.4, 0.15, camZ]} target={[0, 0.3, 0]} fov={35} />
        <ParticleField count={1500} seed={31} time={t} form={0} height={height} size={0.04} box={[22, 11, 30]} chaos={0.15} alpha={0.6 + 0.4 * warp} center={[0, 0, 0]} />
        <Glow position={[0, 0.5, -3]} size={16} color="#6F8FB8" opacity={0.2 * smooth(10, 70, f) + 0.9 * warp * warp} />
        <Glow position={[0, 0.5, -2]} size={7} color="#BFD6FF" opacity={0.16 * smooth(30, 100, f) + 0.6 * warp + 0.25 * pressK} />
        {wave > 0 && wave < 1 ? (
          <group position={[0, 0.5, 0]}>
            <Poly points={circlePts(2 + wave * 14, 128)} loop color="#EAF2FF" opacity={(1 - wave) * 0.7} />
            <Poly points={circlePts(1.4 + wave * 10, 128)} loop color="#8FB0DE" opacity={(1 - wave) * 0.4} />
          </group>
        ) : null}
      </SceneCanvas>
      <Stage>
        <PhraseField
          chars={chars}
          appear={appear}
          press={press}
          caret={caret}
          caption="Директор интернет-магазина"
          drift={Math.sin(f / 60) * 3}
        />
      </Stage>
    </AbsoluteFill>
  );
};
void FIELD_Y;
void easeInOut;
