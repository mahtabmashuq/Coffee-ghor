import Constants from "expo-constants";
import { useState } from "react";
import { View } from "react-native";

import { resetSettings } from "@/core/index.ts";
import { LiveTimer } from "@/features/LiveTimer";
import { FontLicences } from "@/features/pantry/FontLicences";
import { TimerAlerts } from "@/features/pantry/TimerAlerts";
import { confirm } from "@/features/pantry/confirm";
import { openPage } from "@/lib/nav";
import { LookPicker } from "@/look/LookPicker";
import { halfWords } from "@/store/kitchenRules";
import { act, halfMadeNow } from "@/store/store";
import { space } from "@/theme";
import { Group, Header, Row, Screen, Txt, toast } from "@/ui";

function askReset() {
  const half = halfMadeNow();
  confirm({
    title: "Reset settings?",
    text: `Pantry, equipment and drink settings go back to how they started. Your drinks, ratings, lessons and badges are kept.${half.length ? ` What you are making starts again from step 1: ${halfWords(half)}.` : ""}`,
    yes: "Reset settings",
    onYes: () => { act(resetSettings); toast("Settings reset", { icon: "check" }); },
  });
}

export default function Settings() {
  const [licences, setLicences] = useState(false);
  return (
    <Screen nativeHeader header={<Header title="Settings" />} contentStyle={{ gap: space.xxxl }}>
      <LiveTimer />
      <View style={{ gap: space.lg }}>
        <Txt type="title" heading>Look</Txt>
        <LookPicker />
      </View>
      <TimerAlerts />
      <Group title="Your progress">
        <Row title="Move your progress" note="To or from another phone, or the web app" onPress={() => openPage("/transfer")} />
        <Row title="Reset settings" note="Your progress and ratings are kept" chevron={false} onPress={askReset} />
      </Group>
      <Group title="About">
        <Row title="Font licences" onPress={() => setLicences(true)} />
        <Row title="Version" value={Constants.expoConfig?.version ?? "Unknown"} />
      </Group>
      <FontLicences open={licences} onClose={() => setLicences(false)} />
    </Screen>
  );
}
