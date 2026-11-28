import {radialLayout, ROOT_POS, V3} from './Tree';

export const NODES: {label: string; icon: string; sub: string}[] = [
  {label: 'Метрика', icon: 'metrika', sub: 'трафик и заказы'},
  {label: 'Вордстат', icon: 'wordstat', sub: 'что ищут люди'},
  {label: 'Google Trends', icon: 'gtrends', sub: 'динамика спроса'},
  {label: 'Цены конкурентов', icon: 'prices', sub: 'рынок и акции'},
  {label: 'Таблицы', icon: 'excel', sub: 'сводные и выгрузки'},
  {label: 'Презентация', icon: 'powerpoint', sub: 'отчёт руководителю'},
  {label: 'Redmine', icon: 'redmine', sub: 'задачи команде'},
  {label: 'Dion', icon: 'dion', sub: 'сообщения и сводка'},
];
export const NODE_POS: V3[] = radialLayout(8);
export const ROOT_LABEL = ['«Хочу каждое утро знать, что не так', 'с продажами и что с этим делать»'];
export const NODE_W = 3.4;
export const NODE_H = 1.15;
export const ROOT_W = 6.6;
export const ROOT_H = 1.5;
export {ROOT_POS};

/** Camera used by every tree scene: orbit about the y axis around a target. */
export const orbit = (az: number, dist: number, ty = -0.15, lift = 0.5): {pos: V3; target: V3} => ({
  pos: [Math.sin(az) * dist, ty + lift, Math.cos(az) * dist],
  target: [0, ty, 0],
});
