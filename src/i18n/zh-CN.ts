/**
 * zh-CN is the source dictionary. Every key here must exist in en.ts as well
 * (tests/unit/i18n.test.ts checks it).
 */
const zhCN = {
  'tab.today': '今日',
  'tab.journey': 'Journey',
  'tab.kb': '知识库',
  'tab.dog': '我的狗',

  'today.title': '今天',
  'today.stage': (day: number) => `观察期 · 第 ${day} 天`,
  'today.windows': '今天的高危时段',

  'now.kind.meal': '饭后窗口',
  'now.unit.minutes': '分钟',
  'now.line.meal': '早饭后的高危时段。带它去尿垫，最多等 3 分钟。',
  'now.go': '现在带它去',

  'quick.wokeUp': '刚睡醒',
  'quick.played': '刚玩完',

  'window.wake': '晨起',
  'window.meal': '饭后',

  'log.ok': '尿对了',
  'log.miss': '尿错地方',
  'log.none': '没排',

  'result.ok': (time: string) => `尿对了 · ${time}`,

  'streak.label': (n: number) => `自报连续零失误 ${n} 天（未接传感器）`,
  /** Read out for the paw stamps. */
  'streak.spoken': (n: number) => `连续 ${n} 天`,

  'dog.language': '界面语言',
  'dog.languageHint': '内容正文只有中文。',

  'journey.placeholder': '路线图在下一步接入：如厕主线五个阶段的教案卡。',
  'kb.placeholder': '知识库在下一步接入：新手养狗攻略的浏览、搜索和冲突点。',
  'dog.placeholder': '档案、Setup 和设置在后面几步接入。',

  'notfound.title': '这一页不存在',
  'notfound.back': '回到首页',
} as const;

export type Message = string | ((...args: never[]) => string);

/** The shape every language fills in. zh-CN above is the reference. */
export type Dict = { [K in keyof typeof zhCN]: Message };
export type TKey = keyof Dict;

export default zhCN;
