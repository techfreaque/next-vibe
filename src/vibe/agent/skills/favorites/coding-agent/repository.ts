import "server-only";

import { statSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";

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

import type { ChatModelId } from "../../../ai-stream/models";
import {
  type Subscription,
  SUBSCRIPTIONS,
} from "../../../ai-stream/providers/native-agent/accounts/schema";
import { readSubscriptions } from "../../../ai-stream/providers/native-agent/accounts/subscriptions";
import {
  getNativeCliCapabilities,
  getSupportedEffortsForModel,
} from "../../../ai-stream/providers/native-agent/options/capabilities";
import type { NativeRunOptions } from "../../../ai-stream/providers/native-agent/options/schema";
import {
  subscriptionClis,
  subscriptionModel,
  subscriptionModels,
} from "../../../ai-stream/run/subscription";
import { vibeCoderSkill } from "../../default-skills/vibe-coder/skill";
import { ModelSelectionType } from "../../enum";
import { scopedTranslation as createTranslation } from "../create/i18n";
import { FavoritesCreateRepository } from "../create/repository";
import { chatFavorites } from "../db";
import { publishFavoritesListChange } from "../list-invalidation";
import type {
  CodingAgentSaveRequest,
  CodingAgentSaveResponse,
  CodingAgentSetupResponse,
  SavedCodingAgent,
} from "./definition";
import { type CodingAgentT, scopedTranslation } from "./i18n";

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
        modelId && CodingAgentFavoriteRepository.subscriptionOfModel(modelId);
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

  private static subscriptionOfModel(
    modelId: ChatModelId,
  ): Subscription | undefined {
    return SUBSCRIPTIONS.find((provider) =>
      subscriptionModels(provider).some(({ id }) => id === modelId),
    );
  }

  static async read(
    user: JwtPayloadType,
  ): Promise<ResponseType<CodingAgentSetupResponse>> {
    const [states, agents] = await Promise.all([
      readSubscriptions(),
      user.id ? CodingAgentFavoriteRepository.readCodingAgents(user.id) : [],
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
    const cwd = resolve(data.cwd.replace(/^~(?=$|\/)/, homedir()));
    if (!statSync(cwd, { throwIfNoEntry: false })?.isDirectory()) {
      return fail({
        message: t("errors.folderMissing", { folder: cwd }),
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
