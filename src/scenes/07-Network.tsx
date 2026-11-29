import React from 'react';
import {AbsoluteFill, staticFile, useVideoConfig} from 'remotion';
import {CameraRig, SceneCanvas} from '../components/SceneCanvas';
import {ParticleField} from '../components/ParticleField';
import {Stage, useSceneFrame} from '../components/SceneContext';
import {Headline, SubLine} from '../components/Headline';
import {CompanyNet, NetLabels, srcPos} from '../components/CompanyNet';
import {FONT, TAGLINE, ease, easeInOut, lerp, prog, smooth} from '../style';

/** D″: three paths, then the Airlock path opens into the company network. */
const CX = [330, 960, 1590];
const COL_W = 540;
const COL_Y = 250;
const COL_H = 520;
const LABELS = ['Разработка силами IT', 'Подписка на чат-бота', 'Airlock'];
const SUMS = ['Месяцы. Один процесс.', 'Одно рабочее место.', 'Сотрудник сам. За день.'];
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь'];
const PHRASE = 'Хочу каждое утро знать, что не так с продажами';
const ICON_C: [number, number] = [CX[2], 610];

const Col: React.FC<{i: number; f: number; children: React.ReactNode; op: number}> = ({i, f, children, op}) => {
  const a = ease(prog(f, 6 + i * 10, 34 + i * 10));
  const live = i === 2;
  return (
    <div style={{position: 'absolute', left: CX[i] - COL_W / 2, top: COL_Y, width: COL_W, height: COL_H, opacity: a * op, transform: `translateY(${(1 - a) * 26}px)`, filter: `blur(${(1 - a) * 10 + (1 - op) * 10}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 30, overflow: 'hidden', background: live ? 'linear-gradient(180deg, rgba(30,38,56,0.84), rgba(9,12,19,0.9))' : 'linear-gradient(180deg, rgba(34,36,40,0.7), rgba(14,15,17,0.86))', border: live ? '2px solid rgba(190,215,255,0.34)' : '2px solid rgba(255,255,255,0.09)', boxShadow: live ? '0 0 90px rgba(120,165,235,0.3), inset 0 1px 0 rgba(255,255,255,0.2)' : 'inset 0 1px 0 rgba(255,255,255,0.06)'}}>{children}</div>
      <div style={{position: 'absolute', left: 0, width: COL_W, top: -62, textAlign: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 600, letterSpacing: '0.01em', color: live ? '#F2F6FF' : '#838A97', textShadow: live ? '0 0 24px rgba(150,190,255,0.6)' : undefined}}>{LABELS[i]}</div>
      <div style={{position: 'absolute', left: 0, width: COL_W, top: COL_H + 34, textAlign: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 500, letterSpacing: '-0.01em', color: live ? '#EAF2FF' : '#7C8390', opacity: smooth(92 + i * 12, 106 + i * 12, f), transform: `translateY(${(1 - smooth(92 + i * 12, 106 + i * 12, f)) * 10}px)`}}>{SUMS[i]}</div>
    </div>
  );
};

const Calendar: React.FC<{f: number}> = ({f}) => {
  const m = Math.min(5, Math.max(0, Math.floor((f - 26) / 14)));
  const u = prog(f, 26 + m * 14, 26 + m * 14 + 9);
  const flip = (k: number) => (k === m ? {opacity: u, y: (1 - u) * 36} : k === m - 1 ? {opacity: 1 - u, y: -u * 36} : null);
  const done = ease(prog(f, 112, 128));
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 36, top: 30, fontSize: 22, color: '#666D79'}}>ИИ-агент · план проекта</div>
      <div style={{position: 'absolute', left: 36, top: 66, width: 470, height: 90, overflow: 'hidden'}}>
        {MONTHS.map((n, k) => {
          const s = flip(k);
          if (!s) return null;
          return <div key={n} style={{position: 'absolute', left: 0, top: s.y, fontSize: 72, fontWeight: 600, letterSpacing: '-0.03em', color: '#9AA0AC', opacity: s.opacity}}>{n}</div>;
        })}
      </div>
      <div style={{position: 'absolute', left: 36, top: 180, display: 'grid', gridTemplateColumns: 'repeat(7, 54px)', gap: 10}}>
        {Array.from({length: 28}, (_, k) => (
          <div key={k} style={{height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.05)', opacity: 0.4 + 0.6 * (((k * 7 + m * 3) % 5) / 4)}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 36, top: 440, width: 468, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.08)'}}>
        <div style={{width: `${Math.min(100, ((f - 26) / 84) * 100)}%`, height: '100%', borderRadius: 3, background: '#6E7684'}} />
      </div>
      <div style={{position: 'absolute', left: 36 + 234 - 36, top: 452, width: 72, height: 56, opacity: done, transform: `scale(${0.7 + 0.3 * done})`}}>
        <img src={staticFile('icons/onec.png')} width={52} height={52} style={{borderRadius: 14, display: 'block', margin: '0 auto', filter: 'grayscale(0.2)', boxShadow: `0 0 ${30 * done}px rgba(200,215,240,0.5)`}} />
      </div>
    </div>
  );
};

const Seats: React.FC<{f: number}> = ({f}) => {
  const LIT = 5;
  const l = smooth(74, 86, f);
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 36, top: 30, fontSize: 22, color: '#666D79'}}>Лицензии · 12 рабочих мест</div>
      {Array.from({length: 12}, (_, k) => {
        const cx = 36 + 59 + (k % 4) * 116;
        const cy = 130 + 58 + Math.floor(k / 4) * 124;
        const a = ease(prog(f, 18 + k * 3, 36 + k * 3));
        const on = k === LIT ? l : 0;
        return (
          <div key={k} style={{position: 'absolute', left: cx - 44, top: cy - 44, width: 88, height: 88, borderRadius: 24, opacity: a, transform: `scale(${0.85 + 0.15 * a})`, background: on > 0 ? `rgba(255,255,255,${0.1 + 0.1 * on})` : 'rgba(255,255,255,0.05)', border: `1.5px solid rgba(255,255,255,${0.08 + 0.5 * on})`, boxShadow: on > 0 ? `0 0 ${50 * on}px rgba(210,225,250,${0.5 * on})` : undefined}}>
            <svg width={88} height={88} viewBox="0 0 88 88" fill="none" stroke={on > 0.5 ? '#FFFFFF' : '#5C6370'} strokeWidth={3} strokeLinecap="round">
              <circle cx={44} cy={34} r={11} />
              <path d="M22 66c2-13 11-18 22-18s20 5 22 18" />
            </svg>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, width: COL_W, top: 486, textAlign: 'center', fontSize: 21, color: '#666D79', opacity: smooth(80, 96, f)}}>остальные — без доступа</div>
    </div>
  );
};

const Phrase: React.FC<{f: number}> = ({f}) => {
  const n = Math.floor(PHRASE.length * prog(f, 30, 76, (t) => t));
  const ic = ease(prog(f, 90, 108));
  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 36, top: 30, fontSize: 22, color: '#8FA4C4'}}>Сотрудник описывает работу</div>
      <div style={{position: 'absolute', left: 30, top: 80, width: 480, padding: '18px 22px', borderRadius: 22, background: 'rgba(111,143,184,0.16)', border: '1.5px solid rgba(150,185,235,0.35)', fontSize: 28, lineHeight: 1.3, color: '#DCE8FA', minHeight: 110, opacity: smooth(22, 32, f)}}>
        {PHRASE.slice(0, n)}
        {n < PHRASE.length ? <span style={{display: 'inline-block', width: 2, height: 28, background: '#9DBBE8', marginLeft: 3, verticalAlign: -4}} /> : null}
      </div>
      <svg style={{position: 'absolute', left: COL_W / 2 - 20, top: 250, opacity: smooth(80, 92, f)}} width={40} height={60} viewBox="0 0 40 60" fill="none" stroke="#9DBBE8" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 4v46M8 38l12 12 12-12" />
      </svg>
      <div style={{position: 'absolute', left: 0, width: COL_W, top: 440, textAlign: 'center', fontSize: 22, color: '#8FA4C4', opacity: ic}}>Приложение готово</div>
    </div>
  );
};

export const Network: React.FC = () => {
  const f = useSceneFrame();
  const {height} = useVideoConfig();
  const t = (f + 2340) / 30;
  const op12 = 1 - smooth(132, 166, f);
  const op3 = 1 - smooth(140, 182, f);
  // the app icon of the Airlock column flies into the network and becomes the source node
  const ic = ease(prog(f, 90, 108));
  const fly = prog(f, 142, 198, easeInOut);
  const [sx, sy] = srcPos();
  const ix = lerp(ICON_C[0], sx, fly);
  const iy = lerp(ICON_C[1], sy, fly) - Math.sin(fly * Math.PI) * 60;
  const isz = lerp(124, 34, fly);
  const iconOp = ic * (f < 210 ? 1 : 0);
  return (
    <AbsoluteFill>
      <SceneCanvas bloom={0.6} radius={0.6} threshold={0.78}>
        <CameraRig pos={[0, 0.4, 14]} target={[0, 0, 0]} fov={35} />
        <ParticleField count={1300} seed={43} time={t} form={0} height={height} size={0.035} box={[24, 12, 26]} chaos={0.15} alpha={0.4} />
      </SceneCanvas>
      <Stage>
        <Col i={0} f={f} op={op12}><Calendar f={f} /></Col>
        <Col i={1} f={f} op={op12}><Seats f={f} /></Col>
        <Col i={2} f={f} op={op3}><Phrase f={f} /></Col>
        <CompanyNet f={f} hideSrcIcon={false} />
        <NetLabels f={f} />
        <div style={{position: 'absolute', left: ix - isz / 2, top: iy - isz / 2, width: isz, height: isz, opacity: iconOp, transform: `scale(${0.6 + 0.4 * ic})`}}>
          <img src={staticFile('icons/metrika.png')} width={isz} height={isz} style={{borderRadius: isz * 0.22, display: 'block', boxShadow: `0 0 ${60 * (1 - fly) + 20}px rgba(170,205,255,0.7)`}} />
        </div>
        <Headline text={TAGLINE} from={220} to={332} top={50} size={80} />
        <SubLine text="Без IT-отдела. Быстро и безопасно." from={270} to={336} top={142} size={38} color="#C6D0E2" />
      </Stage>
    </AbsoluteFill>
  );
};
