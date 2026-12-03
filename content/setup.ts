/**
 * Setup content (SETUP-01 to 04): what to buy, where things go, and how the pen changes by stage.
 * Draft until the team reviews it.
 */
import type { Stage } from '../src/domain/schema';

export interface SetupItem {
  id: string;
  label: string;
  group: 'basics' | 'care' | 'busy';
}

export const setupGroups = { basics: '基础', care: '护理', busy: '消耗脑力' } as const;

export const setupItems: SetupItem[] = [
  { id: 'food', label: '粮', group: 'basics' },
  { id: 'water', label: '水碗', group: 'basics' },
  { id: 'bedding', label: '床品', group: 'basics' },
  { id: 'crate', label: '笼子或围栏', group: 'basics' },
  { id: 'leash', label: '长绳和短绳', group: 'basics' },
  { id: 'collar', label: '项圈和 ID 牌', group: 'basics' },
  { id: 'harness', label: '胸背', group: 'basics' },
  { id: 'bags', label: '拾便袋', group: 'basics' },
  { id: 'pads', label: '尿垫', group: 'basics' },
  { id: 'toothbrush', label: '犬用牙刷牙膏', group: 'care' },
  { id: 'clippers', label: '指甲剪', group: 'care' },
  { id: 'shampoo', label: '洗毛液', group: 'care' },
  { id: 'comb', label: '梳子', group: 'care' },
  { id: 'deworm', label: '驱虫（问兽医）', group: 'care' },
  { id: 'kong', label: '塞了粮的漏食玩具', group: 'busy' },
  { id: 'puzzle', label: '益智玩具', group: 'busy' },
  { id: 'treats', label: '训练零食', group: 'busy' },
  { id: 'chew', label: '可以啃的咬胶', group: 'busy' },
];

export interface SetupPoint {
  text: string;
  sources: string[];
}

export const layoutPoints: SetupPoint[] = [
  { text: '选一块容易清洁、能围起来的地方：厨房、卫生间、洗衣房，或者围栏圈出的一角。', sources: ['sfspca-handbook'] },
  { text: '窝放一头，厕所放离窝最远的角落。', sources: ['sfspca-handbook', 'dunbar-before'] },
  { text: '围栏多出来的空间用空箱子填掉，让它只能在窝和厕所之间活动。', sources: ['trainer-yuki'] },
  { text: '食盆挂在侧边的栅栏上，远离厕所。', sources: ['design-doc'] },
  { text: '学习期间厕所的位置不挪。', sources: ['akc-pad'] },
];

export const stageSetup: Record<Stage, { text: string; sources: string[] }> = {
  preparation: {
    text: '围栏里只放窝、水和厕所。多出来的空间用空箱子填掉，学习期间厕所不挪。',
    sources: ['sfspca-handbook', 'trainer-yuki', 'akc-pad'],
  },
  observe: {
    text: '头三天保持最小的空间：只有窝、厕所和水。先照着节奏带它，同时记下它自己的规律。',
    sources: ['design-doc', 'dunbar-before'],
  },
  establish: {
    text: '空间先不变。重点转到按时带去，每次排对都奖励。',
    sources: ['design-doc'],
  },
  expand: {
    text: '可以多开一个房间。开着的时候要有人看着，一开始失误就回到上一步的空间。',
    sources: ['sfspca-handbook'],
  },
  consolidate: {
    text: '在家可以更放开。换了环境，先回到上一步的安排，再慢慢放。',
    sources: ['corgi'],
  },
};

export const workNote = {
  title: '上班时段',
  text: '上班前把围栏缩到只有厕所和窝。这段时间靠布置，不靠奖励：它会用厕所，但没有人给它零食。回家以后第一件事是带它去厕所，排对了就奖励。',
  sources: ['trainer-yuki', 'dunbar-after'],
};
