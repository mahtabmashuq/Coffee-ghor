import { router } from "expo-router";

import { INTRO, markSeen } from "@/core/index.ts";
import { moveOnce } from "@/lib/nav";
import { act } from "@/store/store";
import { Button, ButtonRow, Group, GroupItem, Row, iconName } from "@/ui";

/** What Learn is, on the page itself until it is closed. It never covers anything. */
export function Intro() {
  const close = () => { act((S) => markSeen(S, "seenLearn")); };
  const start = () => moveOnce(() => {
    router.push({ pathname: "/learn/[cat]", params: { cat: "drinks", lesson: "d1" } });
    close();
  });
  return (
    <Group title="New here?">
      {INTRO.map(([icon, title, text]) => <Row key={title} icon={iconName(icon)} title={title} note={text} />)}
      <GroupItem>
        <ButtonRow>
          <Button kind="soft" label="First lesson" accessibilityLabel="Open the first lesson" onPress={start} style={{ flexGrow: 1, maxWidth: "100%" }} />
          <Button kind="quiet" label="Hide this" onPress={close} style={{ flexGrow: 1, maxWidth: "100%" }} />
        </ButtonRow>
      </GroupItem>
    </Group>
  );
}
