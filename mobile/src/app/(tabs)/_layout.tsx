import { NativeTabs } from "expo-router/native-tabs";
import { DynamicColorIOS, Platform } from "react-native";

import { TIMER_IN_BAR } from "@/features/LiveTimer";
import { TimerAccessory } from "@/features/make/TimerAccessory";
import { useLook } from "@/look";
import { fonts, usePalette } from "@/theme";
import { useFreshTimer } from "@/timer/TimerProvider";
import { InTabs } from "@/ui";

export default function Tabs() {
  const p = usePalette(), { bar, scheme } = useLook();
  // The iPhone glass bar turns light or dark by what is behind it, so it needs both colours, not the current one.
  const both = (c: "quiet" | "chosen") => DynamicColorIOS({ light: bar.light[c], dark: bar.dark[c] });
  const timer = useFreshTimer();
  const ios = Platform.OS === "ios";
  const quiet = ios ? both("quiet") : p.muted, chosen = ios ? both("chosen") : bar[scheme].chosen;
  const label = { fontFamily: fonts.semi, fontSize: 12 };
  // <Screen> adds the insets on iPhone itself, so the system must not add them again. Before iOS 26 the bar would lose its background over the end of a page.
  const item = { disableAutomaticContentInsets: ios, disableTransparentOnScrollEdge: true };
  return (
    <InTabs value>
      <NativeTabs
        tintColor={chosen} iconColor={{ default: quiet, selected: chosen }} labelStyle={{ default: { ...label, color: quiet }, selected: { ...label, color: chosen } }}
        backgroundColor={p.surface} indicatorColor={p.offFill} rippleColor={p.soft} labelVisibilityMode="labeled" backBehavior="initialRoute"
        // iOS 26 could shrink the bar while you scroll. A small bar is hard to hit from a metre away with wet hands.
        minimizeBehavior="never"
      >
        <NativeTabs.Trigger name="(make)" {...item}>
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
        {TIMER_IN_BAR && timer && <NativeTabs.BottomAccessory><TimerAccessory /></NativeTabs.BottomAccessory>}
      </NativeTabs>
    </InTabs>
  );
}
