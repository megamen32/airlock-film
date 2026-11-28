import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Glow} from '../components/Glow';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline} from '../components/Headline';
import {Link, Plate, radialLayout, ROOT_POS} from '../components/Tree';
import {orbit} from '../components/treeData';
import {C, FONT, lerp, prog, smooth} from '../style';

export const JOBS = [
  {
    role: 'Тендерный отдел',
    phrase: ['«Найди тендеры под наш каталог', 'и посчитай маржу»'],
    nodes: [
      ['Площадки', 'где искать'],
      ['Каталог', 'наши товары'],
      ['Цены', 'закупка и рынок'],
      ['Таблица', 'маржа по лотам'],
      ['Redmine', 'задача на заявку'],
    ],
  },
  {
    role: 'Офис-менеджер',
    phrase: ['«Оформи командировку команды', 'по регламенту»'],
    nodes: [
      ['Регламент', 'правила компании'],
      ['Браузер', 'сам ходит по сайтам'],
      ['Билеты', 'туда и обратно'],
      ['Отели', 'в рамках лимита'],
      ['Dion', 'сообщение команде'],
    ],
  },
];
export const POS = radialLayout(5, 6.2, 3.0, 0.9, 90);
export const NW = 3.0;
export const NH = 1.0;

export const twoMoreCam = (loop: number, g: number) => orbit(loop === 0 ? lerp(-0.12, 0.1, g / 180) : lerp(0.12, -0.1, g / 180), lerp(18.6, 17.4, g / 180));

export const TwoMore: React.FC = () => {
  const frame = useSceneFrame();
  const {height} = useVideoConfig();
  const loop = frame < 180 ? 0 : 1;
  const g = frame - loop * 180;
  const job = JOBS[loop];
  const t = (frame + 2340) / 30;
  const m = smooth(0, 10, g) * (loop === 1 ? 1 : 1 - smooth(164, 178, g)); // the last loop carries into the finale
  const labelOp = smooth(0, 14, g) * (1 - smooth(164, 178, g));
  const cam = twoMoreCam(loop, g);
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.6} radius={0.6} threshold={0.78}>
        <CameraRig pos={cam.pos} target={cam.target} fov={35} />
        <ParticleField count={1400} seed={41} time={t} form={0} height={height} size={0.035} box={[24, 12, 26]} chaos={0.15} alpha={0.5} />
        <Glow position={[0, 0.9, -3]} size={18} color="#6F8FB8" opacity={0.14} />
        <Plate label={job.phrase} w={6.2} h={1.4} pos={ROOT_POS} appear={prog(g, 4, 22) * m} flash={g > 100 ? Math.exp(-(g - 100) / 8) * 0.6 * m : 0} />
        {job.nodes.map(([label, sub], i) => {
          const st = 14 + i * 7;
          const appear = prog(g, st, st + 18) * m;
          const litAt = 62 + i * 8;
          const lit = prog(g, litAt, litAt + 8);
          const flash = g > litAt ? Math.exp(-(g - litAt) / 7) * 0.8 * m : 0;
          return (
            <React.Fragment key={label}>
              <Link a={ROOT_POS} b={POS[i]} draw={prog(g, st - 4, st + 14)} opacity={m} bend={i % 2 ? 0.5 : -0.5} flow={0.9 * smooth(60, 100, g)} phase={(g * 0.01 + i * 0.2) % 1} />
              <Plate label={label} sub={sub} w={NW} h={NH} pos={POS[i]} appear={appear} lit={lit} flash={flash} />
            </React.Fragment>
          );
        })}
      </SceneCanvas>
      <Stage>
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: 1920,
            top: 54,
            textAlign: 'center',
            fontFamily: FONT,
            fontSize: 38,
            fontWeight: 500,
            letterSpacing: '0.01em',
            color: C.sub,
            opacity: labelOp,
            filter: `blur(${(1 - smooth(0, 14, g)) * 10}px)`,
          }}
        >
          {job.role}
        </div>
        <Headline text="Готово." from={112 + loop * 180} to={156 + loop * 180} size={132} top={800} />
      </Stage>
    </AbsoluteFill>
  );
};
