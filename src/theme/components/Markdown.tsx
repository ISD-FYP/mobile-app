import { Text as RNText, View } from 'react-native';

import type { Block, Seg } from '@/content';

import { openExternal } from './links';
import { T } from './Text';
import { cjkText, fonts } from '../styles';
import { border, color, radius, space } from '../tokens';

type Props = {
  blocks: Block[];
  /** List items that start with this text are drawn as a callout instead of a bullet. */
  calloutPrefix?: string;
};

/** Renders the knowledge-base blocks from src/content. Links open outside the app. */
export function Body({ blocks, calloutPrefix }: Props) {
  return (
    <View style={{ gap: space.m }}>
      {blocks.map((block, i) => (
        // Blocks come from generated content and have no id; the index is stable for a given card.
        <BlockView key={i} block={block} calloutPrefix={calloutPrefix} />
      ))}
    </View>
  );
}

const plain = (blocks: Block[]): string =>
  blocks.map((b) => (b.k === 'p' ? b.s.map((s) => s.t).join('') : '')).join('');

function BlockView({ block, calloutPrefix }: { block: Block } & Pick<Props, 'calloutPrefix'>) {
  switch (block.k) {
    case 'p':
      return (
        <T kind="body">
          <Segments segs={block.s} />
        </T>
      );
    case 'h':
      return <T style={{ ...cjkText('600', 17, 24), marginTop: space.s }}>{block.t}</T>;
    case 'list':
      return (
        <View style={{ gap: space.s }}>
          {block.items.map((item, i) =>
            calloutPrefix && plain(item).startsWith(calloutPrefix) ? (
              <View key={i} style={{ backgroundColor: color.apricot, borderRadius: radius.field, borderWidth: border.width, borderColor: color.cocoa, padding: space.m }}>
                <Body blocks={item} calloutPrefix={calloutPrefix} />
              </View>
            ) : (
              <View key={i} style={{ flexDirection: 'row', gap: space.s }}>
                <T kind="label" tone="terracottaDeep" style={{ width: 22, textAlign: 'right', fontSize: 14, lineHeight: 22 }}>
                  {block.ordered ? `${block.start + i}.` : '•'}
                </T>
                <View style={{ flex: 1, gap: space.xs }}>
                  <Body blocks={item} calloutPrefix={calloutPrefix} />
                </View>
              </View>
            ),
          )}
        </View>
      );
    case 'table':
      // A table reads badly at phone width, so each row becomes a small card with its first cell as the title.
      return (
        <View style={{ gap: space.s }}>
          {block.rows.map((row, i) => (
            <View
              key={i}
              style={{ backgroundColor: color.base200, borderRadius: radius.field, borderWidth: border.width, borderColor: color.cocoa, padding: space.m, gap: space.xs }}
            >
              {row.map((cell, j) => (
                <T key={j} kind="body" style={j === 0 ? { fontWeight: '700' } : { fontSize: 14.5, lineHeight: 22 }}>
                  <Segments segs={cell} />
                </T>
              ))}
            </View>
          ))}
        </View>
      );
    case 'quote':
      return (
        <View style={{ borderLeftWidth: 3, borderLeftColor: color.sage, paddingLeft: space.m }}>
          <Body blocks={block.blocks} calloutPrefix={calloutPrefix} />
        </View>
      );
    case 'code':
      return <T style={{ fontFamily: fonts.sans, fontSize: 13, color: color.mute }}>{block.t}</T>;
  }
}

function Segments({ segs }: { segs: Seg[] }) {
  return segs.map((seg, i) => {
    const style = [seg.b ? { fontWeight: '700' as const } : null, seg.href ? { color: color.primary, textDecorationLine: 'underline' as const } : null];
    if (!seg.href) {
      return (
        <RNText key={i} style={style}>
          {seg.t}
        </RNText>
      );
    }
    return (
      <RNText key={i} style={style} accessibilityRole="link" onPress={() => openExternal(seg.href ?? '')}>
        {seg.t}
      </RNText>
    );
  });
}
