import Svg, { Circle, Path } from 'react-native-svg';

import { color } from '../tokens';

type IconProps = { color?: string; size?: number };

/**
 * Line icons on a 24px grid: 2px cocoa stroke, round caps and joins (UI.md section 12).
 * They are decorative: the tappable element around each one carries the accessibility label.
 */
const base = (p: IconProps) => ({
  width: p.size ?? 24,
  height: p.size ?? 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: p.color ?? color.cocoa,
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const HouseIcon = (p: IconProps) => (
  <Svg {...base(p)}>
    <Path d="M4 11.2 12 4.5l8 6.7V20H4z" />
    <Path d="M9.5 20v-4.2a2.5 2.5 0 0 1 5 0V20" />
  </Svg>
);

export const RouteIcon = (p: IconProps) => (
  <Svg {...base(p)}>
    <Path d="M6.5 18.5c7 0-1-13 11-13" />
    <Circle cx="5.5" cy="18.5" r="2" />
    <Circle cx="18.5" cy="5.5" r="2" />
  </Svg>
);

export const BookIcon = (p: IconProps) => (
  <Svg {...base(p)}>
    <Path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z" />
    <Path d="M19 18H7.5A2.5 2.5 0 0 0 5 20.5" />
  </Svg>
);

export const DogIcon = (p: IconProps) => (
  <Svg {...base(p)}>
    <Path d="M7 9.5 5 5l4.2 1.6a7.5 7.5 0 0 1 5.6 0L19 5l-2 4.5a6.5 6.5 0 1 1-10 0z" />
    <Path d="M9.8 13.2h.01M14.2 13.2h.01" />
  </Svg>
);
