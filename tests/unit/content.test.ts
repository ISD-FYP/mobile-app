import { describe, expect, it } from 'vitest';

import { faqs } from '@/content/faq';
import { kbCards, kbById, searchCards } from '@/content';
import { sourceById } from '@/content/sources';
import { lessons } from '@content/journey';
import { layoutPoints, stageSetup, workNote } from '@content/setup';
import { RULES, TEAM_RULE } from '@/domain/scheduling/rules';

describe('sources', () => {
  it('cite only sources the registry knows', () => {
    const cited = [
      ...kbCards.flatMap((c) => c.sources),
      ...lessons.flatMap((l) => l.sources.map((s) => s.id)),
      ...layoutPoints.flatMap((p) => p.sources),
      ...Object.values(stageSetup).flatMap((s) => s.sources),
      ...workNote.sources,
      ...Object.values(RULES).flatMap((r) => r.refs.map((x) => x.source)),
      ...TEAM_RULE.refs.map((x) => x.source),
    ];
    expect(cited.length).toBeGreaterThan(50);
    expect([...new Set(cited.filter((id) => !sourceById[id]))]).toEqual([]);
  });

  it('give every cited source somewhere to open', () => {
    for (const card of kbCards) for (const id of card.sources) expect(sourceById[id]?.url ?? sourceById[id]?.notion, id).toBeTruthy();
  });
});

describe('knowledge-base cards', () => {
  it('are the guide split into the timeline, the modules, and six disagreements', () => {
    expect(kbCards).toHaveLength(21);
    expect(kbCards.filter((c) => c.section === 'timeline')).toHaveLength(5);
    expect(kbCards.filter((c) => c.section === 'training')).toHaveLength(9);
    expect(kbCards.filter((c) => c.kind === 'conflict')).toHaveLength(6);
  });

  it('no longer carry file names or inline source notes', () => {
    for (const card of kbCards) expect(card.text).not.toMatch(/\.md|来源：[^）]*\.md/);
  });

  it('keep the guide\'s own wording on reward timing, which is "immediately"', () => {
    expect(kbById['kb.module.housetraining']?.text).toContain('结束立即夸');
    for (const card of kbCards) expect(card.text).not.toMatch(/1-3\s*秒/);
  });

  it('parse the markdown into lists and tables', () => {
    const kinds = kbById['kb.module.housetraining']!.blocks.map((b) => b.k);
    expect(kinds).toContain('list');
    expect(kinds).toContain('table');
    const list = kbById['kb.module.housetraining']!.blocks.find((b) => b.k === 'list');
    expect(list && list.k === 'list' && list.ordered).toBe(true);
  });
});

describe('search (KB-03)', () => {
  it('finds the signal list for "转圈"', () => {
    expect(searchCards('转圈')[0]?.id).toBe('kb.module.housetraining');
  });

  it('ranks a title match first and returns nothing for an empty query', () => {
    expect(searchCards('刷牙')[0]?.id).toBe('kb.module.care');
    expect(searchCards('   ')).toEqual([]);
  });
});

describe('lessons and preset questions', () => {
  it('link only to cards that exist', () => {
    for (const lesson of lessons) for (const id of lesson.read) expect(kbById[id], `${lesson.id} reads ${id}`).toBeTruthy();
    for (const faq of faqs) for (const id of faq.cite) expect(kbById[id], `${faq.id} cites ${id}`).toBeTruthy();
  });

  it('keep to reward-based advice', () => {
    const text = lessons.map((l) => [l.goal, ...l.steps, l.reward ?? '', l.pass].join(' ')).join('\n');
    // Telling the owner not to do these things is the point, so a preceding 不 or 不…也 does not count.
    expect(text).not.toMatch(/(?<!不)(弹鼻|喷水|电击|掐喉|打它|骂它|体罚)/);
  });
});
