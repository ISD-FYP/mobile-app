/**
 * Interface strings. One line per key, Chinese and English side by side, so a key cannot exist in
 * one language and miss in the other. Content (lessons, the guide, answers) stays Chinese.
 * zh-CN is the wording the team writes in; English is for the supervisor and the demo.
 */
export type Message<A extends readonly unknown[]> = string | ((...args: A) => string);
export type Entry<A extends readonly unknown[] = []> = { zh: Message<A>; en: Message<A> };

const e = <A extends readonly unknown[]>(zh: Message<A>, en: Message<A>): Entry<A> => ({ zh, en });

export const strings = {
  'common.close': e('关闭', 'Close'),
  'common.back': e('返回', 'Back'),
  'common.next': e('下一步', 'Next'),
  'common.prev': e('上一步', 'Back'),
  'common.skip': e('先跳过', 'Skip for now'),
  'common.skipHint': e('这一项可以跳过。', 'You can skip this one.'),
  'common.done': e('完成', 'Done'),
  'common.start': e('开始', 'Start'),
  'common.cancel': e('取消', 'Cancel'),
  'common.delete': e('删除这条记录', 'Delete this entry'),
  'common.later': e('再等等', 'Not yet'),
  'common.search': e('搜索', 'Search'),
  'settings.on': e('开', 'On'),
  'settings.off': e('关', 'Off'),

  'tab.today': e('今日', 'Today'),
  'tab.journey': e('Journey', 'Journey'),
  'tab.kb': e('知识库', 'Library'),
  'tab.dog': e('我的狗', 'My dog'),

  'verify.read': e('已读原文', 'Source read'),
  'verify.paraphrased': e('转述', 'Paraphrased'),
  'verify.team': e('团队设定', 'Team setting'),
  'source.pdf': e('PDF 全文', 'Full PDF'),
  'source.web': e('网页', 'Web page'),
  'source.interview': e('训犬师访谈', 'Trainer interview'),
  'source.team': e('团队整理', 'Team notes'),

  'stage.preparation': e('到家前', 'Before arrival'),
  'stage.observe': e('观察期', 'Observe'),
  'stage.establish': e('建立期', 'Establish'),
  'stage.expand': e('扩区期', 'Expand'),
  'stage.consolidate': e('巩固期', 'Consolidate'),
  'stage.withDay': e((day: number) => `第 ${day} 天`, (day: number) => `day ${day}`),
  'stage.dayN': e((day: number) => `到家第 ${day} 天`, (day: number) => `Day ${day} at home`),

  'size.toy': e('玩具型', 'Toy'),
  'size.small': e('小型', 'Small'),
  'size.medium': e('中型', 'Medium'),
  'size.large': e('大型', 'Large'),
  'vaccine.none': e('还没打', 'None yet'),
  'vaccine.partial': e('打过一针', 'One shot'),
  'vaccine.complete': e('打完了', 'All done'),
  'neutered.yes': e('已绝育', 'Neutered'),
  'neutered.no': e('还没有', 'Not yet'),
  'neutered.unknown': e('不确定', 'Not sure'),

  'onboarding.title': e('认识你的狗', 'Meet your puppy'),
  'onboarding.hello': e('先花 5 分钟告诉我它的情况，提醒才排得准。', 'Take five minutes to tell me about your puppy, so the reminders land at the right times.'),
  'onboarding.privacy': e('这些信息只存在这台设备上。', 'This stays on this device.'),
  'onboarding.name': e('它叫什么名字？', "What's the puppy's name?"),
  'onboarding.nameHint': e('只在这台设备上显示。', 'Shown only on this device.'),
  'onboarding.namePlaceholder': e('名字', 'Name'),
  'onboarding.weeks': e('它多大了？', 'How old is it?'),
  'onboarding.weeksValue': e((n: number) => `${n} 周`, (n: number) => `${n} wk`),
  'onboarding.aboutMonths': e((m: number) => `约 ${m} 个月`, (m: number) => `about ${m} months`),
  'onboarding.weeksHint': e('两次带去的间隔，按月龄来排。', 'The gap between trips follows its age.'),
  'onboarding.size': e('它是哪种体型？', 'What size will it grow to?'),
  'onboarding.sizeHint': e('按成年以后的体型算。', 'Its size as an adult.'),
  'onboarding.vaccine': e('疫苗打到哪了？', 'Which shots has it had?'),
  'onboarding.neutered': e('绝育了吗？', 'Is it neutered?'),
  'onboarding.arrival': e('它到家了吗？', 'Has it come home yet?'),
  'arrival.today': e('今天刚到家', 'Arrived today'),
  'arrival.days': e('已经到家几天了', 'Home for a few days'),
  'arrival.notYet': e('还没接回家', 'Not yet'),
  'onboarding.daysAtHome': e('到家几天了', 'Days at home'),
  'onboarding.routine': e('它每天几点起床、几点睡？', 'When does it wake up and go to bed?'),
  'onboarding.wake': e('起床', 'Wakes up'),
  'onboarding.bed': e('睡觉', 'Goes to bed'),
  'onboarding.meals': e('每天喂几餐？', 'How many meals a day?'),
  'onboarding.mealCount': e((n: number) => `${n} 餐`, (n: number) => (n === 1 ? '1 meal' : `${n} meals`)),
  'onboarding.mealTime': e((i: number) => `第 ${i} 餐`, (i: number) => `Meal ${i}`),
  'onboarding.mealsHint': e('饭后的时段按每餐的时间来排。', 'The windows after meals follow these times.'),
  'onboarding.finish': e('都记好了', 'All set'),
  'onboarding.finishBody': e('从今天起，我按它的月龄和作息提醒你。', 'From today on, reminders follow its age and routine.'),
  'onboarding.notYetBody': e('接它回家之前，先把它的角落布置好。', 'Before it comes home, set up its corner.'),
  'onboarding.setup': e('去看布置清单', 'See the setup checklist'),
  'onboarding.editTitle': e('编辑档案', 'Edit profile'),
  'onboarding.editFinish': e('保存', 'Save'),
  'onboarding.hour': e('小时', 'hour'),
  'onboarding.minute': e('分钟', 'minute'),

  'field.name': e('名字', 'Name'),
  'field.age': e('月龄', 'Age'),
  'field.size': e('体型', 'Size'),
  'field.vaccine': e('疫苗', 'Shots'),
  'field.neutered': e('绝育', 'Neutered'),
  'field.arrival': e('到家', 'Arrival'),
  'profile.age': e((weeks: number, months: number) => `${weeks} 周，约 ${months} 个月`, (weeks: number, months: number) => `${weeks} weeks, about ${months} months`),
  'profile.notArrived': e('还没到家', 'Not home yet'),
  'profile.arrivedOn': e((date: string) => `${date} 到家`, (date: string) => `Home since ${date}`),
  'profile.routine': e('作息', 'Routine'),
  'profile.routineLine': e(
    (wake: string, bed: string, meals: number) => `${wake} 起床，${bed} 睡觉，每天 ${meals} 餐`,
    (wake: string, bed: string, meals: number) => `Up at ${wake}, bed at ${bed}, ${meals} meals a day`,
  ),
  'profile.bladderMax': e(
    (h: number) => `憋尿上限约 ${h} 小时（月龄加 1，只用来看）`,
    (h: number) => `Can hold it about ${h} hours (months plus one, for reference)`,
  ),

  'today.title': e('今天', 'Today'),
  'today.stage': e((stage: string, day: number) => `${stage} · 第 ${day} 天`, (stage: string, day: number) => `${stage} · day ${day}`),
  'today.windows': e('今天的高危时段', "Today's windows"),
  'today.now': e('现在', 'Now'),
  'today.next': e('下一个时段', 'Next window'),
  'today.allDone': e('今天的时段都过完了', "That's every window for today"),
  'today.summary': e(
    (trips: number, onPad: number) => `今天记了 ${trips} 次，其中 ${onPad} 次尿对了`,
    (trips: number, onPad: number) => `${trips} trips logged today, ${onPad} of them on the pad`,
  ),
  'today.summaryEmpty': e('今天还没有记录。', 'Nothing logged today.'),
  'window.wake': e('晨起', 'Wake up'),
  'window.meal': e('饭后', 'After a meal'),
  'window.interval': e('间隔', 'Interval'),
  'window.bed': e('睡前', 'Before bed'),
  'window.upcoming': e('还没到', 'Upcoming'),
  'window.unlogged': e('没记录', 'Not logged'),
  'window.add': e('补记', 'Log it'),
  'window.rule': e('为什么是这个时间', 'Why this time'),
  'window.ruleSpoken': e((name: string, time: string) => `${time} ${name} 的依据`, (name: string, time: string) => `Why ${time} ${name}`),

  'now.kind.wake': e('刚睡醒', 'Just woke up'),
  'now.kind.meal': e('饭后窗口', 'After a meal'),
  'now.kind.interval': e('到点了', 'Time for a trip'),
  'now.kind.bed': e('睡前最后一次', 'Last one before bed'),
  'now.unit.minutes': e('分钟', 'min'),
  'now.unit.hours': e((m: number) => (m ? `小时 ${m} 分` : '小时'), (m: number) => (m ? `h ${m} min` : 'h')),
  'now.line.wake': e('睡醒后半分钟内就想尿。现在带它去尿垫。', 'It will need to go within half a minute of waking. Take it to the pad now.'),
  'now.line.meal': e('饭后 15 到 30 分钟是高危时段。带它去尿垫，最多等 3 分钟。', 'Fifteen to thirty minutes after a meal is a high-risk window. Take it to the pad and wait up to 3 minutes.'),
  'now.line.interval': e('离上次带去有一阵了。带它去尿垫，最多等 3 分钟。', 'It has been a while since the last trip. Take it to the pad and wait up to 3 minutes.'),
  'now.line.bed': e('睡前最后一次。排完了再睡。', 'The last trip of the day. Then it can sleep.'),
  'now.go': e('现在带它去', 'Taking it now'),
  'quick.wokeUp': e('刚睡醒', 'Just woke up'),
  'quick.played': e('刚玩完', 'Just played'),
  'quick.hint': e('计划外的时机也记一下。', 'For the trips that are not on the timetable.'),

  'log.ok': e('尿对了', 'On the pad'),
  'log.miss': e('尿错地方', 'Elsewhere'),
  'log.none': e('没排', "Didn't go"),
  'log.sheetTitle': e('带去之后，结果是什么？', 'How did the trip go?'),
  'log.sheetTitleEdit': e('改一下这条记录', 'Edit this entry'),
  'log.okHint': e('尿在尿垫上', 'Went on the pad'),
  'log.missHint': e('尿在别的地方了', 'Went somewhere else'),
  'log.noneHint': e('带去了，但没排', 'Taken there, did not go'),
  'log.toast.ok': e('记下了：尿对了', 'Logged: on the pad'),
  'log.toast.miss': e('记下了。没关系，清理干净就好。', 'Logged. It happens. Clean it up and move on.'),
  'log.toast.none': e('记下了：没排', "Logged: didn't go"),
  'log.toast.deleted': e('这条记录已删除', 'Entry deleted'),
  'result.ok': e((time: string) => `尿对了 · ${time}`, (time: string) => `On the pad · ${time}`),
  'result.miss': e((time: string) => `尿错地方 · ${time}`, (time: string) => `Elsewhere · ${time}`),
  'result.none': e((time: string) => `没排 · ${time}`, (time: string) => `Didn't go · ${time}`),

  'timeline.title': e('今天的时间线', "Today's timeline"),
  'timeline.empty': e('今天还没有记录。', 'Nothing logged today.'),
  'timeline.woke': e('刚睡醒', 'Just woke up'),
  'timeline.played': e('刚玩完', 'Just played'),

  'streak.label': e((n: number) => `自报连续零失误 ${n} 天（未接传感器）`, (n: number) => `${n} days in a row (self-reported, no sensors yet)`),
  /** The same streak while the hub is online; the device streak below then says what the devices recorded. */
  'streak.labelOnline': e((n: number) => `自报连续零失误 ${n} 天`, (n: number) => `${n} days in a row (self-reported)`),
  'streak.spoken': e((n: number) => `连续 ${n} 天`, (n: number) => `${n} days in a row`),
  'streak.zero': e('还没有连续的记录。', 'No streak yet.'),
  'streak.hint': e('没记录的日子不算进去，也不会清零。', 'Days without records neither add a day nor reset the count.'),

  'hub.online': e('设备已连接', 'Devices connected'),
  'hub.source.thermal': e('热成像', 'Thermal'),
  'hub.source.camera': e('摄像头', 'Camera'),
  'hub.source.scale': e('秤', 'Scale'),
  'hub.source.feeder': e('喂食机', 'Feeder'),
  'hub.source.owner': e('主人', 'Owner'),
  'hub.event.warmOnPad': e('垫上出现新的热迹', 'New warm spot on the pad'),
  'hub.event.warmOffPad': e('垫外出现新的热迹', 'New warm spot off the pad'),
  'hub.event.warm': e('出现新的热迹', 'New warm spot'),
  'hub.event.seenOnPad': e('摄像头拍到排泄，在垫上', 'Camera saw an elimination on the pad'),
  'hub.event.seenOffPad': e('摄像头拍到排泄，在垫外', 'Camera saw an elimination off the pad'),
  'hub.event.seen': e('摄像头拍到排泄', 'Camera saw an elimination'),
  'hub.event.suspect': e('疑似排泄，待确认', 'Possible elimination, not confirmed yet'),
  'hub.event.signal': e('疑似排泄的前兆，待确认', 'Possible sign before an elimination, not confirmed yet'),
  'hub.event.end': e('排泄结束', 'Elimination ended'),
  'hub.event.unconfirmed': e('待确认', 'not confirmed yet'),
  'hub.streak.label': e((n: number) => `设备记录连续零失误 ${n} 天`, (n: number) => `${n} days in a row (device records)`),
  'hub.streak.spoken': e((n: number) => `设备记录，连续 ${n} 天`, (n: number) => `${n} days in a row, from device records`),
  'hub.streak.hint': e(
    '只算设备确认过的排泄，和主人记的分开算。没记录的日子不算进去，也不会清零。',
    'Counts only eliminations a device confirmed, apart from what the owner logs. Days without records neither add a day nor reset the count.',
  ),

  'banner.title': e('该带它去了', 'Time to take it out'),
  'banner.took': e('带了', 'Took it'),
  'banner.later': e('稍后', 'Later'),

  'lesson.today': e('今日一课', "Today's lesson"),
  'lesson.open': e('打开', 'Open'),
  'lesson.allDone': e('主线上的课都上完了。', 'Every lesson on the path is done.'),
  'branch.accidentTitle': e('尿错地方了？', 'An accident?'),
  'branch.accidentBody': e('没关系，清理干净就好。下次提前几分钟带它过去。', 'It happens. Clean it up well. Next time take it there a few minutes earlier.'),
  'branch.accidentCta': e('走错地方了怎么办', 'What to do after an accident'),
  'branch.noGoTitle': e('带去了没排？', 'Taken there, did not go?'),
  'branch.noGoBody': e('先不给它自由玩耍，10 到 15 分钟后再带一次。', 'No free play for now. Take it again in 10 to 15 minutes.'),
  'branch.noGoCta': e('带去了没排怎么办', 'When it will not go'),

  'proposal.expandTitle': e('可以给它多一点空间了', 'Ready for a little more room'),
  'proposal.expandBody': e(
    (n: number) => `连续 ${n} 天零失误。可以多开一个房间，开着的时候要有人看着。`,
    (n: number) => `${n} clean days in a row. You can open one more room, watched.`,
  ),
  'proposal.consolidateTitle': e('它已经去得很稳了', 'It is going reliably now'),
  'proposal.consolidateBody': e('可以进入巩固期：慢慢减少零食，准备把排泄地点搬到户外。', 'Move on to consolidation: fade the treats and get ready to move outdoors.'),
  'proposal.confirm': e('确认升阶', 'Move up'),
  'proposal.ruleNote': e('门槛默认 14 天，这个数团队还要定。', 'The threshold defaults to 14 days. The team still has to confirm it.'),
  'wait.notice': e(
    (date: string) => `退回了一阶。${date} 以后才会再提议升阶。`,
    (date: string) => `Stepped back a stage. No new proposal before ${date}.`,
  ),

  'journey.progress': e((done: number, total: number) => `已完成 ${done} / ${total}`, (done: number, total: number) => `${done} of ${total} done`),
  'journey.main': e('如厕主线', 'Housetraining path'),
  'journey.side': e('其他课程', 'More to learn'),
  'journey.unit': e((n: number) => `第 ${n} 单元`, (n: number) => `Unit ${n}`),
  'journey.start': e('开始', 'Start'),
  'journey.review': e('再看一遍', 'Review'),
  'journey.lockedStage': e(
    (when: string) => `到「${when}」才能打卡。内容可以先看。`,
    (when: string) => `Check-off opens ${when}. You can read it first.`,
  ),
  'journey.lockedPrev': e('前一关做完才会解锁。', 'Finish the lesson before it to unlock this one.'),
  'journey.current': e('当前这一关', 'Current lesson'),
  'journey.locked': e('还没解锁', 'Locked'),

  'lesson.goal': e('目标', 'Goal'),
  'lesson.steps': e('怎么做', 'What to do'),
  'lesson.reward': e('奖励时机', 'When to reward'),
  'lesson.pass': e('怎么算通过', 'How you know it passed'),
  'lesson.passNote': e('这里的天数是团队暂定的，等训犬师确认。', 'The days here are a team default, pending the trainer.'),
  'lesson.caution': e('注意', 'Note'),
  'lesson.read': e('深入阅读', 'Read more'),
  'lesson.sources': e('来源', 'Sources'),
  'lesson.doneCta': e('做过了', 'Did it'),
  'lesson.doneBadge': e('已完成', 'Done'),
  'lesson.undo': e('撤销打卡', 'Undo'),
  'lesson.draftNote': e('这张卡还是草稿，等团队审过。', 'This card is a draft, waiting for the team to review.'),
  'lesson.toastDone': e('记下了，做得好。', 'Logged. Well done.'),

  'kb.searchLabel': e('搜索攻略', 'Search the guide'),
  'kb.searchPlaceholder': e('搜一搜，比如「转圈」', 'Search, for example "circling"'),
  'kb.browse': e('查一查', 'Browse'),
  'kb.browseHint': e('接狗时间线和九个训练模块', 'The timeline and nine training modules'),
  'kb.ask': e('问一问', 'Ask'),
  'kb.askHint': e('从攻略里找答案', 'Answers from the guide'),
  'kb.section.timeline': e('接狗时间线', 'Timeline'),
  'kb.section.training': e('训练模块', 'Training modules'),
  'kb.section.conflicts': e('来源说法不同的地方', 'Where sources disagree'),
  'kb.results': e((n: number) => `${n} 条结果`, (n: number) => (n === 1 ? '1 result' : `${n} results`)),
  'kb.noResults': e('没有找到，换个词试试。', 'Nothing found. Try another word.'),
  'kb.conflictTag': e('冲突点', 'Disagreement'),
  'kb.difference': e('差异在哪里', 'Where they differ'),
  'kb.sources': e('这一篇的来源', 'Sources for this article'),
  'kb.openSource': e('点来源可以打开原文。', 'Tap a source to open the original.'),
  'kb.sectionOf': e((section: string) => `来自「${section}」`, (section: string) => `From ${section}`),

  'ask.title': e('问一问', 'Ask'),
  'ask.placeholder': e('问一个养狗的问题', 'Ask about your puppy'),
  'ask.send': e('发送', 'Send'),
  'ask.disclaimer': e(
    '这一版只在这台设备上查攻略，不联网。接上云端模型以后，发出去的只有问题本身和去掉名字的档案摘要。',
    'This version searches the guide on this device and does not go online. Once the cloud model is connected, only your question and a profile summary without names leave the device.',
  ),
  'ask.presets': e('可以这样问', 'Try one of these'),
  'ask.thinking': e('正在查攻略', 'Looking through the guide'),
  'ask.tag.vet': e('先问兽医', 'See a vet first'),
  'ask.tag.faq': e('攻略里的答案', 'From the guide'),
  'ask.tag.search': e('相关的文章', 'Related articles'),
  'ask.tag.none': e('攻略里没有', 'Not in the guide'),
  'ask.you': e('你', 'You'),
  'ask.guide': e('攻略', 'Guide'),
  'ask.citations': e('出自', 'From'),

  'dog.language': e('界面语言', 'Language'),
  'dog.languageHint': e('课程和攻略只有中文。', 'Lessons and the guide are in Chinese.'),
  'dog.profile': e('档案', 'Profile'),
  'dog.editProfile': e('编辑档案', 'Edit profile'),
  'dog.setup': e('布置清单', 'Setup checklist'),
  'dog.setupHint': e('围栏怎么摆，东西买齐了没有', 'Where things go and what is still to buy'),
  'dog.settings': e('设置', 'Settings'),

  'setup.title': e('布置它的角落', 'Set up its corner'),
  'setup.pointsTitle': e('摆放的要点', 'What goes where'),
  'setup.checklistTitle': e('装备清单', 'Checklist'),
  'setup.checklistHint': e((n: number, m: number) => `已备齐 ${n} / ${m}`, (n: number, m: number) => `${n} of ${m} ready`),

  'settings.title': e('设置', 'Settings'),
  'settings.notifications': e('提醒', 'Reminders'),
  'settings.notificationsHint': e('时段到了，页面顶部会出一条横幅。网页版关掉页面就没有提醒。', 'A banner appears at the top when a window starts. On the web, a closed page means no reminders.'),
  'settings.demo': e('演示时钟', 'Demo clock'),
  'settings.demoHint': e('让时间走得快一点，提醒会当场出现。', 'Speeds up time so reminders fire while you watch.'),
  'settings.demoStart': e('从几点开始', 'Starts at'),
  'settings.demoSpeed': e('倍速', 'Speed'),
  'settings.demoRestart': e('回到起点', 'Back to the start'),
  'settings.demoTag': e((time: string, speed: number) => `演示时钟 ${time} ×${speed}`, (time: string, speed: number) => `Demo clock ${time} ×${speed}`),
  'settings.privacy': e('数据放在哪里', 'Where the data lives'),
  'settings.privacyBody': e(
    '档案和记录只存在这台设备上，不需要账号。设备记录是从同一个局域网里的中枢读来的，只读，不上传。AI 问答是唯一往外网发送数据的功能，发出去的只有问题文本和去掉身份的档案摘要。',
    'Your profile and logs stay on this device. There is no account. Device records are read from a hub on the same local network; the app only reads from it and uploads nothing. AI answers are the only feature that sends data out to the internet, and they send only the question and a profile summary with names removed.',
  ),
  'settings.export': e('导出一份备份', 'Export a backup'),
  'settings.exportHint': e('一个 JSON 文件，里面有档案、记录和设置。', 'A JSON file with your profile, logs, and settings.'),
  'settings.exported': e('备份已经下载。', 'Backup downloaded.'),
  'settings.exportUnavailable': e('这台设备上还不支持导出。', 'Export is not available on this device yet.'),
  'settings.exportMissing': e('还没有档案可以导出。', 'There is no profile to export yet.'),
  'settings.reset': e('清空全部数据', 'Erase everything'),
  'settings.resetHint': e('档案、记录和进度都会删掉，找不回来。', 'Deletes the profile, logs, and progress. This cannot be undone.'),
  'settings.resetConfirm': e('确认清空', 'Erase'),

  'notfound.title': e('这一页不存在', "This page doesn't exist"),
  'notfound.back': e('回到今天', 'Back to today'),
} as const;

export type TKey = keyof typeof strings;
export type Locale = 'zh-CN' | 'en';

/** The text of one entry in one language. Shared with the tests, which read entries directly. */
export function messageOf(entry: Entry<readonly unknown[]>, locale: Locale): Message<readonly unknown[]> {
  return locale === 'zh-CN' ? entry.zh : entry.en;
}

/** The arguments an entry's functions take. Plain string entries take none. */
type Args<K extends TKey> = Parameters<Extract<(typeof strings)[K]['zh'], (...args: never[]) => string>>;
export interface Translate {
  <K extends TKey>(key: K, ...args: Args<K>): string;
}

export const locales: Locale[] = ['zh-CN', 'en'];

function format<K extends TKey>(locale: Locale, key: K, args: Args<K>): string {
  const message = messageOf(strings[key] as Entry<readonly unknown[]>, locale);
  return typeof message === 'function' ? (message as (...a: readonly unknown[]) => string)(...args) : message;
}

/** A `t` bound to one language. Pure, so code outside React and the unit tests can use it. */
export function translator(locale: Locale): Translate {
  return ((key: TKey, ...args: unknown[]) => format(locale, key, args as [])) as Translate;
}
