import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { router } from 'expo-router';

import { useT } from '@/i18n';

import { updateSettings } from '@/data/actions';
import { startDemoClock } from '@/data/clock';
import { useNow } from '@/data/now';
import { useAppData } from '@/data/hooks';
import { downloadExport, resetAll } from '@/data/transfer';

import { Button } from '@/theme/components/Button';
import { Card } from '@/theme/components/Card';
import { TimeField } from '@/theme/components/Fields';
import { Screen } from '@/theme/components/Screen';
import { Sheet } from '@/theme/components/Sheet';
import { T } from '@/theme/components/Text';
import { cjkText, outline, pressed } from '@/theme/styles';
import { border, color, layout, radius, space } from '@/theme/tokens';
import { Toast, useToast } from '@/ui/feedback';
import { LanguageSwitch, ScreenHeader } from '@/ui/parts';

const SPEEDS = [1, 10, 60, 240];

/** Settings (SET-01): language, reminders, the demo clock, privacy, export, and reset. */
export default function SettingsScreen() {
  const { t } = useT();
  const { dog, settings } = useAppData();
  const now = useNow();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);

  const demo = settings.demoClock?.enabled ? settings.demoClock : null;
  const restartDemo = (startAt: string, speed: number) => void updateSettings({ demoClock: startDemoClock(startAt, speed) });
  const turnDemo = (on: boolean) =>
    void updateSettings(on ? { demoClock: startDemoClock(demo?.startAt ?? '07:00', demo?.speed ?? 60) } : { demoClock: undefined });

  const exportBackup = async () => {
    const result = await downloadExport(now);
    toast.show(t(result === 'downloaded' ? 'settings.exported' : 'settings.exportUnavailable'));
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <ScreenHeader title={t('settings.title')} />

        <Card style={{ marginTop: space.l }}>
          <T style={cjkText('600', 15.5, 21)}>{t('dog.language')}</T>
          <LanguageSwitch locale={settings.locale} t={t} />
          <T kind="caption" style={{ marginTop: space.s }}>
            {t('dog.languageHint')}
          </T>
        </Card>

        <Card style={{ marginTop: space.m }}>
          <SwitchRow title={t('settings.notifications')} hint={t('settings.notificationsHint')} value={settings.notificationsEnabled} onChange={(next) => void updateSettings({ notificationsEnabled: next })} />
          <SwitchRow title={t('settings.demo')} hint={t('settings.demoHint')} value={Boolean(demo)} onChange={turnDemo} last />
          {demo ? (
            <View style={{ borderTopWidth: border.divider, borderTopColor: color.base300, marginTop: space.s, paddingTop: space.m, gap: space.l }}>
              <TimeField label={t('settings.demoStart')} value={demo.startAt} onChange={(startAt) => restartDemo(startAt, demo.speed)} />
              <View>
                <T style={{ ...cjkText('600', 14, 20), marginBottom: space.s }}>{t('settings.demoSpeed')}</T>
                <View style={{ flexDirection: 'row', gap: space.s }}>
                  {SPEEDS.map((speed) => (
                    <SpeedPill key={speed} speed={speed} selected={speed === demo.speed} onPress={() => restartDemo(demo.startAt, speed)} />
                  ))}
                </View>
              </View>
              <Button variant="ghost" size="sm" onPress={() => restartDemo(demo.startAt, demo.speed)} style={{ alignSelf: 'flex-start' }}>
                {t('settings.demoRestart')}
              </Button>
            </View>
          ) : null}
        </Card>

        <Card tone="sagePale" style={{ marginTop: space.m }}>
          <T style={cjkText('600', 15.5, 21)}>{t('settings.privacy')}</T>
          <T kind="body" style={{ fontSize: 14.5, marginTop: space.xs }}>
            {t('settings.privacyBody')}
          </T>
        </Card>

        <Card style={{ marginTop: space.m, gap: space.s }}>
          <T style={cjkText('600', 15.5, 21)}>{t('settings.export')}</T>
          <T kind="caption">{t('settings.exportHint')}</T>
          <Button variant="secondary" size="sm" disabled={!dog} onPress={() => void exportBackup()} style={{ alignSelf: 'flex-start' }}>
            {t('settings.export')}
          </Button>
          {!dog ? <T kind="caption">{t('settings.exportMissing')}</T> : null}
        </Card>

        <Pressable
          accessibilityRole="button"
          onPress={() => setConfirming(true)}
          style={({ pressed: down }) => [
            { minHeight: layout.minTap, borderRadius: radius.pill, paddingHorizontal: space.l, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', marginTop: space.l, marginBottom: space.xxl },
            outline(border.width, color.error),
            down && pressed,
          ]}
        >
          <T kind="label" style={{ color: color.error }}>
            {t('settings.reset')}
          </T>
        </Pressable>
        <T kind="caption" style={{ marginTop: space.xs }}>
          {t('settings.resetHint')}
        </T>
      </Screen>

      <Sheet visible={confirming} onClose={() => setConfirming(false)} title={t('settings.reset')}>
        <T kind="body" style={{ marginBottom: space.l }}>
          {t('settings.resetHint')}
        </T>
        <View style={{ flexDirection: 'row', gap: space.s, paddingBottom: space.m }}>
          <Button variant="ghost" onPress={() => setConfirming(false)} style={{ flex: 1 }}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="primary"
            style={{ flex: 1, backgroundColor: color.error }}
            onPress={() => {
              void resetAll();
              setConfirming(false);
              router.replace('/onboarding');
            }}
          >
            {t('settings.resetConfirm')}
          </Button>
        </View>
      </Sheet>
      <Toast text={toast.text} paw={false} />
    </View>
  );
}

/** A titled switch with a line of explanation under it. */
function SwitchRow({ title, hint, value, onChange, last = false }: { title: string; hint: string; value: boolean; onChange: (next: boolean) => void; last?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, marginBottom: last ? 0 : space.s }}>
      <View style={{ flex: 1 }}>
        <T style={cjkText('600', 15.5, 21)}>{title}</T>
        <T style={{ ...cjkText('400', 13, 18, color.mute), marginTop: 2 }}>{hint}</T>
      </View>
      <Switch value={value} label={title} onChange={onChange} />
    </View>
  );
}

/** A pill switch, 52 by 30 (UI.md section 7 preview). */
function Switch({ value, label, onChange }: { value: boolean; label: string; onChange: (next: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      aria-checked={value}
      accessibilityLabel={label}
      onPress={() => onChange(!value)}
      style={{ width: 52, height: 30, borderRadius: 15, borderWidth: border.width, borderColor: color.cocoa, backgroundColor: value ? color.sage : color.base300, justifyContent: 'center', padding: 3 }}
    >
      <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: color.card, transform: [{ translateX: value ? 22 : 0 }] }} />
    </Pressable>
  );
}

function SpeedPill({ speed, selected, onPress }: { speed: number; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityLabel={`×${speed}`}
      onPress={onPress}
      style={{ flex: 1, minHeight: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: selected ? color.base200 : color.card, borderWidth: selected ? border.emphasis : border.width, borderColor: selected ? color.primary : color.cocoa }}
    >
      <T kind="label" style={{ fontSize: 14 }}>
        {`×${speed}`}
      </T>
    </Pressable>
  );
}
