import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const CHANNEL = "timers";
const native = Platform.OS !== "web";

// While the app is open the step screen rings and shows the timer itself, so the banner stays away.
if (native) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: false, shouldShowList: false }),
  });
}

let ready: Promise<boolean> | null = null;

/** Asks once, the first time a timer starts: that is when the reason is obvious. */
function prepare(): Promise<boolean> {
  ready ??= (async () => {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: "Coffee timers",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "timer_done.wav",
        vibrationPattern: [0, 250, 150, 250],
      });
    }
    const now = await Notifications.getPermissionsAsync();
    if (now.granted) return true;
    if (!now.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  })().then((ok) => { if (!ok) ready = null; return ok; }, () => { ready = null; return false; });
  return ready;
}

/** Schedules the "time is up" alert for when the phone is locked or another app is open. */
export async function scheduleAlert(a: { endAt: number; title: string; body: string; url: string }): Promise<string | null> {
  if (!native || !(await prepare()) || a.endAt - Date.now() < 1000) return null;
  try {
    return await Notifications.scheduleNotificationAsync({
      content: { title: a.title, body: a.body, sound: "timer_done.wav", data: { url: a.url }, interruptionLevel: "timeSensitive" },
      // alarmClock is not deferred by battery saving. Without the permission Android falls back to best effort.
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.endAt, channelId: CHANNEL, delivery: "alarmClock" },
    });
  } catch {
    return null;
  }
}

/** Android 14 and later start without permission for exact alarms, and then an alert can come minutes late. */
export async function mayBeLate(): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  try { return !(await Notifications.getExactAlarmPermissionsAsync()).granted; } catch { return false; }
}

/** Also takes away an alert that has rung: once the timer is dealt with, tapping an old one would open the recipe again. */
export async function cancelAlert(id: string | null | undefined): Promise<void> {
  if (!native || !id) return;
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
  await Notifications.dismissNotificationAsync(id).catch(() => {});
}
