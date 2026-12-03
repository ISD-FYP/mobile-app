import { describe, expect, it } from 'vitest';

import { lessons, mainLessons, sideTracks, stageOfLesson } from '@content/journey';

import { isDone, lessonStates, todaysLesson } from '@/domain/journey';
import type { JourneyProgress } from '@/domain/schema';

const done = (...ids: string[]): JourneyProgress => ids.map((cardId) => ({ cardId, status: 'done' }));
const ids = (lessons: { id: string }[], states: Record<string, string>, state: string) => lessons.filter((l) => states[l.id] === state).map((l) => l.id);

describe('the main path', () => {
  it('starts on the first lesson and locks everything after it', () => {
    const states = lessonStates(mainLessons, [], 'preparation', true);
    expect(ids(mainLessons, states, 'current')).toEqual(['m01']);
    expect(ids(mainLessons, states, 'locked')).toEqual(mainLessons.slice(1).map((l) => l.id));
  });

  it('moves to the next lesson once the current one is done', () => {
    const states = lessonStates(mainLessons, done('m01'), 'preparation', true);
    expect(states.m01).toBe('done');
    expect(ids(mainLessons, states, 'current')).toEqual(['m02']);
  });

  it('locks the observation unit until the puppy has arrived', () => {
    const states = lessonStates(mainLessons, done('m01', 'm02'), 'preparation', true);
    expect(states.m03).toBe('locked');
    expect(lessonStates(mainLessons, done('m01', 'm02'), 'observe', true).m03).toBe('current');
  });

  it('locks the establishment unit until day 4, even if the owner raced ahead', () => {
    expect(lessonStates(mainLessons, done('m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07'), 'observe', true).m08).toBe('locked');
    expect(lessonStates(mainLessons, done('m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07'), 'establish', true).m08).toBe('current');
  });

  it('names the last lesson as today\'s once the whole path is done', () => {
    const progress = done(...mainLessons.map((l) => l.id));
    expect(todaysLesson(mainLessons, lessonStates(mainLessons, progress, 'consolidate', true))?.id).toBe('m19');
  });
});

describe('side tracks', () => {
  it('open one lesson at a time and ignore the plan stage', () => {
    for (const track of sideTracks) {
      const states = lessonStates(track.lessons, [], 'preparation', false);
      expect(states[track.lessons[0]!.id]).toBe('current');
      expect(states[track.lessons[1]!.id]).toBe('locked');
      expect(isDone(done(track.lessons[0]!.id), track.lessons[0]!.id)).toBe(true);
    }
  });
});

describe('lesson content', () => {
  it('has unique ids and a stage for every lesson', () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
    expect(Object.keys(stageOfLesson).length).toBe(lessons.length);
  });
});
