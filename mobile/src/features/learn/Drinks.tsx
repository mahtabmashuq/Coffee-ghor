import type { LogEntry } from "@/core/index.ts";
import { openPage } from "@/lib/nav";
import { Group, Icon, Row, Txt } from "@/ui";
import { drinkName, drinkNote } from "./words.ts";

/** Drinks you made, each opening its own rating. */
export function Drinks({ title, note, entries }: { title: string; note?: string; entries: LogEntry[] }) {
  return (
    <Group title={title} note={note}>
      {entries.map((x) => {
        const name = drinkName(x), when = drinkNote(x), cups = x.ratings?.length ?? 0;
        const said = cups > 1 ? `${when} · ${cups} ratings` : when;
        return (
          <Row
            key={x.t} title={name} note={said} value={x.rating ? x.rating.toFixed(1) : undefined}
            trailing={x.rating ? <Icon name="star" fill="reward" /> : <Txt type="strong" color="primary">Rate</Txt>}
            onPress={() => openPage({ pathname: "/rate/[t]", params: { t: String(x.t) } })}
            accessibilityLabel={`${name}, ${said}, ${x.rating ? `${x.rating.toFixed(1)} out of 5 stars` : "not rated yet"}`}
            accessibilityHint={x.rating ? "Opens the rating" : "Rate this drink"}
          />
        );
      })}
    </Group>
  );
}
