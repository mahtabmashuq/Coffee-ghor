import { TUNE, setTune, type TuneKey } from "@/core/index.ts";
import { Equipment } from "@/features/pantry/Equipment";
import { openPage } from "@/lib/nav";
import { act, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Group, Header, Row, Screen, Stepper } from "@/ui";

/** Steps small enough to match a measured pot. Holding the button covers the distance. */
const TUNING: { key: TuneKey; step: number; unit: string; title: string; note: string }[] = [
  { key: "mokaWater", step: 5, unit: " ml", title: TUNE.mokaWater.label, note: "Up to just below the valve" },
  { key: "mokaCoffee", step: 1, unit: " g", title: TUNE.mokaCoffee.label, note: "Filled level" },
  { key: "yieldPct", step: 1, unit: "%", title: TUNE.yieldPct.label, note: "How much of the water comes out as coffee, usually 80 to 90%" },
];

export default function EquipmentPage() {
  const S = useAppState();
  return (
    <Screen nativeHeader header={<Header title="Equipment" />} contentStyle={{ gap: space.xxxl }}>
      <Equipment />
      <Group title="Fine tune your pot" note="Optional. Picking a pot size fills these in. If yours is different, measure once and adjust.">
        {TUNING.map(({ key, step, unit, title, note }) => (
          <Row
            key={key} title={title} note={note}
            trailing={<Stepper label={title} value={S[key]} min={TUNE[key].min} max={TUNE[key].max} step={step} format={(v) => `${v}${unit}`} onChange={(v) => act((s) => setTune(s, key, v))} />}
          />
        ))}
      </Group>
      <Group>
        <Row title="Set up equipment again" note="The three questions from the start. Nothing is lost" onPress={() => openPage("/welcome")} />
      </Group>
    </Screen>
  );
}
