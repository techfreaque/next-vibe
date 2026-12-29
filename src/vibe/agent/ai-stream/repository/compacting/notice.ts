import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import {
  COMPACTION_PROOF_HEADER,
  signCompactionRequest,
} from "next-vibe/realtime/server/chat-compaction-auth";
import { localHubHttpUrl } from "next-vibe/realtime/server/keyed-signal";

import {
  COMPACTION_HUB_PATH,
  compactionChoiceSchema,
  type CompactionHubRequest,
} from "../../compaction/compaction-notice";
import type { TurnTiming } from "../timing/turn-timing";

export type SaveCompactingState = (
  id: string,
  summary: string,
) => Promise<boolean>;
export type DecideCompaction = (
  threshold: number,
) => Promise<SaveCompactingState | undefined>;

export function postCompactionHub(
  body: CompactionHubRequest,
  signal?: AbortSignal,
): Promise<Response> {
  const serialized = JSON.stringify(body);
  // oxlint-disable-next-line restricted/no-raw-fetch -- loopback IPC to the live connection registry
  return fetch(localHubHttpUrl(COMPACTION_HUB_PATH), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      [COMPACTION_PROOF_HEADER]: signCompactionRequest(serialized),
    },
    body: serialized,
    signal,
  });
}

export function createCompactionDecision({
  user,
  locale,
  logger,
  threadId,
  signal,
  context,
  timing,
}: {
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  threadId: string;
  signal: AbortSignal;
  context: ToolExecutionContext;
  timing?: TurnTiming;
}): DecideCompaction {
  return async (threshold) => {
    const endChoiceWait = timing?.compactionChoiceWait();
    try {
      const response = await postCompactionHub(
        {
          type: "wait",
          userId: user.id,
          threadId,
          notice: {
            id: crypto.randomUUID(),
            threshold,
            favoriteId: context.favoriteId ?? null,
            skillId: context.skillId ?? null,
          },
        },
        signal,
      );
      const choice = response.ok
        ? compactionChoiceSchema.safeParse(await response.json())
        : null;
      if (!choice?.success) {
        logger.error("Unexpected response from the chat compaction hub", {
          status: response.status,
        });
        return undefined;
      }
      if (choice.data !== "save" || signal.aborted) {
        return undefined;
      }
    } catch (error) {
      if (!signal.aborted) {
        logger.error(
          "Could not request a chat compaction decision",
          parseError(error),
        );
      }
      return undefined;
    } finally {
      endChoiceWait?.();
    }

    return async (id, summary) => {
      try {
        const [{ CortexWriteRepository }, { scopedTranslation }] =
          await Promise.all([
            import("../../../cortex/write/repository"),
            import("../../../cortex/write/i18n"),
          ]);
        const result = await CortexWriteRepository.writeFile({
          userId: user.id,
          user,
          locale,
          path: `/documents/chat-state/${threadId}/${id}.md`,
          content: summary,
          logger,
          t: scopedTranslation.scopedT(locale).t,
          platform: Platform.AI,
          toolExecutionContext: context,
        });
        if (!result.success) {
          logger.error("Could not save chat state before compaction", {
            threadId,
            compactionId: id,
            errorType: result.errorType.errorKey,
          });
        }
        return result.success;
      } catch (error) {
        logger.error(
          "Could not save chat state before compaction",
          parseError(error),
          {
            threadId,
            compactionId: id,
          },
        );
        return false;
      }
    };
  };
}
