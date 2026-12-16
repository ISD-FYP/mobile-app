import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, type StyleProp, type ViewStyle } from 'react-native';

/**
 * The paper puppy as a four-frame sheet (bo_o style, hardcoded for the home-page demo): frame 1 is
 * the resting face, 2 blinks, 3 has the tongue out, 4 winks. The four frames share one canvas and
 * are pixel-aligned, so an action is the matching frame swapping in over frame 1, then out again.
 */

/** One action: the frame it swaps in and how long it stays (the cutout demo GIFs' rhythm). */
type DogAction = 'blink' | 'tongue' | 'wink';
const ACTION: Record<DogAction, { frame: 1 | 2 | 3 | 4; ms: number }> = {
  blink: { frame: 2, ms: 130 },
  tongue: { frame: 3, ms: 700 },
  wink: { frame: 4, ms: 500 },
};

/** The demo blink GIF cycles every 1230ms; the owner asked for three times that between blinks. */
const BLINK_EVERY = 3690;
/** Tongue and wink are guests, not a metronome: one shows up somewhere inside this window. */
const GUEST_WINDOW: [number, number] = [12_000, 24_000];
/** How long the page waits before the first blink, so the dog is seen to be alive. */
const FIRST_BLINK = 1500;

const FRAMES = [
  require('../../../assets/images/dog/bo_o_1.png'),
  require('../../../assets/images/dog/bo_o_2.png'),
  require('../../../assets/images/dog/bo_o_3.png'),
  require('../../../assets/images/dog/bo_o_4.png'),
] as const;

/** The shared sheet size; every style is cut to the same canvas, so one ratio fits them all. */
const SHEET = { width: 800, height: 715 };

const jitter = (ms: number, spread = 0.25) => ms * (1 - spread + Math.random() * 2 * spread);
const between = ([lo, hi]: [number, number]) => lo + Math.random() * (hi - lo);

type Props = {
  /** The box width; the height follows the sheet's ratio. */
  width: number;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * The living dog. Idle, it blinks on the demo's rhythm slowed to a third of the frequency, and a
 * tongue or a wink wanders in now and then. A tap answers right away with one of those two, the
 * way a dog reacts to being poked (the squash is the press state, UI.md section 6).
 */
export function DogSprite({ width, onPress, accessibilityLabel = '小狗', style }: Props) {
  const [action, setAction] = useState<DogAction | null>(null);
  const ending = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set by the effect below, so a tap can cut into whatever the idle plan is doing.
  const playRef = useRef<(next: DogAction, force?: boolean) => void>(() => {});

  useEffect(() => {
    const ids: ReturnType<typeof setTimeout>[] = [];
    const after = (ms: number, fn: () => void) => ids.push(setTimeout(fn, ms));

    const rest = () => {
      if (ending.current) clearTimeout(ending.current);
      ending.current = null;
      setAction(null);
    };
    /** Shows one action; a guest that lands mid-blink is dropped, its next visit will do. */
    const play = (next: DogAction, force = false) => {
      if (ending.current && !force) return;
      rest();
      setAction(next);
      ending.current = setTimeout(rest, ACTION[next].ms);
    };
    playRef.current = play;

    const blink = () => {
      play('blink');
      after(jitter(BLINK_EVERY), blink);
    };
    const guest = () => {
      play(Math.random() < 0.5 ? 'tongue' : 'wink');
      after(between(GUEST_WINDOW), guest);
    };
    after(FIRST_BLINK, blink);
    after(between(GUEST_WINDOW), guest);

    return () => {
      ids.forEach(clearTimeout);
      rest();
      playRef.current = () => {};
    };
  }, []);

  const tap = () => {
    onPress?.();
    playRef.current(Math.random() < 0.5 ? 'tongue' : 'blink', true);
  };

  const visible = action === null ? 0 : ACTION[action].frame - 1;
  const height = (width * SHEET.height) / SHEET.width;

  return (
    <Pressable
      onPress={tap}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => [{ width, height }, pressed && { transform: [{ translateY: 2 }, { scale: 0.97 }] }, style]}
    >
      {FRAMES.map((source, i) => (
        <Image key={i} source={source} style={{ position: 'absolute', width: '100%', height: '100%', opacity: i === visible ? 1 : 0 }} />
      ))}
    </Pressable>
  );
}
