import { router, type Href } from "expo-router";

import { goView, recipeById, setupView, unrated, whenText, type State } from "@/core/index.ts";
import { act } from "@/store/store";
import { mmss, type RunningTimer } from "@/timer/clock";
import { useTimer } from "@/timer/TimerProvider";
import { Group, Row } from "@/ui";
import { moveOnce, openPage } from "@/lib/nav";

/** A timer nobody came back to is old news after ten minutes, the same limit as on launch. */
const fresh = (t: RunningTimer | null): t is RunningTimer => !!t && Date.now() - t.endAt < 600_000;

/** The drink that is part way, or null. Looking at another recipe does not lose your place. */
export function partWay(S: State): { step: number; of: number } | null {
  if (S.view !== "setup" && S.view !== "cook") return null;
  const v = setupView(S);
  return v.resumeStep === null ? null : { step: v.resumeStep, of: v.stepCount };
}

const openCook = (drink: string): void => moveOnce(() => {
  act((s) => (s.drink === drink && partWay(s) ? goView(s, "cook") : s));
  router.push(`/cook/${drink}` as Href);
});

/** What was left unfinished: a recipe, a timer, a cup to rate. It reads the clock itself so the shelves do not redraw every tick. */
export function Waiting({ S, now }: { S: State; now: number }) {
  const { timer, left, done } = useTimer();
  const at = partWay(S), todo = unrated(S), mine = fresh(timer) ? timer : null;
  const clock = done ? undefined : mmss(left);
  const last = todo.length ? recipeById(todo[0].d).name : "";
  const when = todo.length ? whenText(todo[0].t, now).replace(/^(To|Yester)day$/, (d) => d.toLowerCase()) : "";
  const rows = [
    at && (() => {
      const timed = mine?.drink === S.drink;
      return (
        <Row
          key="resume" icon="moka" title={`Resume ${recipeById(S.drink).name}`} value={timed ? clock : undefined}
          note={timed && done ? "Time is up, check it" : `Step ${at.step + 1} of ${at.of}`} onPress={() => openCook(S.drink)}
        />
      );
    })(),
    mine && !(at && mine.drink === S.drink) && <TimerRow key="timer" timer={mine} />,
    todo.length > 0 && (
      <Row
        key="rate" icon="star" title={todo.length > 1 ? `${todo.length} drinks to rate` : `Rate your ${last}`}
        note={todo.length > 1 ? `Start with the ${last} from ${when}` : `From ${when}`}
        onPress={() => openPage(`/rate/${todo[0].t}`)}
      />
    ),
  ].filter(Boolean);
  return rows.length ? <Group>{rows}</Group> : null;
}

function TimerRow({ timer }: { timer: RunningTimer }) {
  const { left, done } = useTimer();
  return (
    <Row
      icon="clock" title={`${recipeById(timer.drink as State["drink"]).name} timer`} value={done ? undefined : mmss(left)}
      note={done ? "Time is up, check it" : `Step ${timer.step + 1}`} onPress={() => openCook(timer.drink)}
    />
  );
}

/** On a recipe page: its own timer, still running after Exit. */
export function RecipeTimer({ drink }: { drink: string }) {
  const { timer } = useTimer();
  return fresh(timer) && timer.drink === drink ? <Group><TimerRow timer={timer} /></Group> : null;
}
