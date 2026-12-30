import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { AppState, Linking, Platform } from "react-native";

import { findTrouble, type Trouble } from "@/timer/alerts";
import { useTimer } from "@/timer/TimerProvider";
import { Group, Row, toast } from "@/ui";

/** Android has a page for just this app's notifications. iPhone lists them on the app's own page. */
export async function openAlertSettings(): Promise<void> {
  const app = Constants.expoConfig?.android?.package;
  if (Platform.OS === "android" && app) {
    try { return await Linking.sendIntent("android.settings.APP_NOTIFICATION_SETTINGS", [{ key: "android.provider.extra.APP_PACKAGE", value: app }]); } catch { /* some phones lack that page */ }
  }
  await Linking.openSettings().catch(() => {});
}

/** What keeps a timer from ringing on time, or null. Looks again whenever you come back to the screen or from the settings. */
export function useTrouble(): [Trouble, (next: Trouble) => void] {
  const [trouble, setTrouble] = useState<Trouble>(null);
  useFocusEffect(useCallback(() => {
    let live = true;
    const look = () => { void findTrouble().then((t) => { if (live) setTrouble(t); }); };
    look();
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") look(); });
    return () => { live = false; sub.remove(); };
  }, []));
  return [trouble, setTrouble];
}

/** Shown only when the phone would keep a timer quiet. */
export function TimerAlerts() {
  const [trouble, setTrouble] = useTrouble();
  const { timer, done, rearm } = useTimer();

  const allowExact = async () => {
    try {
      if (!(await Notifications.requestExactAlarmPermissionsAsync()).granted) return;
      setTrouble(null);
      // An alarm keeps the kind it was set with, so a timer that is already running has to be set again.
      const all = !timer || done || (await rearm());
      toast(all ? "Timers will ring on time" : "Your next timer will ring on time", { icon: "check" });
    } catch {
      await Linking.openSettings().catch(() => {});
    }
  };

  if (!trouble) return null;
  return (
    <Group title="Timers">
      {trouble === "off"
        ? <Row icon="clock" title="Turn on timer alerts" note="Alerts or their sound are off for Coffee Ghor, so a timer can't ring while the phone is locked. This opens the settings." onPress={() => { void openAlertSettings(); }} />
        : <Row icon="clock" title="Let timers ring on time" note="Android may hold a timer back to save battery. Allow alarms and it rings when the time is up." onPress={() => { void allowExact(); }} />}
    </Group>
  );
}
