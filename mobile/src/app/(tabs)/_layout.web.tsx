import { usePathname } from "expo-router";
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from "expo-router/ui";
import { Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLook } from "@/look";
import { corner, fonts, radius, space, usePalette } from "@/theme";
import { Icon, InTabs, Txt, type IconName } from "@/ui";
import { WEB_BAR, WEB_BAR_GAP } from "@/ui/Screen";

/** The browser preview only: a bar that floats like the iPhone's, and like it turns dark over Studio's dark shelf. */
export default function WebTabs() {
  const p = usePalette(), side = useSide().fill;
  const bottom = useSafeAreaInsets().bottom + WEB_BAR_GAP;
  return (
    <InTabs value>
      <Tabs style={{ flex: 1 }}>
        <TabSlot style={{ flex: 1 }} />
        {/* <Tabs> looks for its buttons in its own children only, so the bar cannot be wrapped. */}
        <TabList style={{ position: "absolute", left: 0, right: 0, bottom, marginHorizontal: "auto", width: "86%", maxWidth: 324, height: WEB_BAR, padding: space.xs, ...corner(WEB_BAR / 2), backgroundColor: side, boxShadow: `0 10px 28px ${p.lift}` }}>
          <TabTrigger name="(make)" href="/" asChild><Item icon="moka" label="Make" /></TabTrigger>
          <TabTrigger name="pantry" href="/pantry" asChild><Item icon="jar" label="Pantry" /></TabTrigger>
          <TabTrigger name="learn" href="/learn" asChild><Item icon="book" label="Learn" /></TabTrigger>
        </TabList>
      </Tabs>
    </InTabs>
  );
}
function useSide() {
  const look = useLook(), home = usePathname() === "/";
  return look.bar[look.shelf === "standing" && home ? "dark" : look.scheme];
}

function Item({ icon, label, isFocused, ...rest }: Omit<TabTriggerSlotProps, "ref" | "href"> & { icon: IconName; label: string }) {
  const bar = useSide(), look = useLook(), dark = look.scheme === "dark", over = bar === look.bar.dark && !dark;
  const color = isFocused ? (over ? "onArt" : dark ? "accent" : "ink") : over ? "onArtQuiet" : "muted";
  return (
    <Pressable {...rest} accessibilityRole="tab" aria-selected={isFocused} style={{ flex: 1, height: "100%", ...corner(radius.button - space.xs), backgroundColor: isFocused ? bar.spot : undefined, alignItems: "center", justifyContent: "center", gap: space.hair }}>
      <Icon name={icon} size={25} fixed color={color} />
      <Txt type="small" color={color} maxFontSizeMultiplier={1.2} numberOfLines={1} style={{ fontFamily: fonts.semi, ...LABEL }}>{label}</Txt>
    </Pressable>
  );
}
const LABEL = { fontSize: 12, lineHeight: 14 };
