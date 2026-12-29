import "server-only";

import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  CREATE_KINDS,
  type CreateKind,
} from "next-vibe/agent/media/media-studio/create-kinds";
import {
  EMPTY_STUDIO_DEFAULTS,
  type StudioDefaults,
} from "next-vibe/agent/media/media-studio/defaults/apply";
import { StudioDefaultsRepository } from "next-vibe/agent/media/media-studio/defaults/repository";
import { MEDIA_HISTORY_PAGE_SIZE } from "next-vibe/agent/media/media-studio/history/constants";
import type { MediaHistoryResponseOutput } from "next-vibe/agent/media/media-studio/history/definition";
import { scopedTranslation as historyTranslation } from "next-vibe/agent/media/media-studio/history/i18n";
import { MediaHistoryRepository } from "next-vibe/agent/media/media-studio/history/repository";
import { HUB_HISTORY_PAGE_SIZE } from "next-vibe/agent/media/media-studio/studio-constants";
import {
  studioModelLists,
  studioModelRequests,
  studioUpscaler,
} from "next-vibe/agent/media/media-studio/studio-models";
import type {
  CommercialUseRow,
  StudioModel,
} from "next-vibe/agent/media/media-studio/studio-types";
import type { ModelRequest } from "next-vibe/agent/models/selection/requested-model";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { isVerifiedCrawlerDocument } from "next-vibe/platforms/web/middleware/public-document.server";

export interface StudioPageData {
  user: JwtPayloadType;
  locale: CountryLanguage;
  platform: Platform;
  crawlerDocument: boolean;
  /** First history page, rendered on the server; undefined if it failed. */
  history: MediaHistoryResponseOutput | undefined;
  models: StudioModel[];
  /** License status of this tool's models, for the commercial-use overview. */
  commercialUse: CommercialUseRow[];
  /** Catalog names and route holds, including models absent from the picker. */
  modelRequests: Record<string, ModelRequest>;
  /** Image page only: the Upscale mode route (null elsewhere or unconfigured). */
  upscaler: StudioModel | null;
  /** The account's saved image/video defaults (empty for guests). */
  defaults: StudioDefaults;
}

/** Cheapest model and model count per tool, for the hub cards. */
export interface StudioKindSummary {
  kind: CreateKind;
  count: number;
  cheapest: StudioModel | undefined;
}

/** Commercial-use rows from the models' own license labels. */
function commercialUseRows(
  locale: CountryLanguage,
  kind: CreateKind,
  models: StudioModel[],
): CommercialUseRow[] {
  return models.flatMap((model) =>
    model.commercialUse
      ? [
          {
            id: model.id,
            name: model.name,
            kind,
            info: model.commercialUse,
            href: model.detailPath ? `/${locale}${model.detailPath}` : null,
          },
        ]
      : [],
  );
}

async function loadUser(locale: CountryLanguage): Promise<{
  user: JwtPayloadType;
  logger: ReturnType<typeof createEndpointLogger>;
}> {
  const logger = createEndpointLogger(false, locale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.CUSTOMER, UserRole.PUBLIC, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  return { user, logger };
}

export async function studioData(
  locale: CountryLanguage,
  kind?: CreateKind,
): Promise<StudioPageData> {
  const [{ user, logger }, crawlerDocument] = await Promise.all([
    loadUser(locale),
    isVerifiedCrawlerDocument(),
  ]);
  const { t } = historyTranslation.scopedT(locale);
  const availability = kind ? await getEnvAvailability() : undefined;
  const [history, lists, defaults] = await Promise.all([
    crawlerDocument
      ? undefined
      : MediaHistoryRepository.list(
          {
            kind,
            paginationInfo: {
              page: 1,
              limit: kind ? MEDIA_HISTORY_PAGE_SIZE : HUB_HISTORY_PAGE_SIZE,
            },
          },
          user,
          logger,
          t,
        ),
    kind ? studioModelLists(user, [kind], availability) : undefined,
    (kind === "image" || kind === "video") && !user.isPublic && user.id
      ? StudioDefaultsRepository.load(user.id, logger)
      : EMPTY_STUDIO_DEFAULTS,
  ]);
  const models = kind ? (lists?.get(kind) ?? []) : [];
  return {
    user,
    locale,
    crawlerDocument,
    history: history?.success ? history.data : undefined,
    models,
    commercialUse: kind ? commercialUseRows(locale, kind, models) : [],
    modelRequests:
      kind && availability ? studioModelRequests(kind, availability) : {},
    upscaler:
      kind === "image" && availability ? studioUpscaler(availability) : null,
    defaults,
    platform: Platform.NEXT_PAGE,
  };
}

function summarize(kind: CreateKind, models: StudioModel[]): StudioKindSummary {
  return {
    kind,
    count: models.length,
    // Sorted by rate. Same pick as the tool page's default model, so the
    // "from" price is what the page opens with.
    cheapest:
      models.find((m) => !m.requiresImage && !m.requiresConsent) ?? models[0],
  };
}

/** Hub cards plus the commercial-use overview of every tool, from one model load. */
export async function studioHubModels(
  user: JwtPayloadType,
  locale: CountryLanguage,
): Promise<{
  summaries: StudioKindSummary[];
  commercialUse: CommercialUseRow[];
}> {
  const lists = await studioModelLists(user, CREATE_KINDS);
  const rows = CREATE_KINDS.flatMap((kind) =>
    commercialUseRows(locale, kind, lists.get(kind) ?? []),
  );
  return {
    summaries: CREATE_KINDS.map((kind) =>
      summarize(kind, lists.get(kind) ?? []),
    ),
    commercialUse: [...new Map(rows.map((row) => [row.id, row])).values()],
  };
}
