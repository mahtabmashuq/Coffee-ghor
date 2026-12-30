import type { ReactNode } from "react";
import { View } from "react-native";

import {
  GRINDERS, GRINDER_STATUS_LBL, MOKA, MOKA_SIZES, pitcherMarks, pitcherOptions, setGrinderStatus, setGrinderType, setMoka, setPitcher,
  type GrinderStatus, type GrinderType, type MokaSize, type State,
} from "@/core/index.ts";
import { act, useAppState } from "@/store/store";
import { space } from "@/theme";
import { OptionPicker, Segmented, Txt } from "@/ui";
import { JugSizeArt, PotSizeArt } from "./SizeArt";

const keys = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[];
export const GRINDER_SHORT: Record<GrinderType, string> = { electric: "Electric", manual: "Manual", none: "None" };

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

/** One thing you own: its name, what the app makes of it, and the choice right under it. */
function Item({ title, note, art, children }: { title: string; note: string; art?: ReactNode; children?: ReactNode }) {
  return (
    <View style={{ gap: space.lg }}>
      <View style={{ gap: space.hair }}>
        <Txt type="title" heading>{title}</Txt>
        <Txt color="muted">{note}</Txt>
      </View>
      {art}
      {children}
    </View>
  );
}

export function Equipment() {
  const S = useAppState();
  return (
    <>
      <Item title="Moka pot" note={`${S.mokaWater} ml water and ${S.mokaCoffee} g coffee for each brew.`} art={<PotSizeArt size={S.mokaSize} />}><MokaPicker /></Item>
      <Item title="Grinder" note={`${GRINDERS[S.grinderType][2]}.`}>
        <Segmented<GrinderType>
          label="Grinder type" hideLabel value={S.grinderType} onChange={(v) => act((s) => setGrinderType(s, v))}
          options={keys(GRINDERS).map((k) => ({ value: k, label: GRINDER_SHORT[k], accessibilityLabel: GRINDERS[k][1] }))}
        />
        {S.grinderType !== "none" && (
          <View style={{ gap: space.md, paddingTop: space.sm }}>
            <View style={{ gap: space.hair }}>
              <Txt type="row">Is it working?</Txt>
              <Txt type="small" color="muted">{grinderAdvice(S)}</Txt>
            </View>
            <Segmented<GrinderStatus>
              label="Grinder status" hideLabel value={S.grinder} onChange={(v) => act((s) => setGrinderStatus(s, v))}
              options={keys(GRINDER_STATUS_LBL).map((k) => ({ value: k, label: GRINDER_STATUS_LBL[k] }))}
            />
          </View>
        )}
      </Item>
      <Item title="Milk pitcher" note={pitcherNote(S.pitcher)} art={<JugSizeArt ml={S.pitcher} />}><PitcherPicker hideLabel /></Item>
      <Item title="Milk frother" note="Handheld, with fast and medium speeds. The recipes count on you having one." />
    </>
  );
}
