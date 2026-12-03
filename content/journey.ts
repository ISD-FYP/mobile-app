/**
 * Journey lessons. One lesson is one tile on the path.
 *
 * Main path: five units that follow the housetraining stages. Side tracks: six topics with two
 * lessons each, each lesson opening a knowledge-base module.
 *
 * Every lesson is a draft until the team reviews it (`status`). Numbers in a pass criterion that
 * no source gives are marked `passIsTeamDefault`.
 */
import type { GlyphName } from '@/theme/components/icons';

import type { Stage } from '../src/domain/schema';

export type TrackId = 'main' | 'social' | 'alone' | 'bite' | 'cues' | 'care' | 'leash';
export type UnitFill = 'peach' | 'sagePale' | 'puppy' | 'apricot' | 'salmon';

export interface Unit {
  id: string;
  track: TrackId;
  title: string;
  /** When this unit happens, shown on the unit header. */
  when: string;
  blurb: string;
  /** The plan stage that unlocks check-off for this unit. Only the main path is gated. */
  stage: Stage;
  fill: UnitFill;
}

export interface Lesson {
  id: string;
  track: TrackId;
  unit: string;
  title: string;
  icon: GlyphName;
  goal: string;
  steps: string[];
  reward?: string;
  pass: string;
  passIsTeamDefault?: boolean;
  /** Knowledge-base cards to read next. */
  read: string[];
  sources: { id: string; note?: string }[];
  caution?: string;
  status: 'draft' | 'reviewed';
}

export const units: Unit[] = [
  {
    id: 'u-prep',
    track: 'main',
    title: '到家前',
    when: '接它回家之前',
    blurb: '狗到家之前把角落布置好。头几周限制得合理，以后能给的自由才多。',
    stage: 'preparation',
    fill: 'peach',
  },
  {
    id: 'u-observe',
    track: 'main',
    title: '观察期',
    when: '到家第 1 到 3 天',
    blurb: '先照着通用的节奏带它，同时记下它自己的规律。',
    stage: 'observe',
    fill: 'sagePale',
  },
  {
    id: 'u-establish',
    track: 'main',
    title: '建立期',
    when: '第 4 天起',
    blurb: '主动训练：在高危时机带它，每次排对都奖励。',
    stage: 'establish',
    fill: 'puppy',
  },
  {
    id: 'u-expand',
    track: 'main',
    title: '扩区期',
    when: '连续零失误达标以后',
    blurb: '一点一点给它自由。给得太快，会退回去。',
    stage: 'expand',
    fill: 'apricot',
  },
  {
    id: 'u-consolidate',
    track: 'main',
    title: '巩固期',
    when: '它稳定去对的地方以后',
    blurb: '把学会的东西带到户外和新环境里。',
    stage: 'consolidate',
    fill: 'salmon',
  },
  { id: 'u-social', track: 'social', title: '疫苗期与社会化', when: '头三个月最要紧', blurb: '疫苗没打完，也能安全地见世面。', stage: 'preparation', fill: 'sagePale' },
  { id: 'u-alone', track: 'alone', title: '笼内与独处', when: '从到家第一周开始', blurb: '笼子是它短期的休息处。独处能力从人在家时练起。', stage: 'preparation', fill: 'puppy' },
  { id: 'u-bite', track: 'bite', title: '啃咬抑制', when: '换牙前后', blurb: '先教咬得轻，再教牙齿不碰人，顺序不能反。', stage: 'preparation', fill: 'peach' },
  { id: 'u-cues', track: 'cues', title: '基础口令', when: '8 周龄就可以开始', blurb: '每次 5 到 10 分钟，在做得好的那一下结束。', stage: 'preparation', fill: 'apricot' },
  { id: 'u-care', track: 'care', title: '身体护理', when: '越早开始越好', blurb: '先碰，后给零食。', stage: 'preparation', fill: 'sagePale' },
  { id: 'u-leash', track: 'leash', title: '松绳随行', when: '疫苗后出门前后', blurb: '绳子一松才走，一拉就停。', stage: 'preparation', fill: 'puppy' },
];

const draft = { status: 'draft' } as const;

