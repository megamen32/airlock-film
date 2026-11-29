import {Easing, interpolate} from 'remotion';

export const FPS = 30;
export const TOTAL = 3000;

export const C = {
  black: '#000000',
  white: '#FFFFFF',
  core: '#EAF2FF',
  steel: '#6F8FB8',
  ember: '#FF6A2B',
  sub: '#8A94A6',
};

export const TAGLINE = 'С одного рабочего места — на всю компанию.';

export const FONT = '"Inter Tight", "Inter", system-ui, sans-serif';

/** cubic-bezier(0.16, 1, 0.3, 1): the one easing of the film. */
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** eased progress of `f` between a and b, 0..1 */
export const prog = (f: number, a: number, b: number, e: (t: number) => number = ease) =>
  e(clamp01((f - a) / (b - a)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Scene table (global frames). Each scene is its own Sequence. */
export const SCENES = [
  {id: 'pain', from: 0, dur: 420},
  {id: 'ring', from: 420, dur: 240},
  {id: 'phrase', from: 660, dur: 300},
  {id: 'decompose', from: 960, dur: 480},
  {id: 'assemble', from: 1440, dur: 480},
  {id: 'done', from: 1920, dur: 420},
  {id: 'week', from: 2340, dur: 360},
  {id: 'finale', from: 2700, dur: 300},
] as const;

/** Text motion: in 22 frames, out 14 frames. */
export const TEXT_IN = 22;
export const TEXT_OUT = 14;

export const textMotion = (f: number, from: number, to: number) => {
  const tin = prog(f, from, from + TEXT_IN);
  const tout = prog(f, to, to + TEXT_OUT, (t) => t);
  const opacity = tin * (1 - tout);
  const blur = (1 - tin) * 12 + tout * 8;
  const y = (1 - tin) * 24;
  return {opacity, blur, y};
};

export const mix3 = (a: number[], b: number[], t: number) => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

export {interpolate};
