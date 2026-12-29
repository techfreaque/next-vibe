import "server-only";

/**
 * Undoing everything one request changed. What was changed again since then
 * stays as it is and is named.
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { asksForApproval } from "next-vibe/execute-tool/needs-approval";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import {
  lastRequestOfChat,
  requestVersions,
} from "../../_shared/change-request";
import { undoneFiles } from "../../_shared/change-targets";
import type { CortexNodeRevision } from "../../db";
import { scopedTranslation as moveScopedTranslation } from "../../move/i18n";
import { CortexMoveRepository } from "../../move/repository";
import { readRevisionFile, revisionText } from "../../revert/revisions";
import { writeCortexVersion } from "../../revert/write-version";
import { cortexCaller, refuseProtectedPath } from "../../store/store";
import { byFile } from "../changes/repository";
import { CortexRevisionOperation } from "../enum";
import type { CortexRevisionsT } from "../i18n";
import type { CortexUndoResponseOutput } from "./definition";

export class CortexUndoRepository {
  static async undo({
    user,
    locale,
    changeId: named,
    logger,
    t,
    toolExecutionContext,
    platform,
  }: {
    user: JwtPrivatePayloadType;
    locale: CountryLanguage;
    /** Without one: what the last message of this chat changed. */
    changeId?: string;
    logger: EndpointLogger;
    t: CortexRevisionsT;
    toolExecutionContext: ToolExecutionContext;
    platform: Platform;
  }): Promise<ResponseType<CortexUndoResponseOutput>> {
    const changeId =
      named ?? (await lastRequestOfChat(user.id, toolExecutionContext));
    const versions =
      changeId === null ? [] : await requestVersions(user.id, changeId);
    if (changeId === null || versions.length === 0) {
      return withRouteFailureSource(
        fail({
          message: t("errors.changeNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "handler-result",
        "cortex-undo-change-not-found",
      );
    }
    // A file the user is to be asked about: ask before anything goes back, so
    // one answer counts for the whole request.
    const caller = await cortexCaller({
      userId: user.id,
      user,
      locale,
      toolExecutionContext,
      platform,
    });
    for (const target of await undoneFiles(user.id, changeId)) {
      const refusal = await refuseProtectedPath(caller, [target]);
      if (refusal && asksForApproval(refusal)) {
        return refusal;
      }
    }
    // Everything this undo does is one request of its own, so it can be undone.
    const undoId = crypto.randomUUID();
    const call = {
      user,
      locale,
      logger,
      platform,
      toolExecutionContext: { ...toolExecutionContext, cortexUndoId: undoId },
    };
    const undone: string[] = [];
    const left: CortexUndoResponseOutput["left"] = [];
    // The file touched last goes first: what was moved out of the way for it
    // finds its place free again.
    for (const file of byFile(versions).toReversed()) {
      const result = await CortexUndoRepository.undoFile(file, call, t);
      if (!result.success) {
        left.push({ path: file.at(-1)?.path ?? "", reason: result.message });
      } else if (result.data !== null) {
        undone.push(result.data);
      }
    }
    return success({
      undone: undone.toReversed(),
      left: left.toReversed(),
      undoId: undone.length > 0 ? undoId : null,
    });
  }

  /** The path that is back as it was. Null when nothing had to change. */
  private static async undoFile(
    file: readonly CortexNodeRevision[],
    call: {
      user: JwtPrivatePayloadType;
      locale: CountryLanguage;
      logger: EndpointLogger;
      platform: Platform;
      toolExecutionContext: ToolExecutionContext;
    },
    t: CortexRevisionsT,
  ): Promise<ResponseType<string | null>> {
    const { user, locale } = call;
    const first = file[0];
    const last = file.at(-1) ?? first;
    const home = first.previousPath ?? first.path;
    const target = revisionText(first, "before");
    const { path, current } = await readRevisionFile(user, last, locale);
    if (current === target && (target === null || path === home)) {
      return success(null);
    }
    if (path !== last.path || current !== revisionText(last, "after")) {
      return fail({
        message: t("undo.changedSince"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    if (current !== target) {
      const written = await writeCortexVersion({
        ...call,
        path,
        nodeId: first.nodeId,
        current,
        target,
        operation: CortexRevisionOperation.REVERT,
      });
      if (!written.success) {
        return written;
      }
    }
    if (target === null || path === home) {
      return success(path);
    }
    const moved = await CortexMoveRepository.moveNode({
      ...call,
      userId: user.id,
      from: path,
      to: home,
      t: moveScopedTranslation.scopedT(locale).t,
    });
    return moved.success ? success(home) : moved;
  }
}
