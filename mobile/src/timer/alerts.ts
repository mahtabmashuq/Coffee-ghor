import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Android never changes the sound of a channel it already has, so a new sound needs a new name.
const CHANNEL = "timers-alarm", OLD_CHANNEL = "timers";
const RING = "timer_ring.wav";
/** The second alert, for a phone that lay in another room or was on a call at the first. */
const AGAIN = 45_000;
const native = Platform.OS !== "web";

const isTimer = (n: Notifications.Notification): boolean => String(n.request.content.data?.url).startsWith("/cook/");

// While the app is open an iPhone rings and shows the timer itself, so the banner stays away. Android has to ring here too:
// the app's own sound follows the media volume, which is often down, and only the alert plays as an alarm. It plays through
// its channel only when it also shows itself.
if (native) {
  Notifications.setNotificationHandler({
    handleNotification: async (n) => {
      const ring = Platform.OS === "android" && isTimer(n);
      return { shouldPlaySound: ring, shouldSetBadge: false, shouldShowBanner: ring, shouldShowList: ring };
    },
  });
}

/** Someone tapped a timer's alert. Returns what to do to stop listening. */
export function onAlertTap(run: () => void): () => void {
  if (!native) return () => {};
  const sub = Notifications.addNotificationResponseReceivedListener((r) => { if (isTimer(r.notification)) run(); });
  return () => sub.remove();
}

let ready: Promise<boolean> | null = null;

/** Asks once, the first time a timer starts: that is when the reason is obvious. */
function prepare(): Promise<boolean> {
  ready ??= (async () => {
    if (Platform.OS === "android") {
      await Notifications.deleteNotificationChannelAsync(OLD_CHANNEL).catch(() => {});
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: "Coffee timers",
        description: "Rings when a step is ready, even on silent",
        importance: Notifications.AndroidImportance.HIGH,
        sound: RING,
        vibrationPattern: [0, 400, 200, 400, 200, 400],
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        // Played as an alarm: silent mode and Do Not Disturb let those through.
        audioAttributes: { usage: Notifications.AndroidAudioUsage.ALARM, contentType: Notifications.AndroidAudioContentType.SONIFICATION },
      });
    }
    const now = await Notifications.getPermissionsAsync();
    if (now.granted) return true;
    if (!now.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  })().then((ok) => { if (!ok) ready = null; return ok; }, () => { ready = null; return false; });
  return ready;
}

/**
 * Schedules the "time is up" alert for when the phone is locked or another app is open, and one more 45 seconds later.
 * Returns the ids of both, joined, for cancelAlert.
 */
export async function scheduleAlert(a: { endAt: number; title: string; body: string; url: string }): Promise<string | null> {
  if (!native || !(await prepare()) || a.endAt - Date.now() < 1000) return null;
  const at = (time: number) => Notifications.scheduleNotificationAsync({
    content: { title: a.title, body: a.body, sound: RING, data: { url: a.url }, interruptionLevel: "timeSensitive" },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE, channelId: CHANNEL,
      // iPhone drops the milliseconds, and an alert must not come before the timer is done.
      date: Platform.OS === "ios" ? Math.ceil(time / 1000) * 1000 : time,
      // alarmClock is not deferred by battery saving. Without the permission Android falls back to best effort.
      delivery: "alarmClock",
    },
  }).catch(() => null);
  const ids = (await Promise.all([at(a.endAt), at(a.endAt + AGAIN)])).filter(Boolean);
  return ids.join(",") || null;
}

/** Both alerts. Also takes away one that has rung: once the timer is dealt with, tapping an old one would open the recipe again. */
export async function cancelAlert(ids: string | null | undefined): Promise<void> {
  if (!native || !ids) return;
  await Promise.all(ids.split(",").map(async (id) => {
    await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
    await Notifications.dismissNotificationAsync(id).catch(() => {});
  }));
}

/** For a launch with no timer: nothing may still ring for one that the app no longer knows. */
export async function clearAlerts(): Promise<void> {
  if (!native) return;
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await Notifications.dismissAllNotificationsAsync().catch(() => {});
}

/** Alerts are off, or on without their sound, which is no use for a timer. */
async function silenced(p: Notifications.NotificationPermissionsStatus): Promise<boolean> {
  const sound = p.ios?.allowsSound;
  if (!p.granted || (sound != null && !sound)) return true;
  // Android lets people switch off just this kind of alert.
  return Platform.OS === "android" && (await Notifications.getNotificationChannelAsync(CHANNEL))?.importance === Notifications.AndroidImportance.NONE;
}

/** True when a timer can only be heard while the app is open. */
export async function cannotRing(): Promise<boolean> {
  if (!native) return false;
  try { return await silenced(await Notifications.getPermissionsAsync()); } catch { return false; }
}

/** Android 14 and later start without permission for exact alarms, and then an alert can come minutes late. */
export async function mayBeLate(): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  try { return !(await Notifications.getExactAlarmPermissionsAsync()).granted; } catch { return false; }
}

/** True when the alert itself rings while the app is open, as an alarm and on time. Then the app's own sound would only be an echo. */
export async function ringsItself(): Promise<boolean> {
  return Platform.OS === "android" && !(await cannotRing()) && !(await mayBeLate());
}

/** What stops a timer from ringing on time. "off" comes first: with alerts off, exact alarms change nothing. */
export type Trouble = "off" | "late" | null;

export async function findTrouble(): Promise<Trouble> {
  if (!native) return null;
  try {
    const p = await Notifications.getPermissionsAsync();
    // Android 13 also says "denied" before it was ever asked. While it can still be asked, the next timer does that.
    if (await silenced(p)) return p.granted || !p.canAskAgain ? "off" : null;
    if (Platform.OS !== "android") return null;
    const exact = await Notifications.getExactAlarmPermissionsAsync();
    return !exact.granted && exact.canAskAgain ? "late" : null;
  } catch {
    return null;
  }
}
