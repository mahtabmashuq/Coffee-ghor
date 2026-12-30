import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

const on = Platform.OS !== "web";

/** Touch feedback, named by what happened rather than by strength. */
export const feel = {
  /** A new option, tab or number was chosen. */
  select: () => { if (on) void Haptics.selectionAsync().catch(() => {}); },
  /** A button that moves the recipe forward. */
  press: () => { if (on) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); },
  /** Finished a drink, a level or a quiz. */
  success: () => { if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); },
  /** Something needs attention: wrong answer, bad code, timer finished. */
  warn: () => { if (on) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}); },
};
