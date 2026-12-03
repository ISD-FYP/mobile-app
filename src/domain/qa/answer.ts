/**
 * Answers built from the guide alone (QA-01). Order: health words go to a vet, then a preset
 * question, then a search through the cards, then an honest "not in the guide".
 */
import { kbById, searchCards, type KbCard } from '@/content/index';
import { faqs, looksMedical, type Faq } from '@/content/faq';

export type OfflineAnswer =
  | { kind: 'vet'; text: string; cards: KbCard[] }
  | { kind: 'faq'; text: string; faq: Faq; cards: KbCard[] }
  | { kind: 'search'; text: string; cards: KbCard[] }
  | { kind: 'none'; text: string; cards: KbCard[] };

const VET_TEXT =
  '健康相关的问题，先问兽医。已经学会的狗突然开始在家里排泄，也要先排除尿路感染这类原因。App 里的攻略不覆盖诊断。';
const SEARCH_TEXT = '攻略里没有直接回答这一条。这几篇可能相关：';
const NONE_TEXT = '这一条攻略里没有写。训练上的问题可以问训犬师，健康问题先问兽医。';

const cardsOf = (ids: string[]): KbCard[] => ids.flatMap((id) => (kbById[id] ? [kbById[id]!] : []));

/**
 * The preset whose keywords cover the most of the question. Longer keywords count for more, so
 * "转圈" outweighs a stray "尿", and a tie goes to the earlier preset.
 */
function bestFaq(question: string): Faq | null {
  let best: { faq: Faq; score: number } | null = null;
  for (const faq of faqs) {
    let score = 0;
    for (const keyword of faq.keywords) {
      if (question.includes(keyword)) score += Math.max(keyword.length, 1);
    }
    if (score > 0 && (!best || score > best.score)) best = { faq, score };
  }
  return best?.faq ?? null;
}

export function answerOffline(question: string): OfflineAnswer {
  const q = question.trim();
  if (!q) return { kind: 'none', text: NONE_TEXT, cards: [] };
  if (looksMedical(q)) return { kind: 'vet', text: VET_TEXT, cards: cardsOf(['kb.module.housetraining']) };

  const faq = bestFaq(q);
  if (faq) return { kind: 'faq', text: faq.a, faq, cards: cardsOf(faq.cite) };

  const cards = searchCards(q, 3);
  if (cards.length) return { kind: 'search', text: SEARCH_TEXT, cards };
  return { kind: 'none', text: NONE_TEXT, cards: [] };
}
