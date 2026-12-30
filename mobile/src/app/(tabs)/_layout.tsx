import { NativeTabs } from "expo-router/native-tabs";
import { DynamicColorIOS, Platform } from "react-native";

import { fonts, palettes, usePalette } from "@/theme";
import { InTabs, type ColorToken } from "@/ui";

// The iPhone glass bar turns light or dark by what is behind it, so it needs both colours, not the current one.
const both = (c: ColorToken) => DynamicColorIOS({ light: palettes.light[c], dark: palettes.dark[c] });

export default function Tabs() {
  const p = usePalette();
  const ios = Platform.OS === "ios";
  const quiet = ios ? both("muted") : p.muted, chosen = ios ? both("primary") : p.primary;
  const label = { fontFamily: fonts.semi, fontSize: 12 };
  // On iPhone <Screen> adds the insets itself, so the system must not add them again.
  const item = { disableAutomaticContentInsets: ios };
  return (
    <InTabs value>
      <NativeTabs
        tintColor={chosen} iconColor={{ default: quiet, selected: chosen }} labelStyle={{ default: { ...label, color: quiet }, selected: { ...label, color: chosen } }}
        backgroundColor={p.surface} indicatorColor={p.soft} rippleColor={p.soft} labelVisibilityMode="labeled" backBehavior="initialRoute"
      >
        <NativeTabs.Trigger name="index" {...item}>
          <NativeTabs.Trigger.Label>Make</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: "cup.and.saucer", selected: "cup.and.saucer.fill" }} md="coffee_maker" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="pantry" {...item}>
          <NativeTabs.Trigger.Label>Pantry</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: "cabinet", selected: "cabinet.fill" }} md="kitchen" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="learn" {...item}>
          <NativeTabs.Trigger.Label>Learn</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={{ default: "book", selected: "book.fill" }} md="menu_book" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </InTabs>
  );
}
