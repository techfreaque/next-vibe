import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  findProviderKey,
  PROVIDER_KEYS,
  type ProviderKey,
} from "next-vibe/env/providers/catalog";
import { checkProviderKey } from "next-vibe/env/providers/check-key";
import { scopedTranslation as settingsTranslation } from "next-vibe/env/settings/i18n";
import { SystemSettingsRepository } from "next-vibe/env/settings/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type ProviderKeyReading,
  readBalanceThresholds,
  readProviderKey,
} from "@/finance/sources/provider-balance";

import { readSubscriptions } from "../ai-stream/providers/native-agent/accounts/subscriptions";
import { activeProviderAccountRouteHolds } from "../ai-stream/providers/routing/route-stall-breaker";
import { agentEnv } from "../env";
import type {
  AiProviderKeyRemoveRequest,
  AiProviderKeyRemoveResponse,
  AiProviderKeyRequest,
  AiProviderKeyResponse,
  AiProvidersRequest,
  AiProvidersResponse,
} from "./definition";
import { readProviderFacts } from "./facts/repository";
import { scopedTranslation } from "./i18n";
import { KEY_ROUTES } from "./key-models";
import { listOwnServers } from "./own-servers/repository";
import type { ProviderKeyStatus } from "./schema";
import { providerKeyStatus } from "./status";
import { getProviderUsage } from "./usage/repository";

const READING_TTL_MS = 60_000;
const readings = new Map<
  string,
  { apiKey: string; at: number; reading: Promise<ProviderKeyReading> }
>();
/** Keys saved here that this process has not loaded yet. Empty: removed. */
const savedKeys = new Map<string, string>();

const agentKeys: ReadonlyMap<string, string> = new Map(
  Object.entries(agentEnv).flatMap(([name, value]) =>
    typeof value === "string" && value.trim()
      ? [[name, value.trim()] as const]
      : [],
  ),
);

/** Asks the provider with a request that costs nothing. */
async function askProvider(
  key: ProviderKey,
  apiKey: string,
): Promise<ProviderKeyReading> {
  try {
    const reading = await readProviderKey(
      key.envKey,
      apiKey,
      await readBalanceThresholds(),
    );
    if (reading.state !== "unmeasured" || !key.check) {
      return reading;
    }
    const checked = await checkProviderKey(key.check, apiKey);
    if (checked === "invalid") {
      return { state: "rejected" };
    }
    return checked === "valid"
      ? { state: "working", balance: reading.balance }
      : reading;
  } catch (error) {
    return { state: "unreachable", detail: parseError(error).message };
  }
}

function currentReading(
  key: ProviderKey,
  apiKey: string,
  refresh: boolean,
): Promise<ProviderKeyReading> {
  const known = readings.get(key.envKey);
  if (
    known &&
    !refresh &&
    known.apiKey === apiKey &&
    Date.now() - known.at < READING_TTL_MS
  ) {
    return known.reading;
  }
  const reading = askProvider(key, apiKey);
  readings.set(key.envKey, { apiKey, at: Date.now(), reading });
  return reading;
}

async function readKeyStatus(
  key: ProviderKey,
  refresh: boolean,
): Promise<ProviderKeyStatus> {
  const apiKey = agentKeys.get(key.envKey);
  const saved = savedKeys.get(key.envKey);
  const hold = activeProviderAccountRouteHolds().find(({ apiProvider }) =>
    KEY_ROUTES[key.envKey]?.includes(apiProvider),
  );
  return {
    envKey: key.envKey,
    name: key.name,
    group: key.group,
    accountUrl: key.keyUrl,
    ...providerKeyStatus({
      hasKey: apiKey !== undefined,
      pending:
        saved === undefined || saved === (apiKey ?? "")
          ? null
          : saved
            ? "saved"
            : "removed",
      reading: apiKey ? await currentReading(key, apiKey, refresh) : null,
      pausedUntil: hold?.until ?? null,
    }),
  };
}

/** One status per known key, from readings of the last minute unless asked again. */
export function providerKeyStatuses(
  refresh = false,
): Promise<ProviderKeyStatus[]> {
  return Promise.all(PROVIDER_KEYS.map((key) => readKeyStatus(key, refresh)));
}

export async function getAiProviders(
  data: AiProvidersRequest,
  signal: AbortSignal,
): Promise<ResponseType<AiProvidersResponse>> {
  const refresh = data.refresh ?? false;
  const [usage, subscriptions, keys, writable, servers, facts] =
    await Promise.all([
      getProviderUsage({ refresh }, signal),
      readSubscriptions(),
      providerKeyStatuses(refresh),
      SystemSettingsRepository.checkWritable(),
      listOwnServers(),
      readProviderFacts(),
    ]);
  if (!usage.success) {
    return usage;
  }
  return success({
    subscriptions,
    quotas: usage.data.providers,
    keys,
    servers,
    facts,
    writable,
  });
}

/** Checks a key and saves it. A rejected one never replaces what is there. */
export async function saveAiProviderKey(
  data: AiProviderKeyRequest,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<AiProviderKeyResponse>> {
  const { t } = scopedTranslation.scopedT(locale);
  const key = findProviderKey(data.envKey);
  if (!key) {
    return fail({
      message: t("key.errors.unknownProvider"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const apiKey = data.apiKey.trim();
  const reading = await askProvider(key, apiKey);
  if (reading.state === "rejected") {
    return fail({
      message: t("key.errors.rejected", { provider: key.name }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const saved = await SystemSettingsRepository.patchSettings(
    { [key.envKey]: apiKey },
    logger,
    settingsTranslation.scopedT(locale).t,
    user,
  );
  if (!saved.success) {
    return saved;
  }
  savedKeys.set(key.envKey, apiKey);
  return success({
    name: key.name,
    checked: reading.state === "working",
    balance: "balance" in reading ? reading.balance : null,
  });
}

/** Takes a key out of the settings. The running server uses it until a restart. */
export async function removeAiProviderKey(
  { envKey }: AiProviderKeyRemoveRequest,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<AiProviderKeyRemoveResponse>> {
  const key = findProviderKey(envKey);
  if (!key) {
    return fail({
      message: scopedTranslation
        .scopedT(locale)
        .t("key.errors.unknownProvider"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const removed = await SystemSettingsRepository.clearSetting(
    key.envKey,
    logger,
    settingsTranslation.scopedT(locale).t,
    user,
  );
  if (!removed.success) {
    return removed;
  }
  savedKeys.set(key.envKey, "");
  return success({ name: key.name });
}
