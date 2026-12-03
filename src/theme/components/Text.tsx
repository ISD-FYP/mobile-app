import { Text as RNText, type TextProps } from 'react-native';

import { textStyle, type TextKind, type TextTone } from '../styles';

export type TProps = TextProps & { kind?: TextKind; tone?: TextTone };

/** App text. Pick a kind and, when needed, a tone; everything else is a plain RN Text prop. */
export function T({ kind, tone, style, ...rest }: TProps) {
  return <RNText {...rest} style={[textStyle(kind, tone), style]} />;
}
