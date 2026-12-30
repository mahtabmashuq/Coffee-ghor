import { Alert, Platform } from "react-native";

export type Ask = { title: string; text: string; yes: string; onYes: () => void };

/** The phone's own dialog. The browser preview has no Alert, so it uses the browser's. */
export function confirm({ title, text, yes, onYes }: Ask): void {
  if (Platform.OS === "web") { if (window.confirm(`${title}\n\n${text}`)) onYes(); return; }
  Alert.alert(title, text, [{ text: "Cancel", style: "cancel" }, { text: yes, style: "destructive", onPress: onYes }]);
}
