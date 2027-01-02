/**
 * An answer to an incognito chat ends when its person leaves the page.
 *
 * Silence never counts: a dropped line, a phone in a pocket and a switched tab
 * say nothing, and the answer runs on. Only a closing page says goodbye (a
 * `leave` frame from `pagehide`). A reload says it too, so the hub waits and
 * then asks whether any page is on the chat: the reloaded one, another tab, or
 * one that came back. None: Stop, as the button does.
 */

import {
  incognitoPageContactChannel,
  readIncognitoPageContactChannel,
} from "../../agent/ai-stream/stream/incognito-page-contact";
import { defaultLocale } from "../../core/i18n/core/config";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { LONG_POLL_IDLE_MS } from "../core/event-stream";

/**
 * Long enough for a slow reload, and for the hub to drop a closed long-poll
 * page, which counts as there until its poll window ends.
 */
export const INCOGNITO_DEPARTURE_GRACE_MS = LONG_POLL_IDLE_MS + 5_000;

export interface LeftAnswer {
  user: JwtPayloadType;
  threadId: string;
  messageId: string | undefined;
}

export async function stopLeftAnswer(
  { user, threadId, messageId }: LeftAnswer,
  logger: EndpointLogger,
): Promise<void> {
  const [{ cancelRepository }, { scopedTranslation }] = await Promise.all([
    import("../../agent/ai-stream/cancel/repository"),
    import("../../agent/ai-stream/cancel/i18n"),
  ]);
  logger.info("[WS] Stopping the answer of a left incognito chat", {
    threadId,
  });
  await cancelRepository.cancelStream(
    { threadId, messageId },
    user,
    scopedTranslation.scopedT(defaultLocale).t,
    logger,
    defaultLocale,
  );
}

export class IncognitoDepartures {
  private readonly waiting = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(
    private readonly hasPage: (channel: string) => Promise<boolean>,
    private readonly stop: (left: LeftAnswer) => Promise<void>,
    private readonly logger: EndpointLogger,
    private readonly graceMs = INCOGNITO_DEPARTURE_GRACE_MS,
  ) {}

  /** A page said goodbye. Only the chat's own person can end its answer. */
  left(channel: string, user: JwtPayloadType, messageId?: string): void {
    const contact = readIncognitoPageContactChannel(channel);
    const ownerId = user.isPublic ? user.leadId : user.id;
    if (
      !contact ||
      channel !== incognitoPageContactChannel(ownerId, contact.threadId)
    ) {
      return;
    }
    this.returned(channel);
    this.waiting.set(
      channel,
      setTimeout(() => {
        this.waiting.delete(channel);
        void this.stopIfGone(channel, {
          user,
          threadId: contact.threadId,
          messageId,
        });
      }, this.graceMs),
    );
  }

  /** A page joined the chat: the person is back, also if its line drops later. */
  returned(channel: string): void {
    clearTimeout(this.waiting.get(channel));
    this.waiting.delete(channel);
  }

  close(): void {
    for (const channel of [...this.waiting.keys()]) {
      this.returned(channel);
    }
  }

  private async stopIfGone(channel: string, left: LeftAnswer): Promise<void> {
    try {
      if (!(await this.hasPage(channel))) {
        await this.stop(left);
      }
    } catch (error) {
      this.logger.error(
        "Could not stop the answer of a left incognito chat",
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }
}
