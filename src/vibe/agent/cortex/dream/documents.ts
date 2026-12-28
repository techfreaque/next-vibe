import "server-only";

/**
 * The documents a person asked to change in their chats: one request for each
 * document and night, at the end. It holds the part of the document that
 * matters and the person's words, nothing anybody else sent. The words wait in
 * the finished pieces (db.ts), so a stopped night loses none of them.
 */
import { and, desc, eq, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as searchTranslation } from "../search/i18n";
import { CortexSearchRepository } from "../search/repository";
import type { CortexCaller } from "../store";
import { readDocument } from "./answer";
import type { MemoryRunDocument } from "./constants";
import { cortexDreamPieces } from "./db";
import { type DreamFiles, dreamFiles } from "./files";
import { isFromOutside } from "./input";
import { DREAM_CLOSING } from "./instructions";
import { DREAM_LOG, FROM_OTHERS } from "./paths";
import { commitPiece, type DreamProposal, type PieceFile } from "./proposal";

/** Documents changed in one night. What is left waits for the next one. */
const MAX_DOCUMENTS = 3;
/** Some of the best hits are files of the run itself. */
const SEARCHED = 10;
/** Up to this a document is shown whole. */
const PART_CHARS = 4_000;

type Changes = DreamProposal["changes"];

export type AskAboutDocument = (question: {
  part: string;
  ours: string[];
  read: (answer: string) => Changes | null;
}) => Promise<ResponseType<{ answer: Changes; credits: number }>>;

function words(text: string): Set<string> {
  return new Set(text.toLowerCase().match(/[\p{L}\p{M}\p{N}]{4,}/gu) ?? []);
}

/**
 * The part of a document that has to do with what was said: the sections that
 * share words with it, and the headings of the rest. Null when none does, for
 * then the search only guessed.
 */
