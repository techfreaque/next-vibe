/**
 * An answer to an incognito chat ends when its person leaves the page.
 *
 * Silence never counts: a dropped line, a phone in a pocket and a switched tab
 * say nothing, and the answer runs on. Only a closing page says goodbye
 * (`pagehide`). A reload says it too, so the hub waits and then asks whether any
 * page is on the chat: the reloaded one, another tab, or one that came back.
 */

import { z } from "zod";

import { incognitoPageContactChannel } from "../../agent/ai-stream/stream/incognito-page-contact";
import { CountryLanguageValues } from "../../core/i18n/core/config";
import {
  privateJwtPayloadSchema,
  publicJwtPayloadSchema,
} from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { publishWsEvent } from "../core/emitter";
import { LONG_POLL_IDLE_MS } from "../core/event-stream";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";

export const INCOGNITO_DEPARTURE_CHANNEL = "internal/incognito-departure";
const departureEvent = "incognito-departure";

/** A closed long-poll page counts as there until its poll window ends. */
export const INCOGNITO_DEPARTURE_GRACE_MS = LONG_POLL_IDLE_MS + 5_000;

const departureSchema = z.object({
  threadId: z.uuid(),
  messageId: z.uuid().optional(),
  user: z.union([publicJwtPayloadSchema, privateJwtPayloadSchema]),
  locale: z.enum(CountryLanguageValues),
});
export type IncognitoDeparture = z.infer<typeof departureSchema>;

/** App side: tell the hub, which knows the pages. */
export function announceIncognitoDeparture(
  departure: IncognitoDeparture,
  logger: EndpointLogger,
): void {
  publishWsEvent(
    {
      channel: INCOGNITO_DEPARTURE_CHANNEL,
      event: departureEvent,
      data: {
        endpointPath: ["vibe", "agent", "ai-stream", "cancel"],
        endpointMethod: "POST",
        eventName: departureEvent,
        responseData: {},
        requestData: {},
        urlPathParams: {},
        payload: departure,
      },
    },
    logger,
  );
}

/** Hub side: wait for a page, and stop the answer if none is there. */
export class IncognitoDepartures {
  private readonly waiting = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(
    private readonly hasPage: (channel: string) => Promise<boolean>,
    private readonly stop: (departure: IncognitoDeparture) => Promise<void>,
    private readonly logger: EndpointLogger,
    private readonly graceMs = INCOGNITO_DEPARTURE_GRACE_MS,
  ) {}

  receive(event: string, envelope: AnyEndpointEventEnvelope): void {
    if (event !== departureEvent) {
      return;
    }
    const result = departureSchema.safeParse(envelope.payload);
    if (!result.success) {
      this.logger.error("Invalid incognito departure event");
      return;
    }
    const departure = result.data;
    const { user, threadId } = departure;
    const channel = incognitoPageContactChannel(
      user.isPublic ? user.leadId : user.id,
      threadId,
    );
    this.returned(channel);
    this.waiting.set(
      channel,
      setTimeout(() => {
        this.waiting.delete(channel);
        void this.leave(channel, departure);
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

  private async leave(
    channel: string,
    departure: IncognitoDeparture,
  ): Promise<void> {
    try {
      if (!(await this.hasPage(channel))) {
        await this.stop(departure);
      }
    } catch (error) {
      this.logger.error(
        "Could not stop the answer of a left incognito chat",
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }
}
