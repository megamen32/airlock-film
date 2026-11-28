import React, {useMemo} from 'react';
import {AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide} from 'three';
import {Glow} from './Glow';
import {Segs, boxEdges} from './Lines';
import {codeTexture, plateTexture, PlateVariant} from './NodeTexture';
import {lerp} from '../style';

export type V3 = [number, number, number];

export const bez = (a: V3, c: V3, b: V3, t: number): V3 => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]];
};

/** Radial layout: root in the middle, n nodes around an ellipse (clockwise from top-left). */
export const radialLayout = (n: number, rx = 6.6, ry = 3.0, cy = 0.9, start = 90 + 90 / (n > 6 ? 4 : 2)): V3[] =>
  Array.from({length: n}, (_, k) => {
    const a = ((start - (360 / n) * k) * Math.PI) / 180;
    return [Math.cos(a) * rx, cy + Math.sin(a) * ry, 0.7 * Math.sin(a * 2 + 0.6)] as V3;
  });

export const ROOT_POS: V3 = [0, 0.9, 0.35];

/** Flat additive ribbon in the XY plane (lines with real width + bloom). */
export const Ribbon: React.FC<{pts: V3[]; width?: number; color?: string; opacity?: number; draw?: number}> = ({
  pts,
  width = 0.05,
  color = '#BFD6FF',
  opacity = 0.6,
  draw = 1,
}) => {
  const geo = useMemo(() => {
    const g = new BufferGeometry();
    const pos: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * width * 0.5;
      const ny = (dx / l) * width * 0.5;
      const A: V3 = [a[0] + nx, a[1] + ny, a[2]];
      const B: V3 = [a[0] - nx, a[1] - ny, a[2]];
      const Cc: V3 = [b[0] + nx, b[1] + ny, b[2]];
      const D: V3 = [b[0] - nx, b[1] - ny, b[2]];
      pos.push(...A, ...B, ...Cc, ...B, ...D, ...Cc);
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    return g;
  }, [pts, width]);
  const segs = pts.length - 1;
  geo.setDrawRange(0, Math.max(0, Math.round(segs * draw)) * 6);
  if (draw <= 0.001 || opacity <= 0.002) return null;
  return (
    <mesh geometry={geo} renderOrder={0} frustumCulled={false}>
      <meshBasicMaterial color={color} transparent opacity={opacity} blending={AdditiveBlending} depthWrite={false} depthTest={false} side={DoubleSide} toneMapped={false} />
    </mesh>
  );
};

