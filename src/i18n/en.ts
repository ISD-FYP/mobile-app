import type { Dict } from './zh-CN';

/** English interface strings. Content cards stay Chinese whatever the interface language is. */
const en: Dict = {
  'tab.today': 'Today',
  'tab.journey': 'Journey',
  'tab.kb': 'Library',
  'tab.dog': 'My dog',

  'today.title': 'Today',
  'today.stage': (day: number) => `Observe · day ${day}`,
  'today.windows': "Today's windows",

  'now.kind.meal': 'After a meal',
  'now.unit.minutes': 'min',
  'now.line.meal': 'A high-risk window after breakfast. Take it to the pad and wait up to 3 minutes.',
  'now.go': 'Taking it now',

  'quick.wokeUp': 'Just woke up',
  'quick.played': 'Just played',

  'window.wake': 'Wake up',
  'window.meal': 'After a meal',

  'log.ok': 'On the pad',
  'log.miss': 'Elsewhere',
  'log.none': "Didn't go",

  'result.ok': (time: string) => `On the pad · ${time}`,

  'streak.label': (n: number) => `${n} days in a row (self-reported, no sensors yet)`,
  'streak.spoken': (n: number) => `${n} days in a row`,

  'dog.language': 'Language',
  'dog.languageHint': 'Content stays in Chinese.',

  'journey.placeholder': 'The roadmap arrives in the next step: lesson cards for the five housetraining stages.',
  'kb.placeholder': 'The library arrives in the next step: the puppy guide, search, and the source conflicts.',
  'dog.placeholder': 'Profile, Setup, and settings arrive in the steps after that.',

  'notfound.title': "This page doesn't exist",
  'notfound.back': 'Back to today',
};

export default en;
