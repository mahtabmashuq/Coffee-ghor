import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

const { ImpactFeedbackStyle: Impact, NotificationFeedbackType: Note, AndroidHaptics: Droid } = Haptics;

/** Android has its own word for each of these. Phones from before Android 11, or 14 for the tick, refuse it and get the plain buzz. The browser has none. */
const play = (buzz: () => Promise<void>, android: Haptics.AndroidHaptics) => () => {
  if (Platform.OS === "web") return;
  const first = Platform.OS === "android" ? Haptics.performAndroidHapticsAsync(android).catch(buzz) : buzz();
  void first.catch(() => {});
};

/** Touch feedback, named by what happened rather than by strength. Opening a page and going back are silent. */
export const feel = {
  /** A value changed: a new option, a star, a number, a switch. */
  select: play(() => Haptics.selectionAsync(), Droid.Segment_Tick),
  /** The recipe moved: Next, Back a step, Start making. */
  press: play(() => Haptics.impactAsync(Impact.Light), Droid.Context_Click),
  /** A timer started on a real flame. */
  start: play(() => Haptics.impactAsync(Impact.Medium), Droid.Confirm),
  /** A timer was stopped. */
  stop: play(() => Haptics.impactAsync(Impact.Rigid), Droid.Reject),
  /** Finished a drink, a level or a quiz, or a right answer. */
  success: play(() => Haptics.notificationAsync(Note.Success), Droid.Confirm),
  /** Needs attention: a wrong answer, a timer that is done. */
  warn: play(() => Haptics.notificationAsync(Note.Warning), Droid.Reject),
  /** It did not work: a bad code, a clipboard that stays shut. */
  error: play(() => Haptics.notificationAsync(Note.Error), Droid.Reject),
};
