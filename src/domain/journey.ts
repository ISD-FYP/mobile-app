/**
 * Which tiles are done, current, or locked. A track is walked in order: done tiles first, then
 * one current tile, everything after it locked. On the main path the current tile is also locked
 * until the plan has reached its unit's stage.
 */
import { stageOfLesson, type Lesson } from '@content/journey';

import type { JourneyProgress, Stage } from './schema';
import { STAGES } from './progression';

export type LessonState = 'done' | 'current' | 'locked';

export function lessonStates(lessons: Lesson[], progress: JourneyProgress, stage: Stage, gated: boolean): Record<string, LessonState> {
  const done = new Set(progress.filter((p) => p.status === 'done').map((p) => p.cardId));
  const out: Record<string, LessonState> = {};
  let reached = false;
  for (const lesson of lessons) {
    if (done.has(lesson.id)) {
      out[lesson.id] = 'done';
      continue;
    }
    if (!reached) {
      reached = true;
      const tooFarAhead = gated && STAGES.indexOf(stageOfLesson[lesson.id] ?? 'preparation') > STAGES.indexOf(stage);
      out[lesson.id] = tooFarAhead ? 'locked' : 'current';
    } else {
      out[lesson.id] = 'locked';
    }
  }
  return out;
}

/** The lesson for today: the current tile of the main path, or the last one once all are done. */
export function todaysLesson(lessons: Lesson[], states: Record<string, LessonState>): Lesson | null {
  return lessons.find((l) => states[l.id] === 'current') ?? lessons[lessons.length - 1] ?? null;
}

export function isDone(progress: JourneyProgress, id: string): boolean {
  return progress.some((p) => p.cardId === id && p.status === 'done');
}
