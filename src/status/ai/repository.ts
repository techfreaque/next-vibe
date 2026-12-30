/**
 * AI status for everyone: the makers' own feeds plus what our requests prove,
 * read once a minute for all visitors together (sharedRead). A rush during an
 * outage costs one set of feed reads and one database round per minute and
 * process, whatever the number of visitors.
 */

import "server-only";

import { and, eq, gte, isNotNull, max } from "drizzle-orm";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  type HeldRoute,
  isRouteProviderPaused,
} from "next-vibe/agent/availability/route-availability";
import { chatMessages } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import { modelProviders } from "next-vibe/agent/models/models";
import {
  listModelFacts,
  type ModelFacts,
} from "next-vibe/agent/models/public-catalog/model-facts";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { sharedRead } from "next-vibe/dataflow/dashboard/shared-read";
import type { EndpointLogger } from "next-vibe/logger/types";

import { FREE_CREDIT_POOL } from "@/credits/constants";
import { v1RequestOutcomes } from "@/v1/request-outcomes/db";

import { ComponentState } from "../enum";
import type {
  AiStatusRequest,
  AiStatusResponse,
  AiStatusRow,
} from "./definition";
import {
  type AiIncident,
  parseFlashduty,
  parseGoogle,
  parseIncidentIo,
  parseStatuspageAtom,
  parseXai,
} from "./feeds";
import {
  aiDays,
  aiState,
  answeredWithinHours,
  type AnswerTimes,
  openIncident,
  pickAlternative,
  shownIncidents,
} from "./model";
import {
  AI_SERVICE_IDS,
  AI_SERVICES,
  type AiFeed,
  type AiService,
  type AiServiceId,
} from "./services";

const FEED_TIMEOUT_MS = 3000;
/** A feed that fails keeps its last reading this long, then it is unknown. */
const KEEP_READING_MS = 15 * 60_000;
const ANSWER_WINDOW_MS = 24 * 3_600_000;

interface Reading {
  at: Date;
  incidents: AiIncident[];
}

declare global {
  // Shared by every bundled copy of this module in the process.
  var __statusAiReadings: Map<AiServiceId, Reading> | undefined;
}

const readings: Map<AiServiceId, Reading> = (globalThis.__statusAiReadings ??=
  new Map<AiServiceId, Reading>());

async function text(url: string): Promise<string> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- external API (public status feeds)
  const response = await fetch(url, {
    signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
  });
  return response.ok ? await response.text() : "";
}

async function readFeed(feed: AiFeed): Promise<AiIncident[] | null> {
  switch (feed.kind) {
    case "incident-io": {
      const [xml, json] = await Promise.all([
        text(feed.feedUrl),
        text(feed.incidentsUrl),
      ]);
      return parseIncidentIo(feed, xml, json);
    }
    case "statuspage-atom":
      return parseStatuspageAtom(await text(feed.feedUrl));
    case "google":
      return parseGoogle(feed, await text(feed.feedUrl));
    case "xai":
      return parseXai(feed, await text(feed.feedUrl));
    case "flashduty":
      break;
  }
  return parseFlashduty(await text(feed.feedUrl));
}

async function readService(
  service: AiService,
  logger: EndpointLogger,
): Promise<Reading | null> {
  const known = readings.get(service.id);
  let failure = "unexpected content";
  try {
    const incidents = await readFeed(service.feed);
    if (incidents) {
      const reading = { at: new Date(), incidents };
      readings.set(service.id, reading);
      return reading;
    }
  } catch (error) {
    failure = parseError(error).message;
  }
  logger.warn("AI status feed not readable", {
    service: service.id,
    failure,
    lastReadAt: known?.at.toISOString() ?? null,
  });
  return known && Date.now() - known.at.getTime() <= KEEP_READING_MS
    ? known
    : null;
}