/** A root->node link: soft bezier ribbon + thin core, optional travelling lights. */
export const Link: React.FC<{a: V3; b: V3; draw: number; bend?: number; opacity?: number; flow?: number; phase?: number; color?: string}> = ({
  a,
  b,
  draw,
  bend = 0.5,
  opacity = 1,
  flow = 0,
  phase = 0,
  color = '#BFD6FF',
}) => {
  const c: V3 = useMemo(() => {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [mx - (dy / l) * bend, my + (dx / l) * bend, (a[2] + b[2]) / 2 - 0.1];
  }, [a[0], a[1], a[2], b[0], b[1], b[2], bend]);
  const pts = useMemo(() => Array.from({length: 41}, (_, i) => bez(a, c, b, i / 40)), [c, a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <>
      <Ribbon pts={pts} width={0.16} color={color} opacity={0.16 * opacity} draw={draw} />
      <Ribbon pts={pts} width={0.04} color="#EAF2FF" opacity={0.75 * opacity} draw={draw} />
      {flow > 0.01 && draw > 0.99
        ? [0, 1].map((j) => {
            const t = (phase + j * 0.5) % 1;
            return <Glow key={j} position={bez(a, c, b, t)} size={0.55} color="#EAF2FF" opacity={flow * Math.sin(t * Math.PI)} />;
          })
        : null}
    </>
  );
};

export type PlateProps = {
  label: string[] | string;
  sub?: string;
  w: number;
  h: number;
  pos: V3;
  appear?: number; // 0..1
  lit?: number; // 0..1 white
  hot?: number; // 0..1 ember wireframe state
  build?: number; // 0..1 ember fill progress
  flash?: number; // 0..1 flash glow (white)
  eflash?: number; // ember flash
  scale?: number;
  code?: number; // seed for the code strips
  codeT?: number; // frame for code scroll
  tile?: boolean;
  rot?: V3;
  labelSize?: number;
  icon?: string;
};

export const Plate: React.FC<PlateProps> = ({
  label,
  sub,
  w,
  h,
  pos,
  appear = 1,
  lit = 0,
  hot = 0,
  build = 0,
  flash = 0,
  eflash = 0,
  scale = 1,
  code = 0,
  codeT = 0,
  tile = false,
  rot = [0, 0, 0],
  labelSize,
  icon,
}) => {
  const tGlass = plateTexture(label, sub, w, h, tile ? 'tile' : 'glass', labelSize, icon);
  const tLit = plateTexture(label, sub, w, h, 'lit', labelSize, icon);
  const tDark = plateTexture(label, sub, w, h, 'litText', labelSize, icon);
  const tEmber = plateTexture(label, sub, w, h, 'ember', labelSize, icon);
  const ctex = useMemo(() => codeTexture(code), [code]);
  const edges = useMemo(() => boxEdges(w + 0.5, h + 0.5, 0.9), [w, h]);
  if (appear <= 0.002) return null;
  const s = scale * (0.9 + 0.1 * appear);
  const base = appear;
  const mat = (map: any, o: number) => (
    <meshBasicMaterial map={map} transparent opacity={o} blending={AdditiveBlending} depthWrite={false} depthTest={false} side={DoubleSide} toneMapped={false} />
  );
  ctex.offset.x = -codeT * 0.004;
  return (
    <group position={pos} scale={[s, s, s]} rotation={rot}>
      <mesh position={[0, 0, -0.03]} renderOrder={1}>
        <planeGeometry args={[w - 0.14, h - 0.14]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.94 * base} depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>
      <mesh renderOrder={2}>
        <planeGeometry args={[w, h]} />
        {mat(tGlass, base * (1 - lit) * (1 - hot))}
      </mesh>
      {lit > 0.001 ? (
        <mesh renderOrder={2} position={[0, 0, 0.01]}>
          <planeGeometry args={[w, h]} />
          {mat(tLit, base * lit)}
        </mesh>
      ) : null}
      {lit > 0.001 ? (
        <mesh renderOrder={3} position={[0, 0, 0.02]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tDark} transparent opacity={base * lit} depthWrite={false} depthTest={false} side={DoubleSide} toneMapped={false} />
        </mesh>
      ) : null}
      {hot > 0.001 ? (
        <>
          <mesh renderOrder={2} position={[0, 0, 0.01]}>
            <planeGeometry args={[w, h]} />
            {mat(tEmber, base * hot * (1 - lit))}
          </mesh>
          {/* ember fill sweeping across the plate */}
          <mesh renderOrder={2} position={[-(w * (1 - build)) / 2, 0, 0.02]}>
            <planeGeometry args={[w * build * 0.96, h * 0.82]} />
            <meshBasicMaterial color="#FF6A2B" transparent opacity={0.3 * hot * (1 - lit)} blending={AdditiveBlending} depthWrite={false} depthTest={false} toneMapped={false} />
          </mesh>
          <group rotation={[0.35, 0.5 * Math.sin(codeT * 0.03), 0]} scale={[1, 1, 1]}>
            <Segs pairs={edges} color="#FF6A2B" opacity={0.9 * hot * (1 - lit)} />
          </group>
          {/* code runs along the top and bottom edges */}
          {[h / 2 + 0.4, -h / 2 - 0.4].map((y, i) => (
            <mesh key={i} position={[0, y, 0.05]} renderOrder={3}>
              <planeGeometry args={[w + 0.5, 0.36]} />
              <meshBasicMaterial map={ctex} transparent opacity={0.95 * hot * (1 - lit)} blending={AdditiveBlending} depthWrite={false} depthTest={false} toneMapped={false} />
            </mesh>
          ))}
          <Glow position={[0, 0, 0.1]} size={w * 1.5} color="#FF6A2B" opacity={0.28 * hot * (1 - lit)} />
        </>
      ) : null}
      {lit > 0.001 ? <Glow position={[0, 0, 0.1]} size={w * 1.25} color="#BFD6FF" opacity={0.2 * lit * base} /> : null}
      {flash > 0.01 ? <Glow position={[0, 0, 0.12]} size={w * 1.7} color="#FFFFFF" opacity={flash * 0.5} /> : null}
      {eflash > 0.01 ? <Glow position={[0, 0, 0.12]} size={w * 1.9} color="#FF6A2B" opacity={eflash * 0.6} /> : null}
    </group>
  );
};

export const lerpV3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
