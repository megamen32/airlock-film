import {radialLayout, ROOT_POS, V3} from './Tree';

export const NODES = [
  {label: 'Метрика', sub: 'трафик и заказы'},
  {label: 'Вордстат', sub: 'что ищут люди'},
  {label: 'Google Trends', sub: 'динамика спроса'},
  {label: 'Цены конкурентов', sub: 'рынок и акции'},
  {label: 'Таблицы', sub: 'сводные и выгрузки'},
  {label: 'Презентация', sub: 'отчёт руководителю'},
  {label: 'Redmine', sub: 'задачи команде'},
  {label: 'Dion', sub: 'сообщения и сводка'},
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
