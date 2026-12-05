import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Redirect, router } from 'expo-router';

import { mainLessons, units } from '@content/journey';

import { useT, type Translate } from '@/i18n';

import { deleteEvent, logEntry, markAlerted, setStage } from '@/data/actions';
import { hhmm, localDateKey, localMidnight } from '@/data/clock';
import { useHub } from '@/data/hub';
import { useNow } from '@/data/now';
import { useAppData } from '@/data/hooks';
import { hubEventsOnDay, hubSawAccident, isSuspect, SHOW_DEVICE_STREAK, type HubEvent } from '@/domain/hub';
import { lessonStates, todaysLesson } from '@/domain/journey';
import { arrivalDay, effectiveStage, proposalFor, waitingAfterAccident, type Proposal } from '@/domain/progression';
import type { AnyRuleId, RuleId } from '@/domain/scheduling/rules';
import { generateWindows, minutesUntil, openUntil, type WindowKind } from '@/domain/scheduling/windows';
import { initialPlan, type Dog, type Event, type EventType, type Routine } from '@/domain/schema';
import { computeStreak } from '@/domain/streak';

import { Button } from '@/theme/components/Button';
import { Card } from '@/theme/components/Card';
import { Chip, SectionLabel } from '@/theme/components/Chip';
import { NowCard } from '@/theme/components/NowCard';
import { Paw } from '@/theme/components/Paw';
import { Screen } from '@/theme/components/Screen';
import { Streak } from '@/theme/components/Streak';
import { T } from '@/theme/components/Text';
import { WindowRow, type WindowStatus } from '@/theme/components/WindowRow';
import { cjkText } from '@/theme/styles';
import { border, color, radius, space } from '@/theme/tokens';
import { PawBurst, RuleSheet, Toast, useToast } from '@/ui/feedback';
import { LogSheet, stageKey, type LogRequest } from '@/ui/parts';

type KindKey = 'window.wake' | 'window.meal' | 'window.interval' | 'window.bed';
type NowKindKey = 'now.kind.wake' | 'now.kind.meal' | 'now.kind.interval' | 'now.kind.bed';
type LineKey = 'now.line.wake' | 'now.line.meal' | 'now.line.interval' | 'now.line.bed';
type ToastKey = 'log.toast.ok' | 'log.toast.miss' | 'log.toast.none' | 'log.toast.deleted';

const kindKey: Record<WindowKind, KindKey> = { wake: 'window.wake', meal: 'window.meal', interval: 'window.interval', bed: 'window.bed' };
const nowKindKey: Record<WindowKind, NowKindKey> = { wake: 'now.kind.wake', meal: 'now.kind.meal', interval: 'now.kind.interval', bed: 'now.kind.bed' };
const lineKey: Record<WindowKind, LineKey> = { wake: 'now.line.wake', meal: 'now.line.meal', interval: 'now.line.interval', bed: 'now.line.bed' };
const logKey: Record<EventType, 'log.ok' | 'log.miss' | 'log.none'> = { correct: 'log.ok', accident: 'log.miss', no_go: 'log.none', skipped: 'log.none' };
const toastKey: Record<EventType, ToastKey> = { correct: 'log.toast.ok', accident: 'log.toast.miss', no_go: 'log.toast.none', skipped: 'log.toast.none' };

/** The rules behind a window, for "why this time". Team settings always come last. */
function ruleIds(kind: WindowKind, ruleId: RuleId): AnyRuleId[] {
  if (kind === 'meal') return ['timing.mealWindow', 'timing.highRisk', 'team.params'];
  if (kind === 'interval') {
    return ruleId === 'sfspca.extend' ? ['sfspca.bladder', 'sfspca.extend', 'akc.bladderMax', 'team.params'] : ['sfspca.bladder', 'akc.bladderMax', 'team.params'];
  }
  return [kind === 'wake' ? 'timing.wake' : 'timing.bed', 'timing.highRisk', 'team.params'];
}

const byTime = (a: Event, b: Event) => a.ts.localeCompare(b.ts);
const timeOf = (event: { ts: string }) => hhmm(Date.parse(event.ts));

