/**
 * The rule table behind the timetable. Every number names its source and how well it was checked,
 * using the team's wording: read (原文读过), paraphrased (转述), team (团队设定).
 */
import { sourceById, type Source } from '@/content/sources';

export type Verification = 'read' | 'paraphrased' | 'team';

export interface RuleRef {
  source: string;
  verification: Verification;
  /** What this source says, when a rule merges more than one. */
  says?: string;
}

export interface Rule {
  id: string;
  name: string;
  value: string;
  refs: RuleRef[];
}

type RefMap = Record<string, { verification: Verification; says?: string }>;

const make = (id: string, name: string, value: string, refs: RefMap): Rule => ({
  id,
  name,
  value,
  refs: Object.entries(refs).map(([source, r]) => ({ source, ...r })),
});

export const RULES = {
  'timing.highRisk': make('timing.highRisk', '排泄的高频时机', '晨起、睡前、午睡后、出笼后、饭后、饮水后、啃咬玩具后、室内玩耍后', {
    'akc-potty': { verification: 'read' },
  }),
  'timing.wake': make('timing.wake', '睡醒后排尿', '睡醒后半分钟内', {
    'dunbar-web': { verification: 'read' },
  }),
  'timing.mealWindow': make('timing.mealWindow', '饭后的高危时段', '饭后 15 到 30 分钟', {
    'data-notes': { verification: 'paraphrased', says: '多来自训练手册和媒体，不是实验数据' },
  }),
  'timing.bed': make('timing.bed', '睡前', '睡前带一次', {
    'akc-potty': { verification: 'read' },
  }),
  'sfspca.bladder': make('sfspca.bladder', '两次带去的间隔', '8 到 10 周每 1 小时；11 到 12 周每 2 小时；13 到 16 周每 3 小时；4 个月起每 4 小时', {
    'sfspca-handbook': { verification: 'read' },
  }),
  'sfspca.extend': make('sfspca.extend', '间隔怎么变长', '3 月龄起，每 1 到 2 周延长 30 分钟', {
    'sfspca-handbook': { verification: 'read' },
  }),
  'akc.bladderMax': make('akc.bladderMax', '憋尿上限（只用来看，不用来排提醒）', '月龄加 1 小时', {
    'akc-potty': { verification: 'read' },
    crate101: { verification: 'read' },
  }),
  'dunbar.wait': make('dunbar.wait', '带到厕所等多久', '3 分钟', {
    'dunbar-after': { verification: 'read' },
  }),
  'akc.retry': make('akc.retry', '没排怎么办', '回笼 10 到 15 分钟再带', {
    'akc-pad': { verification: 'read' },
  }),
  'sfspca.upgrade': make('sfspca.upgrade', '升阶门槛', '连续 14 到 21 天零失误，开放一个房间并密切看管', {
    'sfspca-handbook': { verification: 'read' },
  }),
  'dunbar.upgrade': make('dunbar.upgrade', '升阶门槛的另一个口径', '连续 3 个月零失误才开到两个房间', {
    'dunbar-web': { verification: 'read' },
  }),
  'sfspca.downgrade': make('sfspca.downgrade', '失误以后', '退回上一阶，至少 14 天以后再提议', {
    'sfspca-handbook': { verification: 'read' },
  }),
};

export type RuleId = keyof typeof RULES;

/** No source gives these. The app labels them as team settings wherever they appear. */
export const TEAM_PARAMS = {
  windowSpanMin: 30,
  minGapMin: 30,
  mealDelayMin: 15,
  mealWindowMin: 15,
  establishFromDay: 4,
  upgradeStreakDays: 14,
  downgradeWaitDays: 14,
} as const;

export const TEAM_RULE: Rule = {
  id: 'team.params',
  name: '团队设定的参数',
  value:
    '每个时段 30 分钟内有效；两段之间至少隔 30 分钟；饭后 15 分钟开始提醒，持续 15 分钟；第 4 天进建立期；连续 14 天零失误提议升阶；失误后 14 天内不再提议',
  refs: [{ source: 'corgi', verification: 'team', says: '门槛做成参数，默认值由团队定' }],
};

export type AnyRuleId = RuleId | 'team.params';

export function ruleOf(id: AnyRuleId): Rule {
  return id === 'team.params' ? TEAM_RULE : RULES[id];
}

/** The registry entries a rule cites, in order. Unknown ids are skipped. */
export function sourcesOfRule(id: AnyRuleId): Source[] {
  return ruleOf(id).refs.flatMap((r) => {
    const s = sourceById[r.source];
    return s ? [s] : [];
  });
}
