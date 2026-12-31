import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type Subscription,
  SUBSCRIPTIONS,
} from "../../../ai-stream/providers/native-agent/accounts/schema";
import { readSubscriptions } from "../../../ai-stream/providers/native-agent/accounts/subscriptions";
import {
  exhaustedWindow,
  nativeQuotaProvider,
} from "../../../ai-stream/providers/native-agent/billing/native-quota";
import {
  getNativeCliCapabilities,
  getSupportedEffortsForModel,
} from "../../../ai-stream/providers/native-agent/options/capabilities";
import type { NativeRunOptions } from "../../../ai-stream/providers/native-agent/options/schema";
import {
  currentQuotaWindows,
  readClaudeAccounts,
  readSavedQuota,
  summarizeClaudeAccounts,
} from "../../../ai-stream/providers/native-agent/quota/repository";
import { QuotaProvider } from "../../../ai-stream/providers/native-agent/quota/schema";
import {
  subscriptionClis,
  subscriptionModel,
  subscriptionModels,
  subscriptionOfModel,
} from "../../../ai-stream/run/subscription";
import { defaultSourcePacing } from "../../../usage-policy/pacing";
import { readSourcePolicy } from "../../../usage-policy/repository";
import { vibeCoderSkill } from "../../default-skills/vibe-coder/skill";
import { ModelSelectionType } from "../../enum";
import { scopedTranslation as createTranslation } from "../create/i18n";
import { FavoritesCreateRepository } from "../create/repository";
import { chatFavorites } from "../db";
import { publishFavoritesListChange } from "../list-invalidation";
import type {
  CodingAccount,
  CodingAgentSaveRequest,
  CodingAgentSaveResponse,
  CodingAgentSetupResponse,
  CodingQuota,
  SavedCodingAgent,
} from "./definition";
import { type CodingAgentT, scopedTranslation } from "./i18n";
import { projectFolder } from "./project-folder";

function codingQuota(
  provider: Parameters<typeof exhaustedWindow>[0],
  windows: Parameters<typeof exhaustedWindow>[1],
): CodingQuota {
  const { weekly } = windows;
  const now = Date.now();
  // The week ends later than the five hours, so it is named first.
  const exhausted =
    exhaustedWindow(provider, { weekly, fiveHour: null }, now) ??
    exhaustedWindow(provider, windows, now);
  return {
    weeklyLeftPercent: weekly ? Math.round(100 - weekly.usedPercent) : null,
    exhaustedUntil: exhausted?.resetsAt ?? null,
  };
}

