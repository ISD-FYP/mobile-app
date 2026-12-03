import { lexer, type Token } from 'marked';

import kbJson from './generated/kb.json';
import { sourceById } from './sources';

/**
 * Knowledge-base cards. `generated/kb.json` comes from scripts/import-guide.mjs, which splits
 * the team's guide into cards; the Markdown in each card is parsed into blocks here, at start-up.
 */

export type Seg = { t: string; b?: true; href?: string };
export type Block =
  | { k: 'p'; s: Seg[] }
  | { k: 'h'; t: string }
  | { k: 'list'; ordered: boolean; start: number; items: Block[][] }
  | { k: 'table'; head: Seg[][]; rows: Seg[][][] }
  | { k: 'quote'; blocks: Block[] }
  | { k: 'code'; t: string };

export type KbSectionId = 'timeline' | 'training' | 'conflicts';

export interface KbCard {
  id: string;
  kind: 'article' | 'conflict';
  section: KbSectionId;
  title: string;
  blocks: Block[];
  /** Plain text, for search. */
  text: string;
  sources: string[];
}

const stripTags = (s: string) => s.replace(/<[^>]+>/g, '');

/** Flattens inline tokens into styled segments, merging neighbours that share a style. */
function inline(tokens: Token[] | undefined, style: { b?: true; href?: string }, out: Seg[]): void {
  for (const tk of tokens ?? []) {
    const t = tk as Record<string, unknown>;
    const type = t.type as string;
    const text = typeof t.text === 'string' ? (t.text as string) : '';
    switch (type) {
      case 'text':
      case 'escape':
        if (Array.isArray(t.tokens) && (t.tokens as Token[]).length) inline(t.tokens as Token[], style, out);
        else push(out, text, style);
        break;
      case 'strong':
        inline(t.tokens as Token[], { ...style, b: true }, out);
        break;
      case 'em':
        inline(t.tokens as Token[], style, out);
        break;
      case 'link':
      case 'autolink':
        inline((t.tokens as Token[]) ?? [{ type: 'text', raw: text, text }], { ...style, href: t.href as string }, out);
        break;
      case 'br':
        push(out, '\n', style);
        break;
      case 'image':
        push(out, text, style);
        break;
      default:
        if (text && type !== 'html' && type !== 'tag') push(out, stripTags(text), style);
    }
  }
}

function push(out: Seg[], t: string, style: { b?: true; href?: string }): void {
  if (!t) return;
  const last = out[out.length - 1];
  if (last && last.b === style.b && last.href === style.href) last.t += t;
  else out.push({ t, ...style });
}

const segs = (tokens: Token[] | undefined): Seg[] => {
  const out: Seg[] = [];
  inline(tokens, {}, out);
  return out;
};

const plain = (tokens: Token[] | undefined): string => segs(tokens).map((s) => s.t).join('');

function toBlocks(tokens: Token[]): Block[] {
  const out: Block[] = [];
  for (const tk of tokens) {
    const t = tk as Record<string, unknown>;
    switch (t.type) {
      case 'paragraph':
        out.push({ k: 'p', s: segs(t.tokens as Token[]) });
        break;
      case 'heading':
        out.push({ k: 'h', t: plain(t.tokens as Token[]) });
        break;
      case 'list':
        out.push({
          k: 'list',
          ordered: Boolean(t.ordered),
          start: typeof t.start === 'number' ? (t.start as number) : 1,
          items: (t.items as Token[]).map(itemBlocks),
        });
        break;
      case 'table': {
        const header = t.header as { tokens?: Token[] }[];
        const rows = t.rows as { tokens?: Token[] }[][];
        out.push({ k: 'table', head: header.map((c) => segs(c.tokens)), rows: rows.map((r) => r.map((c) => segs(c.tokens))) });
        break;
      }
      case 'blockquote':
        out.push({ k: 'quote', blocks: toBlocks(t.tokens as Token[]) });
        break;
      case 'code':
        out.push({ k: 'code', t: String(t.text ?? '') });
        break;
      default:
        break;
    }
  }
  return out;
}

/** One list item: its own text, then any nested list under it. */
function itemBlocks(item: Token): Block[] {
  const out: Block[] = [];
  for (const tk of (item as Record<string, unknown>).tokens as Token[]) {
    if (tk.type === 'list') {
      out.push(...toBlocks([tk]));
      continue;
    }
    const t = tk as Record<string, unknown>;
    const inner = t.tokens as Token[] | undefined;
    out.push({ k: 'p', s: segs(inner?.length ? inner : [{ type: 'text', raw: '', text: String(t.text ?? '') }]) });
  }
  return out;
}

const blocksOf = (markdown: string): Block[] => toBlocks(lexer(markdown));

function textOf(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.k) {
        case 'p':
          return b.s.map((s) => s.t).join('');
        case 'h':
        case 'code':
          return b.t;
        case 'list':
          return b.items.map(textOf).join('\n');
        case 'table':
          return [b.head, ...b.rows].map((r) => r.map((c) => c.map((s) => s.t).join('')).join(' ')).join('\n');
        case 'quote':
          return textOf(b.blocks);
      }
    })
    .join('\n');
}

const rawCards = kbJson.cards as { id: string; kind: 'article' | 'conflict'; section: KbSectionId; title: string; body: string; sources: string[] }[];

export const kbSections: { id: KbSectionId; title: string }[] = kbJson.sections as never;

export const kbCards: KbCard[] = rawCards.map((c) => {
  const blocks = blocksOf(c.body);
  return { id: c.id, kind: c.kind, section: c.section, title: c.title, blocks, text: textOf(blocks), sources: c.sources };
});

export const kbById: Record<string, KbCard> = Object.fromEntries(kbCards.map((c) => [c.id, c]));

export function cardsInSection(section: KbSectionId): KbCard[] {
  return kbCards.filter((c) => c.section === section);
}

const bigrams = (s: string): string[] => {
  const t = s.replace(/\s+/g, '');
  if (t.length < 2) return [t];
  return Array.from({ length: t.length - 1 }, (_, i) => t.slice(i, i + 2));
};

/** Local search: whole-query matches in the title rank first, then shared two-character runs. */
export function searchCards(query: string, limit = 8): KbCard[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return kbCards
    .map((card, order) => {
      const title = card.title.toLowerCase();
      const text = card.text.toLowerCase();
      let score = 0;
      if (title.includes(q)) score += 12;
      if (text.includes(q)) score += 6;
      for (const g of bigrams(q)) score += title.includes(g) ? 2 : text.includes(g) ? 1 : 0;
      return { card, score, order };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((x) => x.card);
}

/** Sources that the registry knows, in the order the card cites them. */
export function sourcesOf(ids: string[]) {
  return ids.map((id) => sourceById[id]).filter((s): s is NonNullable<typeof s> => Boolean(s));
}
