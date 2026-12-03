// Splits the team's puppy guide (Markdown) into knowledge-base cards and writes one JSON file.
//
//   node scripts/import-guide.mjs [--guide=<path>]
//
// The guide is the source of truth on Notion. This is a one-time import per change: edit
// Notion first, export the Markdown, run this, and diff the output. Nothing syncs automatically.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const arg = process.argv.find((a) => a.startsWith('--guide='));
const guidePath = arg
  ? arg.slice('--guide='.length)
  : resolve(root, '../training-lit-review/puppy-raising-guide-新手养狗攻略.md');
const GUIDE_NOTION = 'https://app.notion.com/p/41fa71a369b181dfa525db32865bfa2e';

const sources = JSON.parse(readFileSync(resolve(root, 'content/sources.json'), 'utf8'));
const byFile = new Map(sources.filter((s) => s.file).map((s) => [s.file, s]));

// Heading (with its parenthetical stripped) -> id, section, title shown in the app.
const SECTIONS = {
  到家之前: ['kb.timeline.before', 'timeline', '到家之前'],
  到家第一小时: ['kb.timeline.first-hour', 'timeline', '到家第一小时'],
  第一天: ['kb.timeline.day-one', 'timeline', '第一天'],
  第一周: ['kb.timeline.week-one', 'timeline', '第一周'],
  疫苗期社交安排: ['kb.timeline.vaccines', 'timeline', '疫苗期社交安排'],
  '模块 1：如厕训练': ['kb.module.housetraining', 'training', '如厕训练'],
  '模块 2：笼内训练与限制区': ['kb.module.crate', 'training', '笼内训练与限制区'],
  '模块 3：社会化': ['kb.module.socialization', 'training', '社会化'],
  '模块 4：啃咬抑制': ['kb.module.biting', 'training', '啃咬抑制'],
  '模块 5：独处训练': ['kb.module.alone', 'training', '独处训练'],
  '模块 6：松绳随行': ['kb.module.leash', 'training', '松绳随行'],
  '模块 7：基础口令': ['kb.module.cues', 'training', '基础口令'],
  '模块 8：刷牙与合作医疗': ['kb.module.care', 'training', '刷牙与身体护理'],
  '模块 9：常见问题速查': ['kb.module.faq', 'training', '常见问题'],
  高度一致: ['kb.conflict.agree', 'conflicts', '各来源一致的地方'],
};

const guide = readFileSync(guidePath, 'utf8');
const start = guide.indexOf('\n## ');
if (start < 0) throw new Error('No "## " heading found in the guide');
const lines = guide.slice(start + 1).split('\n');

/** Split the guide into level-3 sections. */
const sections = [];
let current = null;
for (const line of lines) {
  if (line.startsWith('## ')) {
    if (line.includes('附：来源文件清单')) current = null; // the app lists sources from the registry
    continue;
  }
  if (line.startsWith('### ')) {
    const raw = line.slice(4).trim();
    const heading = raw.replace(/（[^（）]*）/g, '').trim();
    const cited = raw.match(/（来源：([^）]*)）/);
    current = { raw, heading, headingSources: cited ? cited[1].split(/[；;]\s*/) : [], body: [] };
    sections.push(current);
    continue;
  }
  if (current && line.trim() !== '---') current.body.push(line);
}

const SOURCE_PAREN = /（来源：[^（）]*\.md[^（）]*）/g;
const FILE_TOKEN = /([A-Za-z0-9-]+)\.md/g;

/** Clean one card body: drop inline source notes (they become source chips) and name sources in prose. */
function clean(body) {
  return body
    .join('\n')
    .replace(SOURCE_PAREN, '')
    .replace(FILE_TOKEN, (m, file) => byFile.get(file)?.short ?? m)
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function sourcesOf(...groups) {
  const ids = new Set();
  for (const group of groups) {
    for (const entry of group) {
      const id = byFile.get(entry.trim().replace(/\.md$/, ''))?.id;
      if (id) ids.add(id);
    }
  }
  return [...ids];
}

const cards = [];
let skipped = [];
for (const section of sections) {
  const found = SECTIONS[section.heading];
  if (!found) {
    if (section.heading.includes('冲突点')) {
      // Six numbered conflicts, one card each.
      // Sources are read from the raw text; the body is cleaned afterwards.
      const items = section.body.join('\n').split(/(?=^\d+\. )/m);
      let n = 0;
      for (const raw of items) {
        const title = raw.match(/^\d+\. (.+)/m);
        if (!title) continue;
        n += 1;
        cards.push({
          id: `kb.conflict.${n}`,
          kind: 'conflict',
          section: 'conflicts',
          title: title[1].trim(),
          body: clean(raw.replace(/^\d+\. .*\n/, '').split('\n')),
          sources: sourcesOf([...raw.matchAll(FILE_TOKEN)].map((m) => m[1])),
        });
      }
      continue;
    }
    skipped.push(section.heading);
    continue;
  }
  const [id, sec, title] = found;
  const body = clean(section.body);
  const inline = [...section.body.join('\n').matchAll(/来源：([^）]*)/g)].flatMap((m) => m[1].split(/[；;]\s*/));
  // The agreements section names institutions in prose, so it cites the guide itself.
  const found_ = sourcesOf(section.headingSources, inline);
  cards.push({ id, kind: 'article', section: sec, title, body, sources: found_.length ? found_ : ['guide'] });
}

if (skipped.length) console.warn('skipped sections:', skipped.join(' | '));
if (cards.filter((c) => c.kind === 'conflict').length !== 6) {
  throw new Error('Expected six conflict cards');
}

const out = {
  guide: { title: '新手养狗攻略', notion: GUIDE_NOTION },
  sections: [
    { id: 'timeline', title: '接狗时间线' },
    { id: 'training', title: '训练模块' },
    { id: 'conflicts', title: '来源说法不同的地方' },
  ],
  cards,
};
const target = resolve(root, 'src/content/generated/kb.json');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(out, null, 0) + '\n');
console.log(`wrote ${cards.length} cards to ${target}`);
for (const c of cards) console.log(`  ${c.id.padEnd(28)} ${String(c.body.length).padStart(5)} chars  ${c.sources.length} sources  ${c.title}`);
