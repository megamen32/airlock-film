import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {useIconsReady} from './components/icons';
import {useFontReady} from './font';
import {usePaneTexture} from './components/useImageTexture';
import {SCENES, smooth} from './style';
import {SceneProvider} from './components/SceneContext';
import {Flare, GrainVignette} from './components/Overlay';
import {Pain} from './scenes/01-Pain';
import {Ring} from './scenes/02-Ring';
import {Phrase} from './scenes/03-Phrase';
import {Decompose} from './scenes/04-Decompose';
import {Assemble} from './scenes/05-Assemble';
import {Done} from './scenes/06-Done';
import {Parallel} from './scenes/07-Parallel';
import {Finale} from './scenes/08-Finale';

const COMPONENTS = [Pain, Ring, Phrase, Decompose, Assemble, Done, Parallel, Finale];
const PRE = 14;
const POST = 14;

const Layer: React.FC<{i: number}> = ({i}) => {
  const frame = useCurrentFrame(); // relative to the sequence
  const s = SCENES[i];
  const pre = i === 0 ? 0 : PRE;
  const post = i === SCENES.length - 1 ? 0 : POST;
  const local = frame - pre;
  const fin = i === 0 ? 1 : smooth(-PRE, 8, local);
  const fout = i === SCENES.length - 1 ? 1 : 1 - smooth(s.dur - 4, s.dur + post, local);
  const Comp = COMPONENTS[i];
  void post;
  return (
    <SceneProvider value={{pre}}>
      <AbsoluteFill style={{background: '#000', mixBlendMode: 'screen', opacity: fin * fout}}>
        <Comp />
      </AbsoluteFill>
    </SceneProvider>
  );
};

/** The score is optional while iterating: the film still renders if public/audio/score.wav is not there yet. */
const useHasScore = () => {
  const [has, setHas] = useState(false);
  useEffect(() => {
    const h = delayRender('score probe');
    fetch(staticFile('audio/score.wav'), {method: 'HEAD'})
      .then((r) => setHas(r.ok))
      .catch(() => setHas(false))
      .finally(() => continueRender(h));
  }, []);
  return has;
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const icons = useIconsReady();
  const hasScore = useHasScore();
  const t1 = usePaneTexture('ui/web-metrika.png');
  const t2 = usePaneTexture('ui/web-trends.png');
  const t3 = usePaneTexture('ui/web-wordstat.png');
  if (!ready || !icons || !t1 || !t2 || !t3) return <AbsoluteFill style={{background: '#000'}} />;
  // final fade to black over the last 30 frames
  const endFade = 1 - smooth(2970, 3000, frame);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: endFade}}>
        {SCENES.map((s, i) => {
          const pre = i === 0 ? 0 : PRE;
          const post = i === SCENES.length - 1 ? 0 : POST;
          return (
            <Sequence key={s.id} from={s.from - pre} durationInFrames={s.dur + pre + post} name={s.id}>
              <Layer i={i} />
            </Sequence>
          );
        })}
        <Flare at={420} strength={0.55} width={7} />
        <Flare at={660} strength={1.0} width={11} />
        <Flare at={1440} strength={0.3} width={7} tint="#6F8FB8" />
        <Flare at={1920} strength={0.8} width={9} />
        <Flare at={2340} strength={0.45} width={8} />
        <Flare at={2700} strength={0.7} width={9} />
      </AbsoluteFill>
      <GrainVignette />
      {hasScore ? <Audio src={staticFile('audio/score.wav')} /> : null}
    </AbsoluteFill>
  );
};
