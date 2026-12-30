import { router } from "expo-router";
import { View } from "react-native";

import { INTRO, markSeen } from "@/core/index.ts";
import { moveOnce } from "@/lib/nav";
import { act } from "@/store/store";
import { space } from "@/theme";
import { Button, ButtonRow, Txt } from "@/ui";

/** What Learn is, on the page itself until it is closed. It never covers anything. */
export function Intro() {
  const close = () => { act((S) => markSeen(S, "seenLearn")); };
  const start = () => moveOnce(() => {
    router.push({ pathname: "/learn/[cat]", params: { cat: "drinks", lesson: "d1" } });
    close();
  });
  return (
    <View style={{ gap: space.lg }}>
      <Txt type="title" heading>New here?</Txt>
      {INTRO.map(([, title, text]) => (
        <View key={title} accessible style={{ gap: space.hair }}>
          <Txt type="row">{title}</Txt>
          <Txt color="muted">{text}</Txt>
        </View>
      ))}
      <ButtonRow>
        <Button kind="soft" label="First lesson" accessibilityLabel="Open the first lesson" onPress={start} style={{ flexGrow: 1, maxWidth: "100%" }} />
        <Button kind="quiet" label="Hide this" onPress={close} style={{ flexGrow: 1, maxWidth: "100%" }} />
      </ButtonRow>
    </View>
  );
}