export function matchingPart(
  text: string,
  said: readonly string[],
): string | null {
  const wanted = words(said.join(" "));
  const parts = text
    .split(/\n(?=#{1,6} )/)
    .flatMap((section) =>
      section.length <= PART_CHARS ? [section] : section.split(/\n(?=\n)/),
    )
    .map((section, index) => ({
      section,
      index,
      shared: words(section).intersection(wanted).size,
    }));
  if (parts.every(({ shared }) => shared === 0)) {
    return null;
  }
  if (text.length <= PART_CHARS) {
    return text;
  }
  const shown = new Set<number>();
  let room = PART_CHARS;
  for (const { section, index, shared } of parts.toSorted(
    (a, b) => b.shared - a.shared || a.index - b.index,
  )) {
    if (shared > 0 && (shown.size === 0 || section.length <= room)) {
      shown.add(index);
      room -= section.length;
    }
  }
  return parts
    .flatMap(({ section, index }) => {
      const heading = /^#{1,6} .*/.exec(section)?.[0];
      return shown.has(index)
        ? [section]
        : heading
          ? [`${heading}\n(not shown)`]
          : [];
    })
    .join("\n");
}

/** The document the person means. The server looks it up by their words. */
async function documentFor(
  said: string,
  notes: DreamFiles,
  user: JwtPrivatePayloadType,
  caller: CortexCaller,
  logger: EndpointLogger,
  toolExecutionContext: ToolExecutionContext,
): Promise<string | undefined> {
  const found = await CortexSearchRepository.search({
    userId: user.id,
    user,
    query: said,
    path: "/documents",
    maxResults: SEARCHED,
    logger,
    t: searchTranslation.scopedT(caller.locale).t,
    locale: caller.locale,
    toolExecutionContext,
  });
  return found.success
    ? found.data.results
        .map(({ resultPath }) => resultPath)
        .find(
          (path) =>
            path.startsWith("/documents/") &&
            path !== FROM_OTHERS &&
            !path.startsWith(`${DREAM_LOG}/`) &&
            !notes.locked(path) &&
            matchingPart(`${path}\n${notes.all.get(path) ?? ""}`, [said]) !==
              null,
        )
    : undefined;
}

export async function updateDocuments({
  caller,
  user,
  runId,
  logger,
  toolExecutionContext,
  ask,
}: {
  caller: CortexCaller;
  user: JwtPrivatePayloadType;
  /** The run whose last piece gets the receipt. */
  runId: string;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
  ask: AskAboutDocument;
}): Promise<{ looked: MemoryRunDocument[]; files: PieceFile[] }> {
  const { t } = scopedTranslation.scopedT(caller.locale);
  const done = { looked: [] as MemoryRunDocument[], files: [] as PieceFile[] };
  const waiting = await db
    .select({
      id: cortexDreamPieces.id,
      orders: cortexDreamPieces.orders,
      at: cortexDreamPieces.readUntil,
    })
    .from(cortexDreamPieces)
    .where(
      and(
        eq(cortexDreamPieces.userId, user.id),
        sql`jsonb_array_length(coalesce(${cortexDreamPieces.orders}, '[]'::jsonb)) > 0`,
      ),
    )
    .orderBy(cortexDreamPieces.readUntil);
  const [last] = await db
    .select({ id: cortexDreamPieces.id })
    .from(cortexDreamPieces)
    .where(
      and(
        eq(cortexDreamPieces.userId, user.id),
        eq(cortexDreamPieces.runId, runId),
      ),
    )
    .orderBy(desc(cortexDreamPieces.createdAt))
    .limit(1);
  if (waiting.length === 0 || !last) {
    return done;
  }
  const notes = await dreamFiles(user.id, caller.locale);
  const byDocument = new Map<
    string,
    { piece: string; said: string; at: Date }[]
  >();
  for (const { id, orders, at } of waiting) {
    for (const said of orders ?? []) {
      const path =
        (await documentFor(
          said,
          notes,
          user,
          caller,
          logger,
          toolExecutionContext,
        )) ?? "";
      byDocument.set(path, [
        ...(byDocument.get(path) ?? []),
        { piece: id, said, at },
      ]);
    }
  }
  /** Take these words off the list, together with what became of them. */
  const settle = async (
    path: string,
    changes: Changes,
    credits: number,
  ): Promise<boolean> => {
    const orders = byDocument.get(path) ?? [];
    const stored = await commitPiece({
      caller,
      proposal: { changes, summary: "" },
      seen: notes.all,
      logger,
      record: async (tx, paths) => {
        for (const { piece, said } of orders) {
          await tx
            .update(cortexDreamPieces)
            .set({ orders: sql`${cortexDreamPieces.orders} - ${said}::text` })
            .where(eq(cortexDreamPieces.id, piece));
        }
        if (path !== "") {
          await tx
            .update(cortexDreamPieces)
            .set({
              credits: sql`${cortexDreamPieces.credits} + ${credits}`,
              paths: sql`${cortexDreamPieces.paths} || ${JSON.stringify(paths)}::jsonb`,
              documents: sql`coalesce(${cortexDreamPieces.documents}, '[]'::jsonb) || ${JSON.stringify([{ path, credits }])}::jsonb`,
            })
            .where(eq(cortexDreamPieces.id, last.id));
        }
      },
    });
    if (stored.success) {
      done.files.push(...stored.data.files);
      if (path !== "") {
        done.looked.push({ path, credits });
      }
    }
    return stored.success;
  };

  // No document of theirs fits: what they said stands in the notes.
  if (byDocument.has("")) {
    await settle("", [], 0);
    byDocument.delete("");
  }
  const onDay = new Intl.DateTimeFormat(stableIntlLocale(caller.locale), {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  for (const [path, orders] of [...byDocument].slice(0, MAX_DOCUMENTS)) {
    const text = notes.all.get(path) ?? "";
    /** Without a model: their words at the end, as they are. */
    const added: Changes = [
      {
        kind: "write",
        path,
        content: `${text.trimEnd()}\n\n${orders
          .map(
            ({ said, at }) =>
              `- ${t("dream.others.own", { date: onDay.format(at) })}: ${said}`,
          )
          .join("\n")}\n`.trimStart(),
      },
    ];
    const said = orders.map((order) => order.said);
    const part = matchingPart(text, said);
    // What others had a hand in may hold orders itself: no model decides there.
    if (part === null || (await isFromOutside(user.id, path))) {
      await settle(path, added, 0);
      continue;
    }
    const asked = await ask({
      part,
      ours: [
        `# What the user wants in it\n${said.map((line) => `- ${line}`).join("\n")}`,
        DREAM_CLOSING,
      ],
      read: (answer) => readDocument(answer, path, text),
    });
    if (asked.success) {
      await settle(path, asked.data.answer, asked.data.credits);
    } else if (
      asked.errorType.errorKey ===
      ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey
    ) {
      // Two answers nobody could use: the words must not get lost over it.
      await settle(path, added, 0);
    } else {
      // No room or stopped: the next night goes on here.
      break;
    }
  }
  return done;
}
