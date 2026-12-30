import Constants from "expo-constants";
import { useState } from "react";

import { INGREDIENTS, TOOLS, TUNE, resetSettings, setPantry, setTune, type IngredientId, type ToolId, type TuneKey } from "@/core/index.ts";
import { Equipment } from "@/features/pantry/Equipment";
import { FontLicences } from "@/features/pantry/FontLicences";
import { TimerAlerts } from "@/features/pantry/TimerAlerts";
import { confirm } from "@/features/pantry/confirm";
import { openPage } from "@/lib/nav";
import { act, getState, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Group, Row, Screen, Stepper, iconName, toast } from "@/ui";
import { TabTitle } from "@/ui/TabTitle";

/** Steps small enough to match a measured pot. Holding the button covers the distance. */
const TUNING: { key: TuneKey; step: number; unit: string; title: string; note: string }[] = [
  { key: "mokaWater", step: 5, unit: " ml", title: TUNE.mokaWater.label, note: "Up to just below the valve" },
  { key: "mokaCoffee", step: 1, unit: " g", title: TUNE.mokaCoffee.label, note: "Filled level" },
  { key: "yieldPct", step: 1, unit: "%", title: TUNE.yieldPct.label, note: "How much of the water comes out as coffee, usually 80 to 90%" },
];

function askReset() {
  const halfway = getState().step > 0;
  confirm({
    title: "Reset settings?",
    text: `Pantry, equipment and drink settings go back to how they started. Your drinks, ratings, lessons and badges are kept.${halfway ? " The recipe you left halfway starts again from step 1." : ""}`,
    yes: "Reset settings",
    onYes: () => { act(resetSettings); toast("Settings reset", { icon: "check" }); },
  });
}

export default function Pantry() {
  const S = useAppState();
  const [licences, setLicences] = useState(false);
  return (
    <Screen nativeHeader header={<TabTitle>Pantry</TabTitle>} contentStyle={{ gap: space.xl }}>
      {/* First, because this is what changes from day to day. */}
      <Group title="What's in the kitchen">
        {(Object.keys(INGREDIENTS) as IngredientId[]).map((id) => {
          const [icon, title, note] = INGREDIENTS[id];
          return <Row key={id} icon={iconName(icon)} title={title} note={note || undefined} on={S.inv[id]} onToggle={(on) => act((s) => setPantry(s, id, on))} />;
        })}
      </Group>
      <Equipment />
      <Group title="Tools">
        {(Object.keys(TOOLS) as ToolId[]).map((id) => {
          const [icon, title, note] = TOOLS[id];
          return <Row key={id} icon={iconName(icon)} title={title} note={note || undefined} on={S.inv[id]} onToggle={(on) => act((s) => setPantry(s, id, on))} />;
        })}
      </Group>
      <Group title="Fine tune your moka pot" note="Optional. Picking a pot size fills these in. If yours is different, measure once and adjust.">
        {TUNING.map(({ key, step, unit, title, note }) => (
          <Row
            key={key} title={title} note={note}
            trailing={<Stepper label={title} value={S[key]} min={TUNE[key].min} max={TUNE[key].max} step={step} format={(v) => `${v}${unit}`} onChange={(v) => act((s) => setTune(s, key, v))} />}
          />
        ))}
      </Group>
      <TimerAlerts />
      <Group title="App and progress">
        <Row icon="copy" title="Move your progress" note="To or from another phone, or the web app" onPress={() => openPage("/transfer")} />
        <Row icon="moka" title="Set up equipment again" note="The three questions from the start. Nothing is lost" onPress={() => openPage("/welcome")} />
        <Row icon="refresh" title="Reset settings" note="Your progress and ratings are kept" onPress={askReset} />
        <Row icon="book" title="Font licences" onPress={() => setLicences(true)} />
        <Row icon="cup" title="Version" value={Constants.expoConfig?.version ?? "Unknown"} />
      </Group>
      <FontLicences open={licences} onClose={() => setLicences(false)} />
    </Screen>
  );
}
