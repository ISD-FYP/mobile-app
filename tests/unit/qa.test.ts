import { describe, expect, it } from 'vitest';

import { looksMedical } from '@/content/faq';
import { answerOffline } from '@/domain/qa/answer';

describe('offline answers (QA-01)', () => {
  it('send health words to a vet before any training advice', () => {
    expect(answerOffline('它今天呕吐了两次').kind).toBe('vet');
    expect(answerOffline('它突然开始在家里乱尿').kind).toBe('vet');
    expect(looksMedical('它尿血了')).toBe(true);
  });

  it('answer a preset question with the guide\'s wording and cards', () => {
    const answer = answerOffline('它一直转圈，是要尿了吗');
    expect(answer.kind).toBe('faq');
    if (answer.kind !== 'faq') throw new Error('expected a preset answer');
    expect(answer.faq.id).toBe('signals');
    expect(answer.cards.map((c) => c.id)).toEqual(['kb.module.housetraining']);
  });

  it('pick the more specific preset when two could match', () => {
    const answer = answerOffline('带它去尿垫了可是不尿');
    expect(answer.kind === 'faq' && answer.faq.id).toBe('no-go');
  });

  it('do not mistake a punishment question for a medical one', () => {
    const answer = answerOffline('它尿错了能骂它吗');
    expect(answer.kind === 'faq' && answer.faq.id).toBe('punish');
  });

  it('fall back to related cards, then say plainly when the guide has nothing', () => {
    const answer = answerOffline('怎么给狗刷牙');
    expect(answer.kind === 'faq' || answer.kind === 'search').toBe(true);
    expect(answerOffline('它会游泳吗').kind === 'search' || answerOffline('它会游泳吗').kind === 'none').toBe(true);
    expect(answerOffline('').kind).toBe('none');
  });
});