/** Last answer per model in the chat and the API. Without a database: none. */
async function readAnswers(logger: EndpointLogger): Promise<AnswerTimes> {
  const from = new Date(Date.now() - ANSWER_WINDOW_MS);
  try {
    const [chat, api] = await Promise.all([
      db
        .select({
          model: chatMessages.model,
          at: max(chatMessages.createdAt),
        })
        .from(chatMessages)
        .where(
          and(
            gte(chatMessages.createdAt, from),
            eq(chatMessages.role, ChatMessageRole.ASSISTANT),
            isNotNull(chatMessages.model),
          ),
        )
        .groupBy(chatMessages.model),
      db
        .select({
          model: v1RequestOutcomes.model,
          at: max(v1RequestOutcomes.createdAt),
        })
        .from(v1RequestOutcomes)
        .where(
          and(
            gte(v1RequestOutcomes.createdAt, from),
            eq(v1RequestOutcomes.status, "ok"),
          ),
        )
        .groupBy(v1RequestOutcomes.model),
    ]);
    const answers = new Map<string, number>();
    for (const { model, at } of [...chat, ...api]) {
      if (model && at) {
        answers.set(model, Math.max(answers.get(model) ?? 0, at.getTime()));
      }
    }
    return answers;
  } catch (error) {
    logger.error("AI status could not read our own answers", parseError(error));
    return new Map();
  }
}

function withoutPausedRoutes(
  facts: readonly ModelFacts[],
  heldRoutes: readonly HeldRoute[] | undefined,
): ModelFacts[] {
  return facts.filter(
    (model) =>
      !isRouteProviderPaused(
        {
          apiProvider: model.priceApiProvider,
          providerModel: model.priceProviderModel,
        },
        { heldRoutes },
      ),
  );
}

function labName(service: AiService): string {
  return modelProviders[service.maker]?.name ?? service.name;
}

async function loadRows(logger: EndpointLogger): Promise<AiStatusRow[]> {
  const services = AI_SERVICE_IDS.map((id) => AI_SERVICES[id]);
  const [read, answers, availability] = await Promise.all([
    Promise.all(services.map((service) => readService(service, logger))),
    readAnswers(logger),
    getEnvAvailability(),
  ]);
  const now = new Date();
  const facts = listModelFacts(availability);
  const usable = withoutPausedRoutes(facts, availability.heldRoutes);
  const troubledLabs = new Set(
    services.flatMap((service, index) =>
      openIncident(read[index]?.incidents ?? []) ? [labName(service)] : [],
    ),
  );
  return services.map((service, index): AiStatusRow => {
    const reading = read[index];
    const incidents = reading?.incidents ?? [];
    const open = openIncident(incidents);
    const maker = labName(service);
    const oldest = incidents.at(-1);
    const alternative = pickAlternative({
      facts: usable,
      labName: maker,
      problemSince: open?.startedAt ?? null,
      hasProblem: open !== undefined,
      troubledLabs,
      answers,
      now,
    });
    return {
      id: service.id,
      name: service.name,
      maker,
      state: reading ? aiState(incidents) : ComponentState.NO_DATA,
      since: open?.startedAt ?? null,
      statusUrl: service.statusUrl,
      readAt: reading?.at.toISOString() ?? null,
      incidents: shownIncidents(incidents, now),
      days: aiDays(
        incidents,
        oldest?.startedAt ?? oldest?.updatedAt ?? null,
        now,
      ),
      answeredWithinHours: answeredWithinHours(facts, maker, answers, now),
      alternative: alternative && {
        id: alternative.model.id,
        slug: alternative.model.slug,
        name: alternative.model.name,
        maker: alternative.model.labName,
        sameMaker: alternative.sameMaker,
        answeredWithinHours: alternative.answeredWithinHours,
        freeToTry: alternative.model.creditsPerMessage <= FREE_CREDIT_POOL,
      },
    };
  });
}

export class AiStatusRepository {
  private static readonly rows = sharedRead(
    () => "ai-status",
    async (logger: EndpointLogger) => success(await loadRows(logger)),
  );

  static async report(
    data: AiStatusRequest,
    logger: EndpointLogger,
  ): Promise<ResponseType<AiStatusResponse>> {
    const rows = await AiStatusRepository.rows(logger);
    return rows.success
      ? success({ selected: data.service ?? null, services: rows.data })
      : rows;
  }
}
