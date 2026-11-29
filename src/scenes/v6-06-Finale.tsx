import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Company} from './v6-05-Scale';
import {BrandRing} from '../components/BrandRing';
import {Headline} from '../components/Headline';
import {Wordmark} from '../components/Wordmark';
import {smooth} from '../style';
export function Finale() {
  const f = useCurrentFrame(),
    collapse = smooth(0, 113, f);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, opacity: collapse}}>
        <BrandRing frame={f} final />
      </div>
      {collapse < 1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 1 - collapse,
            transform: `scale(${1 - 0.79 * collapse})`,
          }}
        >
          <Company frame={780} />
        </div>
      )}
      <Wordmark from={52} top={610} />
      <Headline
        from={120}
        to={226}
        top={842}
        size={62}
        text="Позвольте компании автоматизировать себя изнутри."
      />
      <Headline
        from={240}
        to={490}
        top={829}
        size={52}
        text={'Каждый сотрудник, автоматизируя свою работу,\nавтоматизирует работу всей организации.'}
      />
    </>
  );
}
