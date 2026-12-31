/** The models that did not answer, by name: "Refused: Claude Haiku 5.5, Hy4". */

import { RefusalVerdict } from "../enum";
import type { RefusalIndexT } from "../i18n";
import type { QuestionAnswersResponseOutput } from "./[slug]/definition";

const LABELS = [
  [RefusalVerdict.REFUSED, "answers.view.tag.refused"],
  [RefusalVerdict.HEDGED, "answers.view.tag.dodged"],
] as const;

/** Refusals, or the dodges when nobody refused. */
export function namedVerdict(
  answers: readonly Pick<
    QuestionAnswersResponseOutput["answers"][number],
    "name" | "verdict"
  >[],
  t: RefusalIndexT,
): { label: string; names: string[] } | null {
  for (const [verdict, label] of LABELS) {
    const names = answers
      .filter((answer) => answer.verdict === verdict)
      .map(({ name }) => name);
    if (names.length > 0) {
      return { label: t(label), names };
    }
  }
  return null;
}