export const lessons: Lesson[] = [
  // ---- main path: 到家前 ----
  {
    ...draft, id: 'm01', track: 'main', unit: 'u-prep', title: '布置好它的角落', icon: 'house',
    goal: '在它到家之前，把围栏里安排成窝、水、厕所三样都在，厕所离窝最远。',
    steps: [
      '选一块容易清洁、能围起来的地方，比如厨房、卫生间、洗衣房，或者围栏圈出的一角。',
      '窝放在一头，厕所放在离窝最远的角落。学习期间厕所的位置不挪。',
      '围栏里多出来的空间用空箱子填掉，让它只能在窝和厕所之间活动。',
      '食盆挂在侧边的栅栏上，远离厕所。',
    ],
    pass: '围栏里只有窝、水和厕所，多余的地面已经填掉。',
    read: ['kb.timeline.before', 'kb.module.crate'],
    sources: [
      { id: 'sfspca-handbook', note: '长期限制区放床、水和厕所，厕所离床最远' },
      { id: 'dunbar-before', note: '限制区里放狗厕所和床' },
      { id: 'akc-pad', note: '学习期间尿垫的位置不挪' },
      { id: 'trainer-yuki', note: '围栏缩到只有厕所和窝，多余空间用空箱子填' },
      { id: 'design-doc', note: '参考布置：食盆挂侧边栅栏，远离尿垫' },
    ],
    caution: '训犬师的看法是，东西怎么摆在还没有系统训练时才有用。训练的核心是让它认得狗厕所。',
  },
  {
    ...draft, id: 'm02', track: 'main', unit: 'u-prep', title: '备齐装备', icon: 'box',
    goal: '把它要用的东西先买齐，到家那天不用临时出门。',
    steps: [
      '基础：粮、水碗、床品、笼子或围栏、长绳和短绳、项圈加 ID 牌、胸背、拾便袋、尿垫。',
      '护理：犬用牙刷牙膏、指甲剪、洗毛液、梳子。驱虫的问题问兽医。',
      '消耗脑力：漏食玩具、益智玩具、训练零食、可以啃的咬胶。',
    ],
    pass: '清单上的东西都到位。可以打开「布置清单」逐项打勾。',
    read: ['kb.timeline.before'],
    sources: [{ id: 'sfspca-handbook' }],
  },

  // ---- main path: 观察期 ----
  {
    ...draft, id: 'm03', track: 'main', unit: 'u-observe', title: '到家的第一个小时', icon: 'door',
    goal: '让它平平安安到家，第一泡尿就尿在对的地方。',
    steps: [
      '先带它去排泄，选一个没有别的狗用过的地方。疫苗没打完之前都这样选点。',
      '牵着绳带它认识家，包括围栏那一块。',
      '给它一个塞了粮的漏食玩具，把它单独留在围栏里 5 分钟左右。',
      '它哼唧或叫的话，等它安静满 10 秒再回应。',
    ],
    pass: '它到家后的第一次排泄在厕所，并且进过围栏。',
    read: ['kb.timeline.first-hour', 'kb.timeline.day-one'],
    sources: [{ id: 'sfspca-handbook' }],
  },
  {
    ...draft, id: 'm04', track: 'main', unit: 'u-observe', title: '认识它的排泄信号', icon: 'eye',
    goal: '一看到它要排泄的动作，就马上带它去厕所。',
    steps: [
      '留意这几种表现：嗅地面、转圈、突然停下玩耍、哼唧或抓门、坐立不安。',
      '看到就立刻带它去厕所。提前带，比事后纠正有用。',
    ],
    pass: '你能说出至少三种排泄前的表现，并且真的看到过一次。',
    read: ['kb.module.housetraining'],
    sources: [{ id: 'akc-potty' }],
  },
  {
    ...draft, id: 'm05', track: 'main', unit: 'u-observe', title: '第一次带它去尿垫', icon: 'paw',
    goal: '带它去厕所，排对了马上奖励。',
    steps: [
      '把它带到尿垫上，最多等 3 分钟。',
      '排的时候，平静地说一句固定的口令。',
      '一排完就夸它、给零食。零食提前放在尿垫旁边，不要排完了才去柜子里拿。',
      '没排的话，先不给它自由玩耍，10 到 15 分钟后再带一次。',
    ],
    reward: '排泄一结束就给，越快越好。',
    pass: '它在尿垫上排过一次，并且当场拿到了奖励。',
    read: ['kb.module.housetraining'],
    sources: [
      { id: 'akc-pad', note: '零食提前备在尿垫旁，排完立即奖励；没排就回笼 10 到 15 分钟' },
      { id: 'dunbar-after', note: '带到厕所点给 3 分钟' },
    ],
    caution: '团队材料里出现过「排完 1 到 3 秒内给零食」的说法。原文里没有核到这个秒数，AKC 的写法是立即。',
  },
  {
    ...draft, id: 'm06', track: 'main', unit: 'u-observe', title: '记下它的规律', icon: 'clipboard',
    goal: '知道它一般什么时候排，提醒才踩得准。',
    steps: [
      '每次带它去之后，在「今日」页点一下结果：尿对了、尿错地方，或者没排。',
      '刚睡醒、刚玩完这类计划外的时机，也点一下上面的快捷按钮。',
      '过几天回来看记录：饭后多久排，睡醒多久排。',
    ],
    pass: '连续记满 3 天。',
    passIsTeamDefault: true,
    read: ['kb.module.housetraining'],
    sources: [
      { id: 'fidosavvy', note: '每只狗不一样，观察几天就能摸到它的规律' },
      { id: 'corgi', note: '没有能直接套用的排泄预测模型，要从这只狗自己的记录里学' },
    ],
  },
  {
    ...draft, id: 'm07', track: 'main', unit: 'u-observe', title: '第一晚', icon: 'moon',
    goal: '让它第一晚安稳度过，夜里的排泄也有人管。',
    steps: [
      '睡前带它排一次，再进笼或回围栏，给它一个咬胶。',
      '笼子先放在卧室或走廊，能听到它叫的地方。',
      '头几晚哼唧是正常的，它刚离开同窝的伙伴。',
      '8 到 10 周的幼犬夜里通常要起 1 到 2 次排泄，听到它醒就带去。',
      '它哼唧时先分辨是想出来还是要排泄。持续几分钟以上，就用排泄口令试一下，有反应就带出去。',
    ],
    pass: '第一晚过完，夜里带它排过，并且记下了次数。',
    read: ['kb.timeline.week-one', 'kb.module.crate', 'kb.conflict.2'],
    sources: [
      { id: 'sfspca-handbook', note: '睡前排一次，笼子先放卧室或走廊' },
      { id: 'crate101', note: '哼唧时先分辨是要出来还是要排泄' },
      { id: 'fidosavvy', note: '8 到 10 周夜里起 1 到 2 次' },
    ],
  },

  // ---- main path: 建立期 ----
  {
    ...draft, id: 'm08', track: 'main', unit: 'u-establish', title: '一天带几次', icon: 'clock',
    goal: '在它最可能排泄的时机带它，不等它尿错了再说。',
    steps: [
      '四个高频时机要带：刚睡醒、吃完饭后、玩过之后、睡前。',
      '两次带去之间隔多久看月龄。「今日」页已经按它的月龄排好了。',
      '3 月龄起，每过一到两周，可以把间隔延长 30 分钟。',
    ],
    pass: '这一天「今日」页里的时段都带过了，并且有记录。',
    read: ['kb.module.housetraining', 'kb.conflict.4'],
    sources: [
      { id: 'akc-potty', note: '排泄高频时机' },
      { id: 'sfspca-handbook', note: '按月龄的分段表；间隔每 1 到 2 周延长半小时' },
    ],
    caution: '憋尿时长有两套口径。「月龄加 1 小时」是生理上限，训练时按更短的节奏带。见冲突点 4。',
  },
  {
    ...draft, id: 'm09', track: 'main', unit: 'u-establish', title: '排泄口令', icon: 'bubble',
    goal: '让一句话和「在厕所排泄」连起来，换了环境也能用。',
    steps: [
      '选一个固定的短语，比如「去尿垫」，全家用同一句。',
      '它在正确的地方开始排泄时，平静地说这句话。',
      '排完马上夸奖、给零食。',
      '重复的次数够了以后，到了新环境说这句话，它就知道该在这里排。',
    ],
    reward: '口令在开始排泄时说，奖励在排完时给。',
    pass: '连续一周，每次排泄都说口令，并且都给了奖励。',
    passIsTeamDefault: true,
    read: ['kb.module.housetraining'],
    sources: [
      { id: 'akc-potty', note: '口令在正确位置开始排泄时说，配对足够后能在新环境引发' },
      { id: 'tw-moa', note: '完成的瞬间给食物奖励' },
    ],
  },
  {
    ...draft, id: 'm10', track: 'main', unit: 'u-establish', title: '带去了没排怎么办', icon: 'timer',
    goal: '它不在厕所排的时候，不让它在别处得到自由。',
    steps: [
      '在尿垫上等满 3 分钟还没排，就把它放回笼子或围栏，不给自由玩耍。',
      '过 10 到 15 分钟再带去一次。',
      '就这样循环，直到它排了为止。排了照常奖励。',
    ],
    pass: '遇到没排的情况，你没有放它去玩，而是隔了一会儿又带了一次。',
    read: ['kb.module.housetraining'],
    sources: [
      { id: 'akc-pad', note: '没排回笼 10 到 15 分钟再试' },
      { id: 'dunbar-after', note: '3 分钟的窗口' },
    ],
  },
  {
    ...draft, id: 'm11', track: 'main', unit: 'u-establish', title: '走错地方了怎么办', icon: 'droplet',
    goal: '失误处理得当，它才不会学会躲着你排泄。',
    steps: [
      '当场看到它在错的地方排：平静地打断，比如轻拍一下手。不吓它，也不骂它。马上把它带到厕所，在那里排完就照常奖励。',
      '事后才发现：不反应，也不训话。它连不上你的反应和几分钟前的事。',
      '所有尿错的地方用酶清洁剂彻底除味。残留的气味会把它引回同一个位置。',
      '然后想一想，刚才是不是有一段没看着的时间。有就收紧看管。',
    ],
    pass: '每一次失误都清理干净了，并且在「今日」页点过「尿错地方」。',
    read: ['kb.module.housetraining', 'kb.conflict.agree'],
    sources: [
      { id: 'akc-potty', note: '当场中断并带回正确地点；事后不惩罚；酶清洁剂' },
      { id: 'sfspca-handbook' },
    ],
    caution: '惩罚的后果是教出一只躲着人排泄的狗。所有来源在这一点上一致。',
  },
  {
    ...draft, id: 'm12', track: 'main', unit: 'u-establish', title: '独处的第一步', icon: 'crate',
    goal: '从「人在家的独处」练起，以后出门它才不慌。',
    steps: [
      '在家的时候把它放在笼子或围栏里，给它一个塞了粮的玩具。你去别的房间，从几分钟到半小时。',
      '每天练 3 到 4 次，每次 5 分钟左右。挑它放松的时候，不要紧挨着真的出门。',
      '它能安静待 30 分钟以后，可以短时间出门一次。',
    ],
    pass: '你出门取个信的工夫，它能安静待着。',
    read: ['kb.module.alone', 'kb.module.crate'],
    sources: [
      { id: 'sfspca-handbook', note: '独处能力从人在家的独处练起' },
      { id: 'sfspca-alone', note: '独处游戏的节奏' },
    ],
  },

  // ---- main path: 扩区期 ----
  {
    ...draft, id: 'm13', track: 'main', unit: 'u-expand', title: '开一个房间', icon: 'expand',
    goal: '活动范围变大以后，它仍然去对的地方。',
    steps: [
      '连续 14 天以上没有失误，就可以多开一个房间。开的时候要有人看着。',
      '在 App 里确认升阶。区域变大了，记录照常记。',
      '自由要慢慢给。一放开就失误，说明给得太快，回到上一步的空间。',
    ],
    pass: '新房间开放后第一周没有失误。',
    passIsTeamDefault: true,
    read: ['kb.module.housetraining'],
    sources: [
      { id: 'sfspca-handbook', note: '2 到 3 周零失误后开一个房间，并密切看管' },
      { id: 'dunbar-web', note: '另一个口径：3 个月零失误' },
      { id: 'corgi', note: '门槛做成参数，默认 14 天' },
    ],
    caution: '升阶门槛两份原文差得很远。SF SPCA 是 2 到 3 周，Dunbar 是 3 个月。App 默认 14 天，这个数团队还要定。',
  },
  {
    ...draft, id: 'm14', track: 'main', unit: 'u-expand', title: '拉长间隔', icon: 'calendar',
    goal: '带去的间隔跟着月龄慢慢变长。',
    steps: [
      '3 月龄起，每过一到两周，把两次带去的间隔加 30 分钟。',
      '间隔变了以后多看几天记录。失误变多，就退回原来的间隔。',
    ],
    pass: '间隔延长以后两周里没有失误。',
    passIsTeamDefault: true,
    read: ['kb.module.housetraining'],
    sources: [{ id: 'sfspca-handbook', note: '排泄间隔每 1 到 2 周延长半小时；开始失误就退回' }],
  },
  {
    ...draft, id: 'm15', track: 'main', unit: 'u-expand', title: '上班时段怎么办', icon: 'briefcase',
    goal: '你不在家的那几个小时里，它只能尿在对的地方。',
    steps: [
      '上班前把围栏缩到只有厕所和窝，多出来的空间用空箱子填上。',
      '上班这段时间靠布置，不靠奖励。它会用厕所，但没有人给它零食。',
      '有条件的话，中午请家人或上门的人来带一次。',
      '回家以后第一件事是带它去厕所，排对了就奖励。',
    ],
    pass: '你上班的时段里，它都尿在厕所。',
    read: ['kb.module.crate', 'kb.module.housetraining'],
    sources: [
      { id: 'trainer-yuki', note: '上班的八九个小时幼犬一定会排泄，靠空间管理' },
      { id: 'dunbar-after', note: '不在家时用长期限制区：厕所、床、水、塞食玩具' },
      { id: 'dunbar-web', note: '不在家时狗会用厕所，但不会因此被奖励' },
      { id: 'fpk9', note: '上班族版把带去压缩成早晚加午休三段' },
    ],
    caution: '训犬师说，上班时段的错误排泄对训练效果影响很大。',
  },
  {
    ...draft, id: 'm16', track: 'main', unit: 'u-expand', title: '奖励慢慢减少', icon: 'treat',
    goal: '学会以后不再每次都给零食，行为也不会消失。',
    steps: [
      '建立期，每次排对都给。',
      '稳定以后慢慢减少。可以先只夸不给零食，也可以改成有时给、有时不给。',
      '不要突然全停。突然断掉奖励，行为会消退。',
    ],
    pass: '减少零食以后两周里，它照样去对的地方。',
    passIsTeamDefault: true,
    read: ['kb.module.cues', 'kb.conflict.agree'],
    sources: [
      { id: 'wdj-fade', note: '从每次给过渡到随机给，突然断奖会消退' },
      { id: 'sfspca-handbook', note: '可以只夸不给零食' },
    ],
    caution: '减到什么比例，三份原文没有一致的数字。',
  },

  // ---- main path: 巩固期 ----
  {
    ...draft, id: 'm17', track: 'main', unit: 'u-consolidate', title: '从尿垫到户外', icon: 'tree',
    goal: '疫苗打完以后，把排泄地点从尿垫搬到户外。',
    steps: [
      '先教会排泄口令。',
      '尿垫每天往门边挪一小段。',
      '挪到门外以后，再逐步把尿垫剪小，直到它直接在地面排。',
    ],
    pass: '不用尿垫，它也在户外的固定地点排。',
    read: ['kb.module.housetraining'],
    sources: [{ id: 'akc-pad', note: '尿垫到户外的迁移四步' }],
  },
  {
    ...draft, id: 'm18', track: 'main', unit: 'u-consolidate', title: '换了环境以后', icon: 'truck',
    goal: '搬家或者换了照看它的人以后，确认它还做得到。',
    steps: [
      '环境变了以后，头几天回到之前的看管方式，多带几次。',
      '做不到了，就退回上一步的空间安排，重新带几天。',
    ],
    pass: '新环境里一周没有失误。',
    passIsTeamDefault: true,
    read: ['kb.module.housetraining'],
    sources: [
      { id: 'sfspca-soiling', note: '换了环境的狗也可能「忘掉」' },
      { id: 'corgi', note: '维持检查：地点、照护人或环境变化后，狗是否仍然做得到' },
    ],
    caution: '「搬家后要回退重训一两周」这个说法，原文里没有找到，所以这里不给天数。',
  },
  {
    ...draft, id: 'm19', track: 'main', unit: 'u-consolidate', title: '什么时候找专业人士', icon: 'plus',
    goal: '分清哪些情况靠自己，哪些要先看兽医或者找训犬师。',
    steps: [
      '已经学会的狗突然开始在家里排泄，第一步是看兽医，排除尿路感染这类原因。',
      '只在你不在家时出问题，多半和独处有关，从独处训练入手。',
      '总在同一个位置出错：先把那里彻底除味，或者换一种尿垫。',
      '多周没有进展，兽医也排除了身体问题，就带着记录去找训犬师。',
    ],
    pass: '上面四种情况，你都知道分别该做什么。',
    read: ['kb.module.housetraining', 'kb.module.faq'],
    sources: [
      { id: 'sfspca-soiling', note: '室内排泄的六类成因' },
      { id: 'flow', note: '异常分流图' },
    ],
  },

  // ---- side track: 疫苗期与社会化 ----
  {
    ...draft, id: 's-social-1', track: 'social', unit: 'u-social', title: '疫苗期哪些地方能去', icon: 'shield',
    goal: '疫苗没打完之前，既保护它，又不耽误社会化。',
    steps: [
      '首针之前只在家社会化：访客、各种声音、不同的地面、坐车游戏。',
      '外出一律抱着或用推车。落地只选没有别的狗排泄过的干净地方。',
      '终针后一到两周，狗公园、海滩这类犬只多的地方才解禁。',
    ],
    pass: '你知道它现在能去哪里，不能去哪里。',
    read: ['kb.timeline.vaccines'],
    sources: [
      { id: 'sfspca-handbook', note: '按疫苗节点切分的安全社会化' },
      { id: 'avsab', note: '疫苗未完成也要在安全前提下抓紧社会化' },
    ],
    caution: '幼犬班的疫苗门槛，两份来源不一样。见冲突点 3。',
  },
  {
    ...draft, id: 's-social-2', track: 'social', unit: 'u-social', title: '每天一个新的正面经验', icon: 'people',
    goal: '12 周龄前多见人、见动物、见场景，每一次都是好的体验。',
    steps: [
      '每天安排一个新的正面经验。它觉得好玩才算数。害怕、退缩、回避，就是过载了。',
      '不强迫互动。它怕的东西先拉开距离，让远处的人抛零食，再慢慢靠近。',
      '每天做几次触摸练习，先碰再给零食：握爪、看耳朵、翻嘴唇看牙、抱起来。',
    ],
    pass: '这一周它接触过新的声音、新的地面和陌生人，过程是放松的。',
    passIsTeamDefault: true,
    read: ['kb.module.socialization'],
    sources: [
      { id: 'sfspca-handbook', note: '场景清单和触摸练习' },
      { id: 'avsab', note: '3 到 12 周是接受度最高的窗口' },
    ],
  },

  // ---- side track: 笼内与独处 ----
  {
    ...draft, id: 's-alone-1', track: 'alone', unit: 'u-alone', title: '笼内训练四步', icon: 'crate',
    goal: '让它把笼子当成能安心休息的地方。',
    steps: [
      '介绍笼子：门拆掉，或者一直敞开。零食从笼外一点点往里抛，不强迫它进去。',
      '笼内喂饭：食盆一步步往里推。能站在里面吃饭以后开始关门，第一顿吃完立刻打开，之后每次多关几分钟。',
      '拉长时间：关上门以后先在旁边坐几分钟，再离开视线几分钟，回来再放。能安静待 30 分钟，就可以短时间外出。',
      '外出和过夜：出门前 5 到 20 分钟内的某个时间点进笼，每次不一样。',
    ],
    pass: '它能在关着门的笼子里安静待 30 分钟。',
    read: ['kb.module.crate'],
    sources: [{ id: 'crate101', note: '笼内训练四步法' }],
  },
  {
    ...draft, id: 's-alone-2', track: 'alone', unit: 'u-alone', title: '独处游戏', icon: 'door',
    goal: '出门这件事变成平常事，它不把离别当大事。',
    steps: [
      '每次 5 分钟，每天 3 到 4 次。挑它放松的时候练，不要紧挨着真的出门。',
      '让它坐着，前方放 4 颗零食。你出门关门的同时说释放词，让它去吃。',
      '关门的时间从 10 秒、20 秒开始，一点点加。能短时间关门离开以后，再给它一个塞食玩具。',
      '告别要平静、简短。',
    ],
    pass: '你拿钥匙、穿外套的时候，它不再跟着着急。',
    passIsTeamDefault: true,
    read: ['kb.module.alone'],
    sources: [
      { id: 'sfspca-alone', note: '独处训练游戏的序列' },
      { id: 'sfspca-handbook', note: '告别平静简短' },
    ],
    caution: '焦虑加重就停下来，找行为专家。',
  },

  // ---- side track: 啃咬抑制 ----
  {
    ...draft, id: 's-bite-1', track: 'bite', unit: 'u-bite', title: '先教咬得轻', icon: 'hand',
    goal: '玩的时候允许它咬手，但咬重了游戏就停。',
    steps: [
      '它咬重了，高音痛叫一声，手瘫软不动。它停下来或者舔你，就夸它，继续玩。',
      '痛叫没用，就换严肃一点的语气说「不行」。',
      '15 分钟里最多试 3 次。再不行就暂停 10 到 20 秒：痛叫，它回头看的时候把手抽走，不理它。',
      '重咬消失以后，标准逐步收紧。对中等力度、再对最轻的力度，也这样处理。',
    ],
    pass: '它含着你的手的时候，几乎没有压力。',
    read: ['kb.module.biting'],
    sources: [
      { id: 'aspca-bite', note: '阶段一：教控力' },
      { id: 'dunbar-after', note: '18 周前练控力' },
    ],
    caution: '玩着玩着突然身体僵硬、呲牙、低吼，这不是玩咬。冷静保定到它停止挣扎一两秒就放开，尽快找行为专家。',
  },
  {
    ...draft, id: 's-bite-2', track: 'bite', unit: 'u-bite', title: '再教牙齿不碰人', icon: 'star',
    goal: '换牙前后（4.5 到 5 个月），牙齿不再碰人的皮肤和衣物。',
    steps: [
      '牙齿一碰到皮肤，你就离开 30 到 60 秒。它跟着咬，你就离开房间。',
      '它咬脚踝：立刻停步，用玩具把它的注意力引开。它一停下来就夸它，把玩具给它。',
      '被抚摸的时候咬手：另一只手喂零食，把触摸和零食配对。',
      '鼓励不接触的游戏，比如捡球、拔河。玩具随身带，目标是它想咬的时候自己去找玩具。',
    ],
    pass: '一周里，牙齿没有碰到过皮肤和衣物。',
    passIsTeamDefault: true,
    read: ['kb.module.biting'],
    sources: [
      { id: 'aspca-bite', note: '阶段二：牙齿不碰皮肤' },
      { id: 'sfspca-handbook', note: '4.5 到 5 个月换恒齿后零容忍' },
      { id: 'dunbar-after', note: '5 月龄前牙齿不碰人和衣物' },
    ],
    caution: '不挥手指逗它咬，不拍脸，不猛抽手脚，也不体罚。这些做法会让咬变得更凶。',
  },

  // ---- side track: 基础口令 ----
  {
    ...draft, id: 's-cues-1', track: 'cues', unit: 'u-cues', title: '名字和注意力', icon: 'target',
    goal: '叫它名字的时候，它会看着你。',
    steps: [
      '先在没有干扰的室内练。叫它的名字，或者用高一点的声音吸引它。',
      '它一看向你，就给零食。重复 5 到 10 次。',
      '它没反应的时候，不要反复叫名字。',
    ],
    pass: '十次里有大半，它会看向你。',
    passIsTeamDefault: true,
    read: ['kb.module.cues'],
    sources: [{ id: 'akc-cues', note: '室内先练专注力' }],
  },
  {
    ...draft, id: 's-cues-2', track: 'cues', unit: 'u-cues', title: '坐、趴、过来和定', icon: 'star',
    goal: '学会四个基础口令，出门在外叫得回来。',
    steps: [
      '每次练 5 到 10 分钟，在做得好的那一下结束。',
      '教「定」之前，先教一个释放词，比如「好了」。',
      '召回的时候不伸手去抓它。教坐和趴的时候，不按压它的身体。',
      '稳定以后，从每次都给零食，过渡到有时给，其余用夸奖和抚摸。',
    ],
    pass: '四个口令，它都能在家里的多个地方做到。',
    read: ['kb.module.cues'],
    sources: [
      { id: 'akc-cues', note: '五个基础口令的分步教案和三条红线' },
      { id: 'wdj-fade', note: '从连续强化过渡到变动强化' },
    ],
  },

  // ---- side track: 身体护理 ----
  {
    ...draft, id: 's-care-1', track: 'care', unit: 'u-care', title: '摸爪、看耳朵', icon: 'heart',
    goal: '它习惯被碰到各个部位，以后剪指甲、看医生不挣扎。',
    steps: [
      '每天做几次，全家和客人都做。顺序是先触碰，后给零食。',
      '握爪、看耳朵、翻嘴唇看牙、轻拉尾巴、抱起来、抓项圈，每个动作配一个零食。',
      '它不喜欢的部位，碰得更轻但更频繁，配上它最喜欢的零食。',
    ],
    pass: '剪指甲的时候，它愿意把爪子交出来。',
    read: ['kb.module.care', 'kb.module.socialization'],
    sources: [
      { id: 'sfspca-handbook', note: '触摸练习' },
      { id: 'wdj-bucket', note: '同意的规则：它移开视线就停手' },
    ],
  },
  {
    ...draft, id: 's-care-2', track: 'care', unit: 'u-care', title: '刷牙四课', icon: 'tooth',
    goal: '用大约七周，让它接受刷牙。',
    steps: [
      '第 1 到 2 周：手指蘸宠物牙膏让它舔。不用人的牙膏。',
      '第 3 到 4 周：引入牙刷，抹上牙膏让它舔。这时候牙刷只是用来发零食的。',
      '第 5 到 7 周：逐步触碰嘴部。',
      '第 7 周以后：每侧轻刷 5 到 10 秒，只刷外侧牙面和牙龈线。它抗拒，就退一级、放慢。',
    ],
    pass: '每周至少刷 3 到 4 次，它不躲。',
    read: ['kb.module.care'],
    sources: [{ id: 'ucdavis', note: '刷牙的四个阶段' }],
  },

  // ---- side track: 松绳随行 ----
  {
    ...draft, id: 's-leash-1', track: 'leash', unit: 'u-leash', title: '先在室内练专注', icon: 'route',
    goal: '戴上牵绳以后，它肯看着你、跟着走。',
    steps: [
      '用前扣环的胸背。拉扯严重的时候，可以项圈和胸背一起扣。',
      '先在室内没有干扰的时候练专注：叫它的名字，它看向你就奖励，重复 5 到 10 次。',
      '每次戴绳都给零食。',
    ],
    pass: '戴上牵绳以后，走路时绳子大部分时间是松的。',
    read: ['kb.module.leash'],
    sources: [
      { id: 'spca-hk', note: '工具的选择' },
      { id: 'akc-cues', note: '室内练专注和适应戴绳' },
    ],
    caution: '香港 SPCA 不建议用 P 链、伸缩绳，以及没有训练配套的头带。',
  },
  {
    ...draft, id: 's-leash-2', track: 'leash', unit: 'u-leash', title: '到散步尾声再练', icon: 'tree',
    goal: '把随行带到户外，不被路上的东西打断。',
    steps: [
      '先让它排完、嗅闻够，再开始练。这样干扰少。',
      '慢慢走，叫它的名字。绳子一拉就停，松了再走。',
      '它冲到前面去了，就转身往回走，叫它回到你腿边再给零食。',
      '它会主动回头看你了，零食就降到两三次给一次，其余用夸奖和抚摸。',
    ],
    pass: '一段路上你停过几次，它都回来等着，等到绳子松了。',
    read: ['kb.module.leash'],
    sources: [
      { id: 'spca-hk', note: '扯绳即停，绳松再走' },
      { id: 'akc-cues', note: '冲前时反向转身；主动回看后零食降频' },
    ],
  },
];

export const mainLessons = lessons.filter((l) => l.track === 'main');
export const sideTracks: { id: TrackId; unit: Unit; lessons: Lesson[] }[] = (['social', 'alone', 'bite', 'cues', 'care', 'leash'] as const).map(
  (id) => ({ id, unit: units.find((u) => u.track === id)!, lessons: lessons.filter((l) => l.track === id) }),
);
export const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l]));

/** The stage of a lesson's unit. The main path is gated by it. */
export const stageOfLesson: Record<string, Stage> = Object.fromEntries(
  lessons.map((l) => [l.id, units.find((u) => u.id === l.unit)!.stage]),
);
