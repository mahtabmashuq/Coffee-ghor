import { Alert, Platform } from "react-native";

export type Ask = { title: string; text: string; yes: string; onYes: () => void; onNo?: () => void };

/** The phone's own dialog. The browser preview has no Alert, so it uses the browser's. */
export function confirm({ title, text, yes, onYes, onNo }: Ask): void {
  if (Platform.OS === "web") { if (window.confirm(`${title}\n\n${text}`)) onYes(); else onNo?.(); return; }
  Alert.alert(title, text, [{ text: "Cancel", style: "cancel", onPress: onNo }, { text: yes, style: "destructive", onPress: onYes }]);
}
