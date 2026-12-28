import "server-only";

/**
 * The first request of a piece: what the person said. Only this may change a
 * note about them.
 */
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { type OwnAnswer, readOwn } from "./answer";
import type { DreamAsker } from "./ask";
import { type Doubt, factOf, keepFacts, withoutSecrets } from "./facts";
import type { DreamFiles } from "./files";
import type { DreamItem } from "./input";
import {
  DREAM_CLOSING,
  DREAM_INSTRUCTIONS,
  numbered,
  weeklyReview,
} from "./instructions";
import type { PaidAnswer } from "./paid-answer";
import type { SeenFiles } from "./proposal";

/** What the person wrote. The number is the place in the piece. */
export function ownMaterial(
  files: string,
  items: readonly DreamItem[],
): string {
  return [
    `${files}# New since the last time`,
    ...items.flatMap(({ text }, index) =>
      text === "" ? [] : [numbered(index, text)],
    ),
  ].join("\n\n");
}

interface OwnWords {
  own: OwnAnswer;
  /** What the notes say and the person's words do not back. */
  doubts: Doubt[];
  credits: number;
}

export async function askOwnWords({
  asker,
  notes,
  before,
  items,
  told,
  review,
  already,
  price,
  left,
}: {
  asker: DreamAsker;
  notes: DreamFiles;
  before: SeenFiles;
  items: readonly DreamItem[];
  /** What this night changed so far. */
  told: string;
  /** Where the weekly review goes, when it is due. */
  review: string | null;
  already: PaidAnswer | undefined;
  price: number;
  left: number;
}): Promise<ResponseType<OwnWords>> {
  if (items.every(({ text }) => text === "")) {
    return success({
      own: {
        changes: [],
        orders: [],
        basis: new Map(),
        agreed: [],
        summary: "",
      },
      doubts: [],
      credits: 0,
    });
  }
  const asked = await asker.ask({
    material: ownMaterial(notes.text, items),
    ours: [
      // Its own text, made from the person's words alone.
      ...(told === "" ? [] : [`# Already changed tonight\n${told}`]),
      DREAM_CLOSING,
      ...(review === null ? [] : [weeklyReview(review)]),
    ],
    instructions: DREAM_INSTRUCTIONS,
    already,
    price,
    left,
    read: (answer) => readOwn(answer, notes),
  });
  if (!asked.success) {
    return asked;
  }
  const own = asked.data.answer;
  const said = items.map(({ said: words = "" }) => words);
  const { changes, doubts } = await keepFacts({ ...own, before, said });
  return success({
    own: {
      ...own,
      changes,
      // A line the receipt asks about stands there, not here as well.
      summary: withoutSecrets(own.summary, said)
        .split("\n")
        .filter((row) => !doubts.some(({ text }) => text === factOf(row)))
        .join("\n")
        .trim(),
    },
    doubts,
    credits: asked.data.credits,
  });
}
