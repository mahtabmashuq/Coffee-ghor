import { View } from "react-native";

import { issuesFor, parseBold, plural, ratingSummary, setLang, type Recipe } from "@/core/index.ts";
import { act, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Button, ButtonRow, Chip, ChipSet, Group, GroupItem, Icon, RichText, Row, Segmented, Stars, Txt, useTextScale } from "@/ui";
import type { Rating } from "./useRating";

/** One person's cup at a time, then what everyone said and what to change. The buttons that move on are in RatingButtons. */
export function RatingBlock({ rating, recipe }: { rating: Rating; recipe: Recipe }) {
  const { draft, star, issue } = rating;
  if (draft.saved) return <Summary rating={rating} recipe={recipe} />;
  const ask = draft.n > 1 ? `Person ${draft.done.length + 1} of ${draft.n}: how was your cup?` : "How did it turn out?";
  const { rating: stars, issues } = draft.cur;
  return (
    <View style={{ gap: space.md }}>
      <Txt type="section">{ask}</Txt>
      <Stars label={ask} value={stars} onChange={star} />
      {stars > 0 && stars < 5 && (
        <View style={{ gap: space.sm }}>
          <Txt type="strong">Anything off?</Txt>
          <ChipSet label="Anything off?">
            {issuesFor(recipe).map((i) => <Chip key={i.id} label={i.label} selected={issues.includes(i.id)} onPress={() => issue(i.id)} />)}
          </ChipSet>
        </View>
      )}
    </View>
  );
}

/** For a footer. Saving appears with the first star. `later` leaves without rating; it is offered until the first cup is in. */
export function RatingButtons({ rating, later }: { rating: Rating; later?: () => void }) {
  const { draft, next, finish } = rating;
  const final = draft.done.length + 1 >= draft.n;
  const chosen = draft.cur.rating > 0;
  const large = useTextScale() >= 1.5;
  const save = <Button label={draft.n === 1 ? "Save rating" : final ? "Save all" : "Next person"} haptic={final ? "success" : "press"} onPress={next} style={{ flex: 3 }} />;
  // Two buttons of large text would push the stars off a small screen. Before a star is chosen, finishing early is still there.
  if (draft.done.length && !(chosen && large)) {
    return (
      <ButtonRow>
        <Button label="Finish now" accessibilityLabel={`Finish now, with ${plural(draft.done.length, "rating", "ratings")}`} kind="soft" haptic="success" onPress={finish} style={{ flexGrow: 1 }} />
        {chosen && save}
      </ButtonRow>
    );
  }
  if (chosen) return <ButtonRow>{save}</ButtonRow>;
  return later ? <Button label="Rate it later" kind="soft" haptic="none" onPress={() => { if (!rating.justMoved()) later(); }} /> : null;
}

function StarRow({ value }: { value: number }) {
  const said = `${value} ${value === 1 ? "star" : "stars"}`;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={said} style={{ flexDirection: "row", gap: space.hair }}>
      {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" fixed color={n <= value ? "ink" : "muted"} fill={n <= value ? "reward" : undefined} />)}
    </View>
  );
}

function Summary({ rating, recipe }: { rating: Rating; recipe: Recipe }) {
  const S = useAppState();
  const cups = rating.draft.done;
  const sum = ratingSummary(S, recipe, cups);
  return (
    <View style={{ gap: space.xl }}>
      {cups.length > 1 ? (
        <Group title={sum.heading}>
          {cups.map((c, i) => <Row key={i} title={`Person ${i + 1}`} trailing={<StarRow value={c.rating} />} />)}
        </Group>
      ) : (
        <View style={{ gap: space.sm }}>
          <Txt type="section">Your rating</Txt>
          <StarRow value={Math.round(sum.avg)} />
        </View>
      )}
      <View style={{ gap: space.md }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space.sm }}>
          <Txt type="section" style={{ flexShrink: 1 }}>For next time</Txt>
          <Segmented
            fit hideLabel label="Advice language" value={S.lang} onChange={(lang) => act((s) => setLang(s, lang))}
            options={[{ value: "en", label: "EN", accessibilityLabel: "English" }, { value: "bn", label: "BN", accessibilityLabel: "Banglish" }]}
          />
        </View>
        <Group>
          {sum.message ? (
            <GroupItem>
              <View style={{ gap: space.xs }}><Txt type="strong">{sum.message.t}</Txt><Txt>{sum.message.d}</Txt></View>
            </GroupItem>
          ) : sum.advice.map((a) => (
            <GroupItem key={a.issue}>
              <View style={{ gap: space.xs }}>
                {a.said && <Txt type="small" color="muted">{a.said}</Txt>}
                <Txt type="strong">{a.t}</Txt>
                <RichText segments={parseBold(a.d)} />
              </View>
              {rating.draft.applied.includes(a.issue) ? (
                <View accessibilityLiveRegion="polite" style={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: space.sm }}>
                  <Icon name="check" color="ok" />
                  <Txt type="strong" color="ok" style={{ flexShrink: 1 }}>{sum.savedText}</Txt>
                </View>
              ) : a.fix && <Button label={a.fix[2]} kind="soft" icon="refresh" onPress={() => rating.fix(a)} />}
            </GroupItem>
          ))}
        </Group>
      </View>
    </View>
  );
}
