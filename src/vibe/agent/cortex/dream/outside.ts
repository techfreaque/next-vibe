import "server-only";

/**
 * The second request of a piece: what others wrote, in a file or in an answer
 * the person said yes to. It can only add lines that name their source.
 */
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { scopedTranslation } from "../i18n";
import { type OwnAnswer, readOutside } from "./answer";
import type { DreamAsker } from "./ask";
import type { MemoryRunLine } from "./constants";
import type { DreamFiles } from "./files";
import { answerBefore, type DreamItem } from "./input";
import { DREAM_CLOSING, lineCode, OUTSIDE_INSTRUCTIONS } from "./instructions";
import type { PaidAnswer } from "./paid-answer";
import { FROM_OTHERS } from "./paths";

/** Something others wrote, with the name its lines will carry. */
interface OutsideItem {
  /** What its lines are marked with (instructions.ts). */
  code: string;
  /** The file it is, none for an answer. */
  path: string | null;
  source: string;
  text: string;
  /** The person said yes to it. */
  agreed: boolean;
}

async function outsideItems(
  userId: string,
  locale: CountryLanguage,
  items: readonly DreamItem[],
  agreed: readonly number[],
): Promise<OutsideItem[]> {
  const { t } = scopedTranslation.scopedT(locale);
  const onDay = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const outside: OutsideItem[] = items.flatMap(({ id, at, outside: file }) =>
    file
      ? [
          {
            code: lineCode(id),
            path: file.path,
            source: t("dream.others.file", {
              path: file.path,
              date: onDay.format(at),
            }),
            text: `The file ${file.path}:\n${file.text}`,
            agreed: false,
          },
        ]
      : [],
  );
  for (const index of new Set(agreed)) {
    const item = items[index];
    const answer = item?.reply ? await answerBefore(userId, item.reply) : null;
    if (item?.reply && answer !== null) {
      outside.push({
        code: lineCode(item.id),
        path: null,
        source: t("dream.others.agreed", {
          chat: item.reply.chat,
          date: onDay.format(item.at),
        }),
        text: `The assistant wrote:\n${answer}\n\nThe user replied:\n${item.reply.text}`,
        agreed: true,
      });
    }
  }
  return outside;
}

/** The notes as they are after the first request, new ones included. */
function notesAfter(notes: DreamFiles, own: OwnAnswer): string[] {
  const targets = new Set(notes.memories);
  for (const change of own.changes) {
    const path = change.kind === "move" ? change.to : change.path;
    if (change.kind === "move") {
      targets.delete(change.path);
    }
    if (path.startsWith("/memories/")) {
      targets.add(path);
    }
  }
  return [...targets].toSorted();
}

interface OutsideLines {
  lines: MemoryRunLine[];
  /** Ids of the lines the person said yes to. */
  agreed: ReadonlySet<string>;
  credits: number;
}

export async function askOutside({
  asker,
  userId,
  locale,
  notes,
  items,
  own,
  paid,
  left,
}: {
  asker: DreamAsker;
  userId: string;
  locale: CountryLanguage;
  notes: DreamFiles;
  items: readonly DreamItem[];
  own: OwnAnswer;
  paid: readonly PaidAnswer[];
  left: number;
}): Promise<ResponseType<OutsideLines>> {
  const outside = notes.locked(FROM_OTHERS)
    ? []
    : await outsideItems(userId, locale, items, own.agreed);
  if (outside.length === 0) {
    return success({ lines: [], agreed: new Set(), credits: 0 });
  }
  const memories = notesAfter(notes, own);
  const material = outside
    .map(({ code, text }) => `[${code}] ${text}`)
    .join("\n\n");
  const ours = [
    `# Files a line can belong to\n${memories.join("\n")}`,
    DREAM_CLOSING,
  ];
  const asked = await asker.ask({
    material,
    ours,
    instructions: OUTSIDE_INSTRUCTIONS,
    concise: true,
    already: paid.find((answer) => answer.material === material),
    price: asker.price(OUTSIDE_INSTRUCTIONS, material, ours),
    left,
    read: (answer) =>
      readOutside(answer, {
        codes: outside.map(({ code }) => code),
        memories,
      }),
  });
  if (!asked.success) {
    return asked;
  }
  const known = notes.all.get(FROM_OTHERS);
  const agreed = new Set<string>();
  const lines = asked.data.answer
    .filter(({ text }) => !known?.includes(text))
    .map(({ item, target, text }): MemoryRunLine => {
      const id = crypto.randomUUID();
      if (outside[item]?.agreed) {
        agreed.add(id);
      }
      return {
        id,
        text,
        source: outside[item]?.source ?? "",
        path: outside[item]?.path ?? null,
        target,
      };
    });
  return success({ lines, agreed, credits: asked.data.credits });
}
