import "server-only";

/**
 * Put a file back to a stored version, for cortex-revert and cortex-restore.
 * It is an ordinary write (or delete, when the version is "no such file"), so
 * protection, virtual mounts, embeddings and cross-instance sync apply and the
 * change can itself be undone.
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import type { CortexDiff } from "../_shared/content-diff";
import { scopedTranslation as deleteScopedTranslation } from "../delete/i18n";
import { CortexDeleteRepository } from "../delete/repository";
import type { CortexRevisionOperationValue } from "../revisions/enum";
import { scopedTranslation as writeScopedTranslation } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import { buildCortexDiff } from "./revisions";

export async function writeCortexVersion({
  user,
  locale,
  path,
  nodeId,
  current,
  target,
  operation,
  logger,
  toolExecutionContext,
  platform,
}: {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  path: string;
  /** The file it belongs to: it comes back with its history. */
  nodeId: string | null;
  current: string | null;
  /** Null = the version is "no such file". */
  target: string | null;
  operation: CortexRevisionOperationValue;
  logger: EndpointLogger;
  toolExecutionContext: ToolExecutionContext;
  platform: Platform;
}): Promise<
  ResponseType<{
    responsePath: string;
    size: number;
    updatedAt: Date;
    revisionId: string | null;
    diff: CortexDiff | null;
  }>
> {
  if (target === null) {
    const deleted = await CortexDeleteRepository.deleteNode({
      userId: user.id,
      user,
      locale,
      path,
      logger,
      t: deleteScopedTranslation.scopedT(locale).t,
      toolExecutionContext,
      platform,
    });
    if (!deleted.success) {
      return deleted;
    }
    return success({
      responsePath: deleted.data.responsePath,
      size: 0,
      updatedAt: new Date(),
      revisionId: null,
      diff: buildCortexDiff(current ?? "", ""),
    });
  }
  return await CortexWriteRepository.writeFile({
    userId: user.id,
    user,
    locale,
    path,
    content: target,
    createParents: true,
    logger,
    t: writeScopedTranslation.scopedT(locale).t,
    toolExecutionContext,
    platform,
    revisionOperation: operation,
    ...(nodeId && { fileId: nodeId }),
  });
}
