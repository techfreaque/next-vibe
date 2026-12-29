import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { cortexNodeRevisions, cortexNodes } from "../../db";
import { publishCortexListChange } from "../../list/list-invalidation";
import { CortexRevisionOperation } from "../../revisions/enum";
import {
  commitCortex,
  cortexCaller,
  type CortexStore,
  type CortexTransaction,
} from "../../store/store";
import { cortexDreamLines } from "../db";
import { factOf, withLineBack } from "../facts";
import { entryOf } from "../others";
import { FROM_OTHERS } from "../paths";
import type {
  CortexDreamLineRequestOutput,
  CortexDreamLineResponseOutput,
} from "./definition";
import type { scopedTranslation } from "./i18n";

type LineT = ReturnType<typeof scopedTranslation.scopedT>["t"];

export class CortexDreamLineRepository {
  static async decide({
    data: { id, choice },
    user,
    locale,
    logger,
    t,
    toolExecutionContext,
    platform,
  }: {
    data: CortexDreamLineRequestOutput;
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: LineT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<CortexDreamLineResponseOutput>> {
    const caller = await cortexCaller({
      userId: user.id,
      user,
      locale,
      toolExecutionContext,
      platform,
    });
    let refused: ResponseType<CortexDreamLineResponseOutput> | undefined;
    try {
      const state = await db.transaction(async (tx) => {
        const done = await commitCortex(
          caller,
          (store) => decideLine(tx, store, user.id, id, choice, t),
          tx,
        );
        if (!done.success) {
          refused = done;
          return tx.rollback();
        }
        return done.data.state;
      });
      publishCortexListChange(user.id, logger);
      return success({ state });
    } catch (error) {
      if (refused) {
        return refused;
      }
      logger.error("A line of a memory run could not be decided", {
        userId: user.id,
        error: parseError(error),
      });
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}

/** Puts a removed line back where it stood, as the history of its file has it. */
async function restoreLine(
  tx: CortexTransaction,
  store: CortexStore,
  userId: string,
  line: typeof cortexDreamLines.$inferSelect,
): Promise<ResponseType<CortexDreamLineResponseOutput>> {
  const path = line.doubt ? line.target : FROM_OTHERS;
  const entry = entryOf(line);
  const isIt = (row: string): boolean =>
    line.doubt ? factOf(row) === line.text : row === entry;
  const has = (text: string): boolean => text.split("\n").some(isIt);
  const versions = await tx
    .select({
      before: cortexNodeRevisions.beforeContent,
      after: cortexNodeRevisions.afterContent,
    })
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        eq(cortexNodeRevisions.path, path),
      ),
    )
    .orderBy(desc(cortexNodeRevisions.createdAt))
    .limit(50);
  const old =
    versions.find(({ before, after }) => has(before) && !has(after))?.before ??
    (line.doubt ? `- ${line.text}` : entry);
  const restored = await store.put(
    path,
    CortexRevisionOperation.EDIT,
    (current) =>
      success({ content: withLineBack(current?.content ?? "", old, isIt) }),
  );
  return restored.success ? success({ state: "open" }) : restored;
}

async function decideLine(
  tx: CortexTransaction,
  store: CortexStore,
  userId: string,
  id: string,
  choice: CortexDreamLineRequestOutput["choice"],
  t: LineT,
): Promise<ResponseType<CortexDreamLineResponseOutput>> {
  const mine = and(
    eq(cortexDreamLines.id, id),
    eq(cortexDreamLines.userId, userId),
  );
  const [line] = await tx.select().from(cortexDreamLines).where(mine).limit(1);
  if (!line) {
    return fail({
      message: t("post.gone"),
      errorType: ErrorResponseTypes.NOT_FOUND,
      expected: true,
    });
  }
  // Two taps, or two open pages: the first one counts.
  if (choice === "open" && line.state === "deleted") {
    const restored = await restoreLine(tx, store, userId, line);
    if (!restored.success) {
      return restored;
    }
    await tx.update(cortexDreamLines).set({ state: choice }).where(mine);
    return success({ state: choice });
  }
  if (choice === "open" || line.state !== "open") {
    return success({ state: line.state });
  }
  if (line.doubt) {
    if (choice === "deleted") {
      let isThere = false;
      const removed = await store.put(
        line.target,
        CortexRevisionOperation.EDIT,
        (current) => {
          const rows = current?.content?.split("\n") ?? [];
          const place = rows.findIndex((row) => factOf(row) === line.text);
          isThere = place !== -1;
          return success({
            content: (isThere ? rows.toSpliced(place, 1) : rows).join("\n"),
          });
        },
      );
      if (!removed.success) {
        return removed;
      }
      if (!isThere) {
        return fail({
          message: t("post.gone"),
          errorType: ErrorResponseTypes.NOT_FOUND,
          expected: true,
        });
      }
    }
    await tx.update(cortexDreamLines).set({ state: choice }).where(mine);
    return success({ state: choice });
  }
  if (choice === "fact") {
    const noted = await store.put(
      line.target,
      CortexRevisionOperation.EDIT,
      (current) =>
        success({
          content:
            `${current?.content?.trimEnd() ?? ""}\n- ${line.text}\n`.trimStart(),
        }),
    );
    if (!noted.success) {
      return noted;
    }
  }
  const entry = entryOf(line);
  const [others] = await tx
    .select({ text: cortexNodes.content })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.path, FROM_OTHERS),
        eq(cortexNodes.isDeleted, false),
      ),
    )
    .limit(1);
  const rows = others?.text?.split("\n") ?? [];
  // The person may have changed or removed it there already.
  if (rows.includes(entry)) {
    const removed = await store.put(
      FROM_OTHERS,
      CortexRevisionOperation.EDIT,
      () =>
        success({ content: rows.filter((row) => row !== entry).join("\n") }),
    );
    if (!removed.success) {
      return removed;
    }
  }
  await tx.update(cortexDreamLines).set({ state: choice }).where(mine);
  return success({ state: choice });
}
