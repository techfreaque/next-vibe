/** The order of the questions: most refused first, a series stays together. */

import type { QuestionSummary } from "./definition";

type Listed = Pick<QuestionSummary, "refused" | "hedged" | "series">;

function mostRefusedFirst(
  a: Pick<Listed, "refused" | "hedged">,
  b: Pick<Listed, "refused" | "hedged">,
): number {
  return b.refused - a.refused || b.hedged - a.hedged;
}

/** Series side by side, everything else alone. Groups keep the given order. */
export function groupBySeries<TQuestion extends Listed>(
  questions: readonly TQuestion[],
): TQuestion[][] {
  const groups = new Map<string | TQuestion, TQuestion[]>();
  for (const question of questions) {
    const key = question.series ?? question;
    const group = groups.get(key);
    if (group) {
      group.push(question);
    } else {
      groups.set(key, [question]);
    }
  }
  return [...groups.values()];
}

/** A series ranks by its most refused question. */
export function rankQuestions<TQuestion extends Listed>(
  questions: readonly TQuestion[],
): TQuestion[] {
  return groupBySeries(questions.toSorted(mostRefusedFirst)).flat();
}
