/**
 * Preset questions answered from the guide alone, with the cards they come from.
 * This is the offline answer (QA-01); the cloud model gets the same citations to work from.
 */
export interface Faq {
  id: string;
  q: string;
  keywords: string[];
  a: string;
  cite: string[];
}

export const faqs: Faq[] = [
  {
    id: 'accident',
    q: '它在尿垫外面尿了，怎么办？',
    keywords: ['尿垫外', '尿错', '乱尿', '外面尿', '地板', '失误', '尿到'],
    a: '当场看到的话，平静地打断，比如轻拍一下手。不吓它，也不骂它。马上把它带到尿垫上，在那里排完就照常奖励。事后才发现的话，不做反应，也不训话。尿过的地方用酶清洁剂彻底除味。然后在「今日」页点一下「尿错地方」。',
    cite: ['kb.module.housetraining', 'kb.conflict.agree'],
  },
  {
    id: 'no-go',
    q: '带它去尿垫，它不尿怎么办？',
    keywords: ['不尿', '不排', '没排', '不拉', '不上厕所', '不肯'],
    a: '在尿垫上等满 3 分钟还没排，就把它放回笼子或围栏，不给它自由玩耍。过 10 到 15 分钟再带去一次，就这样循环到它排了为止。排了照常奖励。',
    cite: ['kb.module.housetraining'],
  },
  {
    id: 'signals',
    q: '它转圈、闻地板，是要尿了吗？',
    keywords: ['转圈', '闻地', '嗅', '信号', '前兆', '征兆'],
    a: '很可能是。排泄前的表现有嗅地面、转圈、突然停下玩耍、哼唧或抓门、坐立不安。看到就立刻带它去尿垫，提前带比事后纠正有用。',
    cite: ['kb.module.housetraining'],
  },
  {
    id: 'frequency',
    q: '多久带它去一次？',
    keywords: ['多久', '几次', '间隔', '频率', '多长'],
    a: '看月龄。SF SPCA 手册的分段是：8 到 10 周每 1 小时一次，11 到 12 周每 2 小时，13 到 16 周每 3 小时，4 个月以后每 4 小时。另一套口径是「月龄加 1 小时」，那是生理上限，训练时按更短的节奏带。「今日」页已经按它的月龄排好了。',
    cite: ['kb.module.housetraining', 'kb.conflict.4'],
  },
  {
    id: 'night',
    q: '晚上要不要起来带它？',
    keywords: ['晚上', '夜里', '起夜', '睡觉', '第一晚', '哄睡'],
    a: '8 到 10 周的幼犬夜里通常要起 1 到 2 次排泄，所以头几周要带。笼子先放在卧室或走廊，能听到它醒。它哼唧时先分辨是想出来还是要排泄：持续几分钟以上，就用排泄口令试一下，有反应就带出去。排完放回去，不是去玩。',
    cite: ['kb.timeline.week-one', 'kb.module.crate', 'kb.conflict.2'],
  },
  {
    id: 'punish',
    q: '它尿错了，能骂它吗？',
    keywords: ['骂', '骂它', '能骂', '惩罚', '训斥', '凶它', '打它', '吓它', '体罚'],
    a: '不能。惩罚会教出一只躲着你排泄的狗，所有来源在这点上一致。事后训话也没有用，它连不上你的反应和几分钟前的事。能做的是清理干净，下次提前带。',
    cite: ['kb.module.housetraining', 'kb.conflict.agree'],
  },
  {
    id: 'reward',
    q: '奖励什么时候给，给什么？',
    keywords: ['奖励', '零食', '夸', '强化'],
    a: '排泄一结束就给，越快越好。零食提前放在尿垫旁边，不要排完了才去拿。Dunbar 的做法是 3 颗冻干肝脏，外加热情的夸奖。满 3 月龄以后，排泄正确也可以用散步当奖励。',
    cite: ['kb.module.housetraining', 'kb.timeline.day-one'],
  },
  {
    id: 'work',
    q: '我上班不在家，它怎么办？',
    keywords: ['上班', '不在家', '上班族', '没人在', '外出', '独处'],
    a: '上班这段时间靠布置。围栏里只有厕所、床、水和塞食玩具，它会在里面用厕所。回家以后第一件事带它去厕所，排对了就奖励。独处能力要从「人在家的独处」练起，每天几次，每次几分钟。',
    cite: ['kb.module.crate', 'kb.module.housetraining', 'kb.module.alone'],
  },
  {
    id: 'feeding',
    q: '每天喂几次，喂多少？',
    keywords: ['喂', '狗粮', '吃多少', '饭量', '食量'],
    a: '攻略里没有喂食量和喂食次数的数字。它只提到两件相关的事：乱啃要先排除饿，食量问兽医；漏食玩具既可以消耗脑力，也可以用来喂正餐。喂多少，按体重和体况问兽医。',
    cite: ['kb.module.faq', 'kb.timeline.before'],
  },
  {
    id: 'vaccine',
    q: '疫苗没打完，能带它出门吗？',
    keywords: ['疫苗', '出门', '散步', '幼犬班', '社交课', '外出'],
    a: '可以出门，但要抱着或用推车。落地只选没有别的狗排泄过的干净地方。幼犬班的门槛两份来源不一样：AVSAB 说首针满 7 天就可以上，SF SPCA 要打过两针。狗公园、海滩这类犬只多的地方，要等终针后一到两周。',
    cite: ['kb.timeline.vaccines', 'kb.conflict.3'],
  },
  {
    id: 'biting',
    q: '它咬我的手怎么办？',
    keywords: ['咬', '啃', '咬手', '牙齿', 'nipping'],
    a: '先教咬得轻，再教牙齿不碰人。它咬重了，高音痛叫一声，手瘫软不动。它停下来就夸它，继续玩。15 分钟里最多试 3 次，再不行就暂停 10 到 20 秒。不挥手指逗它咬，也不体罚。',
    cite: ['kb.module.biting'],
  },
  {
    id: 'crying',
    q: '我一走它就叫，怎么办？',
    keywords: ['叫', '吠', '哭', '分离', '焦虑', '关笼'],
    a: '从「人在家的独处」练起。每天 3 到 4 次、每次 5 分钟：让它坐着，前方放 4 颗零食，你出门关门的同时说释放词，让它去吃。关门的时间从 10 秒、20 秒开始一点点加。告别要平静、简短。焦虑加重就停下来，找行为专家。',
    cite: ['kb.module.alone', 'kb.module.crate'],
  },
];

/** Health words send the owner to a vet before any training advice. */
export const medicalKeywords = [
  '尿血', '血尿', '便血', '出血', '呕吐', '吐了', '腹泻', '拉稀', '发烧', '咳嗽', '抽搐', '不吃', '没食欲', '食欲',
  '感染', '寄生虫', '中毒', '误食', '生病', '没精神', '骨折', '受伤', '皮肤病', '湿疹', '耳螨', '驱虫', '疫苗反应',
];

/** "Suddenly" plus an elimination word: the guide says see a vet first. */
export function looksMedical(question: string): boolean {
  if (medicalKeywords.some((k) => question.includes(k))) return true;
  return question.includes('突然') && /尿|排泄|便/.test(question);
}