type DeviceLineKey = 'hub.event.warmOnPad' | 'hub.event.warmOffPad' | 'hub.event.warm' | 'hub.event.seenOnPad' | 'hub.event.seenOffPad' | 'hub.event.seen' | 'hub.event.suspect' | 'hub.event.signal' | 'hub.event.end';
type SourceKey = 'hub.source.thermal' | 'hub.source.camera' | 'hub.source.scale' | 'hub.source.feeder' | 'hub.source.owner';
const sourceKey: Record<HubEvent['source'], SourceKey> = {
  thermal: 'hub.source.thermal',
  camera: 'hub.source.camera',
  scale: 'hub.source.scale',
  feeder: 'hub.source.feeder',
  owner: 'hub.source.owner',
};
const NO_DEVICE_EVENTS: HubEvent[] = [];

/** What a device event says in the owner's words. The thermal sensor reports a warm spot; the camera reports what it saw. */
function deviceLine(event: HubEvent, t: Translate): string {
  let key: DeviceLineKey;
  if (event.type === 'pre_signal') key = 'hub.event.signal';
  else if (event.type === 'eliminate_end') key = 'hub.event.end';
  else if (event.source === 'thermal') key = event.zone === 'on_pad' ? 'hub.event.warmOnPad' : event.zone === 'off_pad' ? 'hub.event.warmOffPad' : 'hub.event.warm';
  else if (isSuspect(event)) key = 'hub.event.suspect';
  else key = event.zone === 'on_pad' ? 'hub.event.seenOnPad' : event.zone === 'off_pad' ? 'hub.event.seenOffPad' : 'hub.event.seen';
  const line = t(key);
  // The camera's suspect wording already says it is unconfirmed; a warm spot has to be told.
  return key !== 'hub.event.suspect' && event.type === 'eliminate_start' && isSuspect(event) ? `${line} · ${t('hub.event.unconfirmed')}` : line;
}

/** Today (TODAY-02 to 05, 09): what to do now, the day's windows, one-tap logging, the timeline, and the streaks. */
export default function TodayScreen() {
  const { dog, routine } = useAppData();
  const now = useNow();
  if (!dog || !routine) return <Redirect href="/onboarding" />;
  return <TodayBody dog={dog} routine={routine} now={now} />;
}