export class CodingAgentFavoriteRepository {
  /** The person's coder variants configured with a project folder, in favorites order. */
  static async readCodingAgents(
    userId: string,
  ): Promise<{ provider: Subscription; agent: SavedCodingAgent }[]> {
    const rows = await db
      .select({
        id: chatFavorites.slug,
        name: chatFavorites.customVariantName,
        modelSelection: chatFavorites.modelSelection,
        options: chatFavorites.nativeOptions,
      })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, userId),
          eq(chatFavorites.skillId, vibeCoderSkill.id),
        ),
      )
      .orderBy(asc(chatFavorites.position));
    return rows.flatMap(({ id, name, modelSelection, options }) => {
      const modelId =
        modelSelection?.selectionType === ModelSelectionType.MANUAL
          ? modelSelection.manualModelId
          : undefined;
      const provider =
        modelId &&
        SUBSCRIPTIONS.find((item) => item === subscriptionOfModel(modelId));
      return provider && options?.cwd
        ? [
            {
              provider,
              agent: {
                id,
                name: name ?? id,
                skillId: vibeCoderSkill.id,
                modelId,
                cwd: options.cwd,
                sandbox: options.sandbox ?? null,
                effort: options.effort ?? null,
              },
            },
          ]
        : [];
    });
  }

  /** What is left of the quota each model of a subscription spends. */
  private static async readQuotas(): Promise<
    (providerModel: string) => CodingQuota | null
  > {
    const read = [
      QuotaProvider.CLAUDE_CODE,
      QuotaProvider.CODEX,
      QuotaProvider.ANTIGRAVITY_GOOGLE,
      QuotaProvider.ANTIGRAVITY_CLAUDE,
    ];
    const entries = await Promise.all(
      read.map((provider) => readSavedQuota(provider)),
    );
    const quotas = new Map(
      entries.map((entry) => [
        entry.provider,
        codingQuota(entry.provider, currentQuotaWindows(entry, Date.now())),
      ]),
    );
    return (providerModel) => {
      const provider = nativeQuotaProvider(providerModel);
      return (provider && quotas.get(provider)) ?? null;
    };
  }

  /** The sign-ins behind Claude. The other providers keep one per computer. */
  private static async readClaudeSignIns(): Promise<CodingAccount[]> {
    const [accounts, policy] = await Promise.all([
      readClaudeAccounts(),
      readSourcePolicy(QuotaProvider.CLAUDE_CODE),
    ]);
    return summarizeClaudeAccounts(
      accounts,
      policy.success
        ? policy.data
        : { pacing: defaultSourcePacing, override: null },
      Date.now(),
    ).map(({ id, email, signedIn, next, weekly, fiveHour }) => ({
      id,
      email,
      signedIn,
      next,
      quota: codingQuota(QuotaProvider.CLAUDE_CODE, { weekly, fiveHour }),
    }));
  }

  static async read(
    user: JwtPayloadType,
  ): Promise<ResponseType<CodingAgentSetupResponse>> {
    const [states, agents, quotaOf, claudeAccounts] = await Promise.all([
      readSubscriptions(),
      user.id ? CodingAgentFavoriteRepository.readCodingAgents(user.id) : [],
      CodingAgentFavoriteRepository.readQuotas(),
      CodingAgentFavoriteRepository.readClaudeSignIns(),
    ]);
    return success({
      subscriptions: states.map((state) => {
        const cli = subscriptionClis[state.provider];
        const agent =
          agents.find(({ provider }) => provider === state.provider)?.agent ??
          null;
        const model = subscriptionModel(state.provider, agent?.modelId);
        return {
          ...state,
          model: model?.name ?? "",
          sandboxes: [...getNativeCliCapabilities(cli).supportedSandboxes],
          efforts: model
            ? [...getSupportedEffortsForModel(cli, model.name)]
            : [],
          models: subscriptionModels(state.provider).map(
            ({ id, cli: modelCli, name }) => ({
              id,
              quota: quotaOf(`${modelCli}:${name}`),
            }),
          ),
          accounts: state.provider === "claude-code" ? claudeAccounts : [],
          agent,
        };
      }),
      suggestedFolder: process.cwd(),
    });
  }

  static async save({
    data,
    user,
    logger,
    locale,
    t,
  }: {
    data: CodingAgentSaveRequest;
    user: JwtPayloadType;
    logger: EndpointLogger;
    locale: CountryLanguage;
    t: CodingAgentT;
  }): Promise<ResponseType<CodingAgentSaveResponse>> {
    if (!user.id) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const cwd = projectFolder(data.cwd);
    if (!cwd) {
      return fail({
        message: t("errors.folderMissing", { folder: data.cwd }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const cli = subscriptionClis[data.provider];
    if (
      !getNativeCliCapabilities(cli).supportedSandboxes.includes(data.sandbox)
    ) {
      return fail({
        message: t("errors.access", {
          name: t(`subscriptions.${data.provider}.name`),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const nativeOptions: NativeRunOptions = {
      cwd,
      sandbox: data.sandbox,
      ...(data.effort && { effort: data.effort }),
    };
    const saved = (
      await CodingAgentFavoriteRepository.readCodingAgents(user.id)
    ).find(({ provider }) => provider === data.provider);
    const id =
      saved?.agent.id ??
      (await CodingAgentFavoriteRepository.create(
        data.provider,
        user,
        logger,
        locale,
      ));
    if (id) {
      await db
        .update(chatFavorites)
        .set({ nativeOptions, updatedAt: new Date() })
        .where(
          and(eq(chatFavorites.userId, user.id), eq(chatFavorites.slug, id)),
        );
      publishFavoritesListChange(user.id, logger);
    }
    const agent = (
      await CodingAgentFavoriteRepository.readCodingAgents(user.id)
    ).find((entry) => entry.agent.id === id)?.agent;
    return agent
      ? success({ agent })
      : fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
  }

  private static async create(
    provider: Subscription,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<string | undefined> {
    const model = subscriptionModel(provider);
    if (!model) {
      return undefined;
    }
    const created = await FavoritesCreateRepository.createFavorite(
      {
        skillId: vibeCoderSkill.id,
        customVariantName: scopedTranslation
          .scopedT(locale)
          .t(`subscriptions.${provider}.name`),
        modelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: model.id,
        },
      },
      user,
      logger,
      createTranslation.scopedT(locale).t,
      locale,
    );
    return created.success ? created.data.id : undefined;
  }
}
