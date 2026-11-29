import React from 'react';
import {useVideoConfig} from 'remotion';
import {SceneCanvas, CameraRig} from './SceneCanvas';
import {RingPlane} from './RingPlane';
import {GlassPane} from './GlassPane';
import {usePaneTexture} from './useImageTexture';
import {smooth} from '../style';
export function BrandRing({
  frame,
  final = false,
  transfer = false,
}: {
  frame: number;
  final?: boolean;
  transfer?: boolean;
}) {
  const config = useVideoConfig();
  const renderScale = 0.76;
  const width = Math.round(config.width * renderScale);
  const form = final ? 1 : smooth(0, 90, frame),
    swell = Math.exp(-((frame - 90) ** 2) / 370),
    lift = final ? 0 : smooth(150, 218, frame);
  const tex = usePaneTexture('ui/inspection-v6.png');
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000'}}>
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 360,
          width,
          height: (width * 9) / 16,
          transform: `translate(-50%,-50%) scale(${(0.76 * 1920) / width})`,
        }}
      >
        <SceneCanvas renderScale={renderScale} bloom={0.55 + 0.46 * swell}>
          <CameraRig pos={[0, 3.7, 4.4]} target={[0, -0.65, 0]} fov={32} />
          <group scale={1 + 0.45 * lift}>
            <RingPlane
              time={frame / 30}
              intensity={form * (0.9 + 0.25 * swell)}
              form={form}
              core={form}
            />
          </group>
          {transfer && tex && (
            <GlassPane
              tex={tex}
              width={1.2 - 0.78 * lift}
              position={[0, 0.05 + 0.42 * lift, 0.08]}
              rotation={[-0.18, 0.15 * lift, 0]}
              opacity={smooth(150, 167, frame)}
            />
          )}
        </SceneCanvas>
      </div>
    </div>
  );
}