function TodayBody({ dog, routine, now }: { dog: Dog; routine: Routine; now: number }) {
  const { t } = useT();
  const { events, planState, alerts, progress } = useAppData();
  const plan = planState ?? initialPlan(now);
  const [sheet, setSheet] = useState<LogRequest | null>(null);
  const [rule, setRule] = useState<{ ids: AnyRuleId[]; title: string } | null>(null);
  const [dismissed, setDismissed] = useState<Proposal | null>(null);
  const [burst, setBurst] = useState(0);
  const toast = useToast();

  const dayKey = localDateKey(now);
  // Device events are read from the hub while it is online and are never stored here (ADR 0004).
  const hub = useHub();
  const deviceEvents = hub.status === 'online' ? hubEventsOnDay(hub.today, dayKey) : NO_DEVICE_EVENTS;
  // Cheap to build, so they are rebuilt on every tick rather than memoised.
  const windows = generateWindows({ birthDate: dog.birthDate, routine, dateKey: dayKey, now: localMidnight(dayKey).getTime() });
  const todayEvents = events.filter((e) => localDateKey(Date.parse(e.ts)) === dayKey).sort(byTime);
  // The timeline holds both kinds of record, newest first.
  const timeline = [
    ...todayEvents.map((event) => ({ at: Date.parse(event.ts), kind: 'owner' as const, event })),
    ...deviceEvents.map((event) => ({ at: Date.parse(event.ts), kind: 'device' as const, event })),
  ].sort((a, b) => b.at - a.at);
  const logged = new Map(todayEvents.flatMap((e) => (e.windowId ? [[e.windowId, e] as const] : [])));
  const alerted = new Set(alerts.map((a) => a.windowId));
  const streak = computeStreak(events, now);
  const online = hub.status === 'online';

  const day = arrivalDay(dog, now);
  const stage = effectiveStage(plan, dog, now);
  const offered = proposalFor(stage, streak.days, plan, now);
  const proposal = offered === dismissed ? null : offered;
  const waiting = waitingAfterAccident(plan, now);
  const states = lessonStates(mainLessons, progress, stage, true);
  const lesson = todaysLesson(mainLessons, states);

  // The window the now card is about: the first one that still wants an action.
  const focus = windows.find((w, i) => !logged.has(w.id) && (now < openUntil(windows, i) || w.start > now)) ?? null;
  // The banner shows once per window: while it is open and nothing is logged for it.
  const banner = windows.find((w) => !logged.has(w.id) && !alerted.has(w.id) && now >= w.start && now < w.end) ?? null;
  // An accident the owner logged, or one a device confirmed off the pad: the same fact either way.
  const hadAccident = todayEvents.some((e) => e.type === 'accident') || hubSawAccident(deviceEvents);
  const hadNoGo = todayEvents.some((e) => e.type === 'no_go');
  const trips = todayEvents.length;
  const onPad = todayEvents.filter((e) => e.type === 'correct').length;

  const stageLabel = t(stageKey[stage]);
  const labels = {
    correct: t('log.ok'),
    accident: t('log.miss'),
    noGo: t('log.none'),
    rule: t('window.rule'),
    upcoming: t('window.upcoming'),
    unlogged: t('window.unlogged'),
    add: t('window.add'),
  };

  const pick = async (type: EventType, request: LogRequest) => {
    if (request.edit) await deleteEvent(request.edit.id);
    await logEntry({ now, type, windowId: request.windowId, note: request.note });
    setSheet(null);
    toast.show(t(toastKey[type]));
    if (type === 'correct') setBurst((b) => b + 1);
  };

  const nameOf = (windowId?: string) => {
    const w = windows.find((x) => x.id === windowId);
    return w ? t(kindKey[w.kind]) : '';
  };

  const openLesson = (id: string) => router.push({ pathname: '/lesson', params: { id } });

  const mins = focus ? minutesUntil(focus.start, now) : 0;
  const open = Boolean(focus && now >= focus.start);

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: space.s, alignSelf: 'flex-start' }}>
          <Chip tone="peach">{day ? t('today.stage', stageLabel, day) : stageLabel}</Chip>
          {online ? <Chip dot="sage">{t('hub.online')}</Chip> : null}
        </View>
        <T kind="title" style={{ marginTop: 6 }}>
          {t('today.title')}
        </T>

        {stage === 'preparation' ? (
          <>
            <NowCard
              style={{ marginTop: space.m }}
              kicker={stageLabel}
              value={t('profile.notArrived')}
              valueStyle={{ fontSize: 30, lineHeight: 36 }}
              line={t('onboarding.notYetBody')}
              buttonLabel={t('dog.setup')}
              onPress={() => router.push('/setup')}
            />
            {lesson ? <LessonCard lessonId={lesson.id} onOpen={openLesson} t={t} /> : null}
          </>
        ) : (
          <>
            {banner ? (
              <Banner
                kind={banner.kind}
                onTook={() => {
                  void markAlerted({ id: banner.id, windowId: banner.id, now });
                  setSheet({ windowId: banner.id });
                }}
                onLater={() => void markAlerted({ id: banner.id, windowId: banner.id, now })}
                t={t}
              />
            ) : null}

            {focus ? (
              <NowCard
                style={{ marginTop: space.m }}
                state={open ? 'due' : 'upcoming'}
                kicker={t(nowKindKey[focus.kind])}
                value={open ? t('today.now') : mins < 60 ? String(mins) : String(Math.floor(mins / 60))}
                unit={open ? undefined : mins < 60 ? t('now.unit.minutes') : t('now.unit.hours', mins % 60)}
                valueStyle={open ? { fontSize: 34, lineHeight: 40 } : undefined}
                line={t(lineKey[focus.kind])}
                buttonLabel={t('now.go')}
                onPress={() => setSheet({ windowId: focus.id })}
              />
            ) : (
              <Card tone="sagePale" emphasis style={{ marginTop: space.m, minHeight: 200, alignItems: 'center', justifyContent: 'center', gap: space.xs }}>
                <Paw size={44} />
                <T kind="heading" style={{ textAlign: 'center' }}>
                  {t('today.allDone')}
                </T>
                <T kind="body" style={{ textAlign: 'center' }}>
                  {trips ? t('today.summary', trips, onPad) : t('today.summaryEmpty')}
                </T>
              </Card>
            )}

            <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.m }}>
              <Button variant="ghost" size="sm" block onPress={() => setSheet({ note: 'woke' })}>
                {t('quick.wokeUp')}
              </Button>
              <Button variant="ghost" size="sm" block onPress={() => setSheet({ note: 'played' })}>
                {t('quick.played')}
              </Button>
            </View>
            <T kind="caption" style={{ marginTop: space.xs, marginHorizontal: space.xs }}>
              {t('quick.hint')}
            </T>

            {hadAccident ? <TipCard title={t('branch.accidentTitle')} body={t('branch.accidentBody')} cta={t('branch.accidentCta')} onPress={() => openLesson('m11')} /> : null}
            {hadNoGo ? <TipCard title={t('branch.noGoTitle')} body={t('branch.noGoBody')} cta={t('branch.noGoCta')} onPress={() => openLesson('m10')} /> : null}

            {waiting ? (
              <T kind="caption" style={{ marginTop: space.m, marginHorizontal: space.xs }}>
                {t('wait.notice', localDateKey(Date.parse(plan.waitUntil ?? '')))}
              </T>
            ) : null}

            {proposal ? (
              <Card emphasis style={{ marginTop: space.m }}>
                <T kind="heading" style={{ fontSize: 20 }}>
                  {t(proposal === 'expand' ? 'proposal.expandTitle' : 'proposal.consolidateTitle')}
                </T>
                <T kind="body" style={{ marginTop: space.xs }}>
                  {proposal === 'expand' ? t('proposal.expandBody', streak.days) : t('proposal.consolidateBody')}
                </T>
                <T kind="caption" style={{ marginTop: space.xs }}>
                  {t('proposal.ruleNote')}
                </T>
                <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.m, flexWrap: 'wrap' }}>
                  <Button variant="primary" size="sm" onPress={() => void setStage(proposal, now)}>
                    {t('proposal.confirm')}
                  </Button>
                  <Button variant="ghost" size="sm" onPress={() => setDismissed(proposal)}>
                    {t('common.later')}
                  </Button>
                </View>
              </Card>
            ) : null}

            {lesson ? <LessonCard lessonId={lesson.id} onOpen={openLesson} t={t} /> : null}

            <SectionLabel style={{ marginTop: space.l }}>{t('today.windows')}</SectionLabel>
            <View style={{ gap: space.s, marginTop: space.xs }}>
              {windows.map((w, i) => {
                const log = logged.get(w.id);
                const status: WindowStatus = log ? 'logged' : now < w.start ? 'upcoming' : now < openUntil(windows, i) ? 'open' : 'unlogged';
                return (
                  <WindowRow
                    key={w.id}
                    time={hhmm(w.start)}
                    name={t(kindKey[w.kind])}
                    status={status}
                    log={log}
                    labels={labels}
                    onLog={(type) => void pick(type, { windowId: w.id })}
                    onEdit={(e) => setSheet({ edit: e, windowId: e.windowId, note: e.note })}
                    onRule={() => setRule({ ids: ruleIds(w.kind, w.ruleId), title: t('window.ruleSpoken', t(kindKey[w.kind]), hhmm(w.start)) })}
                  />
                );
              })}
            </View>

            <SectionLabel style={{ marginTop: space.l }}>{t('timeline.title')}</SectionLabel>
            {timeline.length === 0 ? (
              <T kind="body" style={{ marginTop: space.xs, marginHorizontal: space.xs }}>
                {t('timeline.empty')}
              </T>
            ) : (
              <View style={{ gap: space.xs, marginTop: space.xs }}>
                {timeline.map((row) =>
                  row.kind === 'device' ? (
                    <DeviceRow key={`hub:${row.event.id}`} event={row.event} t={t} />
                  ) : (
                    <TimelineRow
                      key={row.event.id}
                      event={row.event}
                      name={nameOf(row.event.windowId)}
                      onPress={() => setSheet({ edit: row.event, windowId: row.event.windowId, note: row.event.note })}
                      t={t}
                    />
                  ),
                )}
              </View>
            )}

            <Streak days={streak.days} label={t(online ? 'streak.labelOnline' : 'streak.label', streak.days)} spoken={t('streak.spoken', streak.days)} style={{ marginTop: space.m }} />
            <T kind="caption" style={{ marginTop: space.xs, marginHorizontal: space.xs }}>
              {t('streak.hint')}
            </T>

            {/* The device streak means something else than the self-reported one, so it is its own card with its own label (ADR 0003). It is off for the demo (SHOW_DEVICE_STREAK). */}
            {online && SHOW_DEVICE_STREAK ? (
              <>
                <Streak
                  days={hub.today.streak.days}
                  label={t('hub.streak.label', hub.today.streak.days)}
                  spoken={t('hub.streak.spoken', hub.today.streak.days)}
                  tone="paper"
                  quiet
                  style={{ marginTop: space.m }}
                />
                <T kind="caption" style={{ marginTop: space.xs, marginHorizontal: space.xs }}>
                  {t('hub.streak.hint')}
                </T>
              </>
            ) : null}
          </>
        )}
      </Screen>

      <Toast text={toast.text} paw={toast.text === t('log.toast.ok')} />
      <PawBurst burst={burst} />
      <LogSheet request={sheet} onClose={() => setSheet(null)} onPick={(type, request) => void pick(type, request)} onDelete={(event) => void deleteEvent(event.id).then(() => setSheet(null))} />
      {rule ? <RuleSheet ids={rule.ids} title={rule.title} onClose={() => setRule(null)} /> : null}
    </View>
  );
}

