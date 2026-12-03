import raw from '../../content/sources.json';

/**
 * The source registry. Notion is the team's copy of everything; `url` is the public original.
 * WDJ and the SF SPCA pages return 403 to curl but open in a browser.
 */
export type SourceKind = 'pdf' | 'web' | 'interview' | 'team';

export interface Source {
  id: string;
  /** File stem the guide cites, without ".md". Null for pages that are not in the literature library. */
  file: string | null;
  name: string;
  short: string;
  kind: SourceKind;
  url: string | null;
  notion: string | null;
  note?: string;
}

export const sources = raw as unknown as Source[];

export const sourceById: Record<string, Source> = Object.fromEntries(sources.map((s) => [s.id, s]));

export function source(id: string): Source | undefined {
  return sourceById[id];
}

/** Where a tap goes: the public page when there is one, otherwise the team's Notion page. */
export function sourceLink(id: string): string | null {
  const s = source(id);
  return s?.url ?? s?.notion ?? null;
}
