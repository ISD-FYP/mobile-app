import Svg, { Ellipse, Path } from 'react-native-svg';
import { type StyleProp, type ViewStyle } from 'react-native';

import { color } from '../tokens';

type Props = {
  size?: number;
  /** An earned paw is terracotta with a cocoa outline. A day without records is a dashed outline paw. */
  on?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Paw stamp: the reward motif. One per correct trip (UI.md section 1). */
export function Paw({ size = 26, on = true, style }: Props) {
  const toes = [
    { cx: 4.6, cy: 10.2, rot: -28 },
    { cx: 9.5, cy: 5.6, rot: -10 },
    { cx: 14.7, cy: 5.6, rot: 10 },
    { cx: 19.4, cy: 10.2, rot: 28 },
  ];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {toes.map((t) => (
        <Ellipse
          key={t.cx}
          cx={t.cx}
          cy={t.cy}
          rx={t.cx < 6 || t.cx > 18 ? 2 : 2.1}
          ry={t.cx < 6 || t.cx > 18 ? 2.7 : 2.8}
          transform={`rotate(${t.rot} ${t.cx} ${t.cy})`}
          {...pawPaint(on)}
        />
      ))}
      <Path
        d="M12 10.4c-3.1 0-6.1 2.9-6.1 5.5 0 1.9 1.5 2.9 3.2 2.6 1-.2 1.9-.6 2.9-.6s1.9.4 2.9.6c1.7.3 3.2-.7 3.2-2.6 0-2.6-3-5.5-6.1-5.5z"
        {...pawPaint(on)}
      />
    </Svg>
  );
}

function pawPaint(on: boolean) {
  return on
    ? { fill: color.terracotta, stroke: color.cocoa, strokeWidth: 1.3, strokeLinejoin: 'round' as const }
    : { fill: 'none', stroke: color.cocoa, strokeWidth: 1.3, strokeLinejoin: 'round' as const, strokeDasharray: '3 3' };
}