/** A short note with one action, for the moment after an accident or a trip that produced nothing (JOURNEY-04). */
function TipCard({ title, body, cta, onPress }: { title: string; body: string; cta: string; onPress: () => void }) {
  return (
    <Card tone="peach" style={{ marginTop: space.m }}>
      <T style={cjkText('600', 15.5, 21)}>{title}</T>
      <T kind="body" style={{ fontSize: 14.5, marginTop: 4 }}>
        {body}
      </T>
      <Button variant="ghost" size="sm" onPress={onPress} style={{ marginTop: space.s, alignSelf: 'flex-start' }}>
        {cta}
      </Button>
    </Card>
  );
}

/** "Today's lesson" (JOURNEY-02): the current tile of the main path. */
function LessonCard({ lessonId, onOpen, t }: { lessonId: string; onOpen: (id: string) => void; t: Translate }) {
  const lesson = mainLessons.find((l) => l.id === lessonId);
  if (!lesson) return null;
  const unit = units.find((u) => u.id === lesson.unit);
  return (
    <Card style={{ marginTop: space.m }}>
      <T kind="label" tone="mute" style={{ fontSize: 13 }}>
        {t('lesson.today')}
      </T>
      <T kind="heading" style={{ marginTop: 4 }}>
        {lesson.title}
      </T>
      {unit ? <T kind="caption">{unit.title}</T> : null}
      <Button variant="secondary" size="sm" onPress={() => onOpen(lesson.id)} style={{ marginTop: space.s, alignSelf: 'flex-start' }}>
        {t('lesson.open')}
      </Button>
    </Card>
  );
}

