import type { ReactNode } from "react";
import { View } from "react-native";

import {
  GRINDERS, GRINDER_STATUS_LBL, MOKA, MOKA_SIZES, pitcherMarks, pitcherOptions, setGrinderStatus, setGrinderType, setMoka, setPitcher,
  type GrinderStatus, type GrinderType, type MokaSize, type State,
} from "@/core/index.ts";
import { act, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Group, OptionPicker, Row, Segmented, iconName, type IconName } from "@/ui";

const keys = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[];
const GRINDER_SHORT: Record<GrinderType, string> = { electric: "Electric", manual: "Manual", none: "None" };

/** Recipes fall back to ground coffee until the grinder is marked as working. */
function grinderAdvice(S: State): string {
  if (S.grinder !== "ok") return `Recipes use ground coffee until this says Working.${S.grinderType === "electric" ? " The checklist is in Learn, under Safety." : ""}`;
  return S.grinderType === "electric" ? "If it got wet or anything seems wrong, set it to Needs checking." : "Set it to Needs checking if it's stiff or slipping.";
}

export function MokaPicker() {
  const { mokaSize } = useAppState();
  return (
    <OptionPicker<MokaSize>
      label="Cups" value={mokaSize} onChange={(v) => act((S) => setMoka(S, v))}
      options={MOKA_SIZES.map((n) => ({ value: n, label: String(n), note: `${MOKA[n][0]} ml`, accessibilityLabel: `${n} cup pot, ${MOKA[n][0]} ml of water` }))}
    />
  );
}

export function PitcherPicker({ hideLabel }: { hideLabel?: boolean }) {
  const S = useAppState();
  return (
    <OptionPicker<number>
      label="Milk pitcher size" hideLabel={hideLabel} value={S.pitcher} onChange={(v) => act((s) => setPitcher(s, v))}
      options={pitcherOptions(S).map((ml) => ({ value: ml, label: `${ml} ml` }))}
    />
  );
}

/** How much milk to pour in before frothing. */
export const pitcherNote = (ml: number): string => { const m = pitcherMarks(ml); return `Pour milk up to the ${m.thick} ml mark for thick foam, ${m.light} ml at most for silky foam.`; };

/** A row that says what you have, with the choice right under it. */
function Item({ icon, title, note, children }: { icon?: IconName; title: string; note: string; children: ReactNode }) {
  return (
    <View>
      <Row icon={icon} title={title} note={note} />
      <View style={{ paddingHorizontal: space.lg, paddingBottom: space.lg }}>{children}</View>
    </View>
  );
}

export function Equipment() {
  const S = useAppState();
  return (
    <Group title="Equipment">
      <Item icon="moka" title="Moka pot" note={`${S.mokaWater} ml water and ${S.mokaCoffee} g coffee per brew`}><MokaPicker /></Item>
      <Item icon={iconName(GRINDERS[S.grinderType][0])} title="Grinder" note={GRINDERS[S.grinderType][2]}>
        <Segmented<GrinderType>
          label="Grinder type" hideLabel value={S.grinderType} onChange={(v) => act((s) => setGrinderType(s, v))}
          options={keys(GRINDERS).map((k) => ({ value: k, label: GRINDER_SHORT[k], accessibilityLabel: GRINDERS[k][1] }))}
        />
      </Item>
      {S.grinderType !== "none" && (
        <Item title="Is the grinder working?" note={grinderAdvice(S)}>
          <Segmented<GrinderStatus>
            label="Grinder status" hideLabel value={S.grinder} onChange={(v) => act((s) => setGrinderStatus(s, v))}
            options={keys(GRINDER_STATUS_LBL).map((k) => ({ value: k, label: GRINDER_STATUS_LBL[k] }))}
          />
        </Item>
      )}
      <Item icon="pitcher" title="Milk pitcher" note={pitcherNote(S.pitcher)}><PitcherPicker hideLabel /></Item>
      <Row icon="frother" title="Milk frother" note="Handheld, with fast and medium speeds. The recipes count on you having one." />
    </Group>
  );
}
