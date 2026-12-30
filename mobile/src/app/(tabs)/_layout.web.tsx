import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from "expo-router/ui";
import { Pressable, View } from "react-native";

import { fonts, size, space, usePalette } from "@/theme";
import { Icon, InTabs, Txt, type IconName } from "@/ui";

/** The browser preview only: a bar that looks like the phone's. */
export default function WebTabs() {
  const p = usePalette();
  return (
    <InTabs value>
      <Tabs style={{ flex: 1 }}>
        <TabSlot style={{ flex: 1 }} />
        <TabList style={{ backgroundColor: p.surface, justifyContent: "center", paddingBottom: space.sm }}>
          <TabTrigger name="(make)" href="/" asChild><Item icon="moka" label="Make" /></TabTrigger>
          <TabTrigger name="pantry" href="/pantry" asChild><Item icon="jar" label="Pantry" /></TabTrigger>
          <TabTrigger name="learn" href="/learn" asChild><Item icon="book" label="Learn" /></TabTrigger>
        </TabList>
      </Tabs>
    </InTabs>
  );
}

function Item({ icon, label, isFocused, ...rest }: Omit<TabTriggerSlotProps, "ref" | "href"> & { icon: IconName; label: string }) {
  const color = isFocused ? "primary" : "muted";
  return (
    <Pressable {...rest} accessibilityRole="tab" aria-selected={isFocused} style={{ flex: 1, maxWidth: size.maxWidth / 3, minHeight: 60, alignItems: "center", justifyContent: "center", gap: 2 }}>
      <View><Icon name={icon} size={26} color={color} /></View>
      <Txt type="small" color={color} style={{ fontFamily: fonts.semi, fontSize: 13, lineHeight: 16 }}>{label}</Txt>
    </Pressable>
  );
}
