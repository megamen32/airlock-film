import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Office} from '../components/Person';
import {Headline} from '../components/Headline';
import {smooth} from '../style';
export function Problem() {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{opacity: 1 - smooth(280, 316, f)}}>
        <Office duplicate dasha={1 - 0.83 * smooth(180, 215, f)} />
        <div
          style={{
            position: 'absolute',
            left: 1220,
            top: 380,
            color: '#FF6A2B',
            fontSize: 76,
            opacity: 0.75 + 0.23 * Math.sin(f / 14),
          }}
        >
          =
        </div>
      </div>
      <Headline from={0} to={166} text="Одна автоматизация. Оплачена дважды." />
      <Headline from={180} to={285} text="А пользуются — единицы." />
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: smooth(285, 310, f)}} />
      <Headline
        from={300}
        to={436}
        top={475}
        size={64}
        text={
          'Как дать ИИ-приложение одного сотрудника всей компании —\nбезопасно, внутри вашей инфраструктуры?'
        }
      />
    </>
  );
}
