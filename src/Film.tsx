import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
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
import {TwoMore} from './scenes/07-TwoMore';
import {Finale} from './scenes/08-Finale';

const COMPONENTS = [Pain, Ring, Phrase, Decompose, Assemble, Done, TwoMore, Finale];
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

export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const ready = useFontReady();
  const t1 = usePaneTexture('ui/workspace.png');
  const t2 = usePaneTexture('ui/chat.png');
  const t3 = usePaneTexture('ui/app.png');
  if (!ready || !t1 || !t2 || !t3) return <AbsoluteFill style={{background: '#000'}} />;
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
        <Flare at={2340} strength={0.5} width={8} />
        <Flare at={2520} strength={0.25} width={6} tint="#6F8FB8" />
        <Flare at={2700} strength={0.7} width={9} />
      </AbsoluteFill>
      <GrainVignette />
    </AbsoluteFill>
  );
};
