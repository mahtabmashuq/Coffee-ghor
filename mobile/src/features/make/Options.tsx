import { ROASTS, STRENGTH_LBL, SWEET_LBL, SOURCE_LBL, setOption, setPeople, type OptionValue, type SetupView, type State } from "@/core/index.ts";
import { Group, GroupItem, Row, Segmented, Stepper } from "@/ui";

const from = <K extends string>(labels: Record<K, string>) => (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));
const STRENGTHS = from(STRENGTH_LBL), SUGAR = from(SWEET_LBL), SOURCES = from(SOURCE_LBL);
const ROAST = (Object.keys(ROASTS) as (keyof typeof ROASTS)[]).map((value) => ({ value, label: ROASTS[value].lbl }));

type Props = { S: State; options: SetupView["options"]; change: (next: (s: State) => State) => void };

export function Options({ S, options, change }: Props) {
  const set = <K extends keyof OptionValue>(key: K) => (value: OptionValue[K]) => change((s) => setOption(s, key, value));
  return (
    <Group>
      <Row
        title="People"
        trailing={<Stepper label="People" value={S.people} min={1} max={20} lessLabel="Fewer people" moreLabel="More people" onChange={(n) => change((s) => setPeople(s, n))} />}
      />
      {options.strength && <GroupItem><Segmented label="Strength" options={STRENGTHS} value={S.strength} onChange={set("strength")} /></GroupItem>}
      {options.roast && <GroupItem><Segmented label="Bean roast" options={ROAST} value={S.roast} onChange={set("roast")} /></GroupItem>}
      {options.sweet && <GroupItem><Segmented label="Sugar" options={SUGAR} value={S.sweet} onChange={set("sweet")} /></GroupItem>}
      {options.source && <GroupItem><Segmented label="Which coffee" options={SOURCES} value={S.source} onChange={set("source")} /></GroupItem>}
    </Group>
  );
}
