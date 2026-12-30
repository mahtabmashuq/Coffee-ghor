import { router } from "expo-router";
import { View } from "react-native";

import { issuesFor, parseBold, plural, ratingSummary, setLang, type Recipe } from "@/core/index.ts";
import { Slide } from "@/features/cook/Slide";
import { moveOnce } from "@/lib/nav";
import { act, useAppState } from "@/store/store";
import { size, space } from "@/theme";
import { Button, ButtonRow, Chip, ChipSet, Display, Figure, Group, GroupItem, Icon, RichText, Row, Segmented, StarRow, Stars, Txt, useTextScale } from "@/ui";
import { lessonFor } from "./lessons";
import type { Rating } from "./useRating";

type BlockProps = {
  rating: Rating;
  recipe: Recipe;
  /** It has just been made, and nobody has tasted it yet. */
  fresh?: boolean;
  /** It is on a sheet, which has to go before another page can open. */
  sheet?: boolean;
};

/** One person's cup at a time, then what everyone said and what to change. The buttons that move on are in RatingButtons. */
export function RatingBlock({ rating, recipe, fresh, sheet }: BlockProps) {
  const { draft, star, issue } = rating;
  if (draft.saved) return <Summary rating={rating} recipe={recipe} sheet={sheet} />;
  const who = draft.done.length + 1, many = draft.n > 1;
  const ask = many ? `Person ${who} of ${draft.n}: how was your cup?` : "How did it turn out?";
  const { rating: stars, issues } = draft.cur;
  const hint = many && who > 1 ? "Pass the phone." : fresh ? "Taste it first. There is no hurry." : null;
  return (
    <Slide key={who} x={who > 1 ? 28 : 0}>
      <Display max={25} min={18.5}>{ask}</Display>
      {hint && <Txt color="muted">{hint}</Txt>}
      <View style={{ paddingTop: space.sm }}><Stars label={ask} value={stars} onChange={star} /></View>
      {stars > 0 && stars < 5 && (
        <Slide y={12} style={{ gap: space.md, paddingTop: space.lg }}>
          <Txt type="strong">Anything off?</Txt>
          <ChipSet label="Anything off?">
            {issuesFor(recipe).map((i) => <Chip key={i.id} label={i.label} selected={issues.includes(i.id)} onPress={() => issue(i.id)} />)}
          </ChipSet>
        </Slide>
      )}
    </Slide>
  );
}

/** For a footer. Saving appears with the first star. `later` leaves without rating; it is offered until the first cup is in. */
export function RatingButtons({ rating, later }: { rating: Rating; later: () => void }) {
  const { draft, next, finish, mine } = rating;
  const chosen = draft.cur.rating > 0, first = !draft.done.length, final = draft.done.length + 1 >= draft.n;
  const large = useTextScale() >= 1.5;
  const save = <Button label={draft.n === 1 ? "Save rating" : final ? "Save all" : "Next person"} iconAfter={final ? undefined : "next"} haptic={final ? "success" : "press"} onPress={next} style={{ flex: 1 }} />;
  if (!chosen) {
    return first
      ? <Button label="Rate it later" kind="soft" haptic="none" onPress={() => { if (!rating.justMoved()) later(); }} />
      : <Button label="Finish now" accessibilityLabel={`Finish now, with ${plural(draft.done.length, "rating", "ratings")}`} kind="soft" haptic="success" onPress={finish} />;
  }
  if (draft.n === 1) return save;
  // Two buttons of large text would push the stars off a small screen. Before the next star is chosen, finishing early is still there.
  if (large && !first) return <ButtonRow>{save}</ButtonRow>;
  return (
    <ButtonRow>
      {first
        ? <Button label="Just mine" accessibilityLabel="Save just mine" kind="soft" haptic="success" onPress={mine} />
        : <Button label="Finish" accessibilityLabel={`Finish now, with ${plural(draft.done.length, "rating", "ratings")}`} kind="soft" haptic="success" onPress={finish} />}
      {save}
    </ButtonRow>
  );
}

function Summary({ rating, recipe, sheet }: Omit<BlockProps, "fresh">) {
  const S = useAppState();
  const cups = rating.draft.done, many = cups.length > 1;
  const sum = ratingSummary(S, recipe, cups);
  const learn = (cat: string, lesson: string) => moveOnce(() => {
    if (sheet) router.back();
    router.push({ pathname: "/learn/[cat]", params: { cat, lesson } });
  });
  // Two problems can lead to the same lesson. It is offered once.
  const told = new Set<string>();
  return (
    <View style={{ gap: space.xxl }}>
      <View style={{ gap: space.sm }}>
        <Display max={28}>{many ? "What everyone said" : "Your rating"}</Display>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.lg }}>
          {many && <View accessible accessibilityLabel={sum.heading}><Figure width={104} max={56} longest="4.8">{sum.avg.toFixed(1)}</Figure></View>}
          <View style={{ flexShrink: 1, gap: space.xs }}>
            <StarRow value={sum.avg} size={many ? 26 : 36} spoken={!many} />
            {many && <Txt color="muted" aria-hidden>{`From ${plural(cups.length, "cup", "cups")}`}</Txt>}
          </View>
        </View>
        {many && <Group>{cups.map((c, i) => <Row key={i} title={`Person ${i + 1}`} trailing={<StarRow value={c.rating} />} />)}</Group>}
      </View>
      <View style={{ gap: space.sm }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space.sm }}>
          <Txt type="title" style={{ flexShrink: 1 }}>For next time</Txt>
          <Segmented
            fit hideLabel label="Advice language" value={S.lang} onChange={(lang) => act((s) => setLang(s, lang))}
            options={[{ value: "en", label: "EN", accessibilityLabel: "English" }, { value: "bn", label: "BN", accessibilityLabel: "Banglish" }]}
          />
        </View>
        {sum.message ? (
          <View style={{ gap: space.xs }}><Txt type="section" heading={false}>{sum.message.t}</Txt><Txt>{sum.message.d}</Txt></View>
        ) : (
          <Group>
            {sum.advice.map((a) => {
              const lesson = lessonFor(a.issue, !!recipe.instant), teach = lesson && !S.learned[lesson.id] && !told.has(lesson.id) ? lesson : null;
              if (teach) told.add(teach.id);
              return (
                <GroupItem key={a.issue}>
                  <View style={{ gap: space.xs }}>
                    {a.said && <Txt type="small" color="muted">{a.said}</Txt>}
                    <Txt type="section" heading={false}>{a.t}</Txt>
                    <RichText segments={parseBold(a.d)} />
                  </View>
                  {(a.fix || teach) && (
                    <View style={{ gap: space.xs, alignItems: "flex-start" }}>
                      {rating.draft.applied.includes(a.issue) ? (
                        <View accessibilityLiveRegion="polite" style={{ minHeight: size.button, flexDirection: "row", alignItems: "center", gap: space.sm }}>
                          <Icon name="check" color="ok" />
                          <Txt type="strong" color="ok" style={{ flexShrink: 1 }}>{sum.savedText}</Txt>
                        </View>
                      ) : a.fix && <Button label={a.fix[2]} kind="soft" onPress={() => rating.fix(a)} />}
                      {teach && <Button label={`Learn: ${teach.title}`} kind="quiet" iconAfter="next" haptic="none" onPress={() => learn(teach.cat, teach.id)} style={{ paddingHorizontal: 0 }} />}
                    </View>
                  )}
                </GroupItem>
              );
            })}
          </Group>
        )}
      </View>
    </View>
  );
}
