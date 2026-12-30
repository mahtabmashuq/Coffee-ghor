import { useEffect, useRef } from "react";
import { AccessibilityInfo, Platform, View } from "react-native";

import { GRINDER_STATUS_LBL, setPantry } from "@/core/index.ts";
import { GRINDER_SHORT } from "@/features/pantry/Equipment";
import { TabPage } from "@/features/pantry/TabPage";
import { LateNotice, useTrouble } from "@/features/pantry/TimerAlerts";
import { SHELF, canMake, info } from "@/features/pantry/shelf.ts";
import { useLook } from "@/look";
import { openPage } from "@/lib/nav";
import { act, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Button, Group, Notice, Row, Txt, iconName } from "@/ui";

export default function Pantry() {
  const S = useAppState();
  const [trouble, setTrouble] = useTrouble();
  // Where a list has light instead of photographs, an icon in the only rows without a switch would be the odd one out.
  const icons = useLook().rows === "photo";
  const equipment = () => openPage("/equipment");
  return (
    <TabPage title="Pantry" art="pantry" words={<Live {...canMake(S)} />}>
      {trouble === "off" && (
        <Notice kind="warn" title="Timer alerts are off" text="A timer can't ring while your phone is locked.">
          <Button kind="soft" label="Open Settings" onPress={() => openPage("/settings")} />
        </Notice>
      )}
      {trouble === "late" && <LateNotice onDone={() => setTrouble(null)} />}
      {SHELF.map((g) => (
        <View key={g.title} style={{ gap: space.md }}>
          {/* Over the list, because in Ember the dark of a first row that is off reaches up a little. */}
          <View style={{ zIndex: 1 }}>
            <Txt type="title" heading>{g.title}</Txt>
            {g.note && <Txt type="small" color="muted">{g.note}</Txt>}
          </View>
          <Group>
            {g.ids.map((id) => {
              const [icon, title, note] = info(id);
              return <Row key={id} thing={id} icon={iconName(icon)} title={title} note={note || undefined} on={S.inv[id]} onToggle={(on) => act((s) => setPantry(s, id, on))} />;
            })}
          </Group>
        </View>
      ))}
      <Group title="Equipment">
        <Row icon={icons ? "moka" : undefined} title="Moka pot" value={`${S.mokaSize} cup, ${S.mokaWater} ml`} onPress={equipment} />
        <Row icon={icons ? (S.grinderType === "manual" ? "crank" : "grinder") : undefined} title="Grinder" value={S.grinderType === "none" || S.grinder === "ok" ? GRINDER_SHORT[S.grinderType] : GRINDER_STATUS_LBL[S.grinder]} onPress={equipment} />
        <Row icon={icons ? "pitcher" : undefined} title="Milk pitcher" value={`${S.pitcher} ml`} onPress={equipment} />
      </Group>
      <Group>
        <Row title="Settings" note="Look, timers, your progress" onPress={() => openPage("/settings")} />
      </Group>
    </TabPage>
  );
}

/** Changes under your finger as you flip a switch, so it is also said. iPhone has no live regions: there it waits for the switch to be read first. */
function Live({ count, hint }: { count: string; hint: string | null }) {
  const said = hint ? `${count}. ${hint}` : count, last = useRef(said);
  useEffect(() => {
    if (last.current === said) return;
    last.current = said;
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(said, { queue: true });
  }, [said]);
  return (
    <View accessible accessibilityLiveRegion="polite" aria-live="polite" accessibilityLabel={said}>
      <Txt type="step">{count}</Txt>
      {/* The line stays when it is empty, so the list never moves while you use it. */}
      <Txt>{hint ?? " "}</Txt>
    </View>
  );
}
