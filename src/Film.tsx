import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Stage} from './components/SceneContext';
import {GrainVignette} from './components/Overlay';
import {useFontReady} from './font';
import {SCENES, TOTAL, smooth} from './style';
import {Nikita} from './scenes/v6-01-Nikita';
import {Oleg} from './scenes/v6-02-Oleg';
import {Problem} from './scenes/v6-03-Problem';
import {Airlock} from './scenes/v6-04-Airlock';
import {Scale} from './scenes/v6-05-Scale';
import {Finale} from './scenes/v6-06-Finale';
import './v6.css';

const scenes = {
  nikita: Nikita,
  oleg: Oleg,
  problem: Problem,
  airlock: Airlock,
  scale: Scale,
  finale: Finale,
};
export function Film() {
  const f = useCurrentFrame(),
    ready = useFontReady();
  return (
    <AbsoluteFill className="film" style={{background: 'black'}}>
      {ready && (
        <AbsoluteFill style={{opacity: 1 - smooth(TOTAL - 30, TOTAL - 1, f)}}>
          <Stage>
            <div className="studio" />
            {SCENES.map((s) => {
              const Scene = scenes[s.id];
              return (
                <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
                  <Scene />
                </Sequence>
              );
            })}
          </Stage>
          {(f < 1950 || f >= 2010) && <GrainVignette />}
        </AbsoluteFill>
      )}
      <Audio src={staticFile('audio/score.wav')} />
    </AbsoluteFill>
  );
}
