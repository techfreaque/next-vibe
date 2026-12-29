import "server-only";

import { and, eq, gte, inArray, like, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { EndedRoute } from "../../../availability/route-availability";
import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { platformKv } from "../../../cortex/db";
import type { ApiProvider } from "../../../models/models";
import { chatModelDefinitions, ChatModelId } from "../../models-definitions";
import { rememberEndedRoute } from "./ended-route-cache";
import { type EndedRouteCode, endedRouteCodeSchema } from "./ended-route-code";

const KEY_PREFIX = "ended-model-route:";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export async function readEndedRoutes(): Promise<EndedRoute[]> {
  const rows = await db
    .select({ key: platformKv.key, value: platformKv.value })
    .from(platformKv)
    .where(like(platformKv.key, `${KEY_PREFIX}%`));
  return rows.flatMap(({ key, value }) => {
    const route = key.slice(KEY_PREFIX.length);
    const separator = route.indexOf(":");
    const code = endedRouteCodeSchema.safeParse(value);
    return separator > 0 && code.success
      ? [
          {
            apiProvider: route.slice(0, separator),
            providerModel: route.slice(separator + 1),
            code: code.data,
          },
        ]
      : [];
  });
}

/** The unique key gives one transition across processes and deployments. */
export async function recordEndedRoute(
  apiProvider: ApiProvider,
  providerModel: string,
  code: EndedRouteCode,
  logger: EndpointLogger,
): Promise<boolean> {
  const modelIds = Object.values(ChatModelId).filter((id) =>
    chatModelDefinitions[id].providers.some(
      (route) =>
        route.apiProvider === apiProvider &&
        route.providerModel === providerModel,
    ),
  );
  if (modelIds.length === 0) {
    return false;
  }
  try {
    const key = `${KEY_PREFIX}${apiProvider}:${providerModel}`;
    const [claimed] = await db
      .insert(platformKv)
      .values({ key, value: code })
      .onConflictDoNothing()
      .returning({ key: platformKv.key });
    rememberEndedRoute({ apiProvider, providerModel, code });
    if (claimed) {
      let recentPeople: number | null = null;
      try {
        const [usage] = await db
          .select({
            people: sql<number>`count(distinct coalesce(${chatThreads.userId}, ${chatThreads.leadId}))::int`,
          })
          .from(chatMessages)
          .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
          .where(
            and(
              inArray(chatMessages.model, modelIds),
              eq(chatMessages.role, ChatMessageRole.ASSISTANT),
              gte(chatMessages.createdAt, new Date(Date.now() - WEEK_MS)),
            ),
          );
        recentPeople = usage?.people ?? 0;
      } catch {
        // The retirement still stands if we cannot count prior users.
      }
      logger.error(
        `[Model routes] Provider ended ${apiProvider}/${providerModel}`,
        {
          apiProvider,
          providerModel,
          modelIds: modelIds.join(", "),
          upstreamErrorCode: code,
          recentPeople,
        },
      );
    }
    return true;
  } catch (error) {
    logger.error("[Model routes] Could not record provider retirement", {
      apiProvider,
      providerModel,
      upstreamErrorCode: code,
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}