/** The reminder (TODAY-05). Salmon, with the two ways to answer it. */
function Banner({ kind, onTook, onLater, t }: { kind: WindowKind; onTook: () => void; onLater: () => void; t: Translate }) {
  return (
    <View style={{ marginTop: space.m, backgroundColor: color.secondary, borderRadius: radius.box, borderWidth: border.emphasis, borderColor: color.cocoa, padding: space.l }}>
      <T kind="label" tone="espresso" style={{ fontSize: 15 }}>
        {t('banner.title')} · {t(kindKey[kind])}
      </T>
      <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.s }}>
        <Button variant="ghost" size="sm" onPress={onTook}>
          {t('banner.took')}
        </Button>
        <Button variant="ghost" size="sm" onPress={onLater}>
          {t('banner.later')}
        </Button>
      </View>
    </View>
  );
}

/**
 * One event from a device, read from the hub (TODAY-09). It carries a chip that names the source,
 * and it has no edit action: it is the device's record, not an entry the owner made.
 */
function DeviceRow({ event, t }: { event: HubEvent; t: Translate }) {
  const line = deviceLine(event, t);
  const source = t(sourceKey[event.source]);
  return (
    <View accessible accessibilityLabel={`${line} · ${source}`} style={{ minHeight: 56, paddingVertical: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
        <T kind="number" tone="terracottaDeep" style={{ fontSize: 16, lineHeight: 20, minWidth: 46 }}>
          {timeOf(event)}
        </T>
        <T style={cjkText('400', 14, 18)}>{line}</T>
      </View>
      <Chip dot="info" style={{ marginTop: space.xs, marginLeft: space.m + 46 }}>
        {source}
      </Chip>
    </View>
  );
}

function TimelineRow({ event, name, onPress, t }: { event: Event; name: string; onPress: () => void; t: Translate }) {
  const extra = event.note === 'woke' ? t('timeline.woke') : event.note === 'played' ? t('timeline.played') : '';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 44 }}>
      <T kind="number" tone="terracottaDeep" style={{ fontSize: 16, lineHeight: 20, minWidth: 46 }}>
        {timeOf(event)}
      </T>
      <View style={{ flex: 1 }}>
        <T style={cjkText('600', 14, 18)}>
          {t(logKey[event.type])}
          {extra ? ` · ${extra}` : ''}
        </T>
        {name ? <T kind="caption">{name}</T> : null}
      </View>
    </Pressable>
  );
}
