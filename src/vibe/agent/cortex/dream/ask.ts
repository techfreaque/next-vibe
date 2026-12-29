import "server-only";

/** How a nightly run asks its model, and what that may cost. */
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { TaskGuard } from "next-vibe/tasks/watchdog/guard";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import {
  type ChatModelOption,
  getChatModelForUser,
} from "../../ai-stream/models";
import { AiStreamRepository } from "../../ai-stream/repository";
import { estimateRequestMessageTokens } from "../../ai-stream/repository/context/request-input";
import { resolveModelSkill } from "../../ai-stream/repository/model-choice/modality-resolver";
import type { AiStreamRunPostResponseOutput } from "../../ai-stream/run/definition";
import { resolveRunFavorite } from "../../ai-stream/run/run-favorite";
import { getEnvAvailability } from "../../availability/env-availability";
import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "../../models/constants";
import { calculateCreditCost } from "../../models/models";
import { isOwnerMetered } from "../../usage-meter/policy";
import { scopedTranslation } from "../i18n";
import { materialLine } from "./instructions";
import type { PaidAnswer } from "./paid-answer";
import { type PieceBudget, pieceCredits } from "./piece";

export type DreamRunParams = Parameters<
  typeof AiStreamRepository.runAndWait
>[0] & {
  user: JwtPrivatePayloadType;
  taskId: string;
};

/** The system prompt around our own text. */
const SYSTEM_TOKENS = 5_000;
/** An answer that cannot be used is asked for once more, with the reason. */
const TRIES = 2;

/** The model the person picked for these runs, as the run itself finds it. */
async function runModel({
  data,
  user,
  locale,
  logger,
  t,
}: DreamRunParams): Promise<ResponseType<ChatModelOption>> {
  const { favoriteId, config } = await resolveRunFavorite({
    favoriteId: data.favoriteId,
    skill: data.skill,
    userId: user.id,
  });
  const model = data.model === "auto" ? undefined : data.model;
  const resolved = await resolveModelSkill({
    model,
    skill: model || !favoriteId ? data.skill || undefined : undefined,
    favoriteConfig: config,
    favoriteId: model ? undefined : favoriteId,
    user,
    locale,
    logger,
    t,
  });
  return resolved.success
    ? success(
        getChatModelForUser(
          resolved.data.model,
          user,
          await getEnvAvailability(),
        ),
      )
    : resolved;
}

export interface DreamQuestion<T> {
  /** What there is to read, and what is ours behind it. */
  material: string;
  ours: readonly string[];
  instructions: string;
  /** The answer a stopped run had paid for. */
  already: PaidAnswer | undefined;
  /** The most it can cost, and what may be spent. */
  price: number;
  left: number;
  read: (answer: string) => T | null;
  /** It only restates what it reads: no long thinking. */
  concise?: boolean;
}

/** Everything one run asks, under one title and one mark. */
export class DreamAsker {
  /** What the run has spent, and its last turn. */
  readonly spent = { credits: 0, promptTokens: 0, completionTokens: 0 };
  last: AiStreamRunPostResponseOutput | null = null;

  private constructor(
    private readonly params: DreamRunParams,
    private readonly run: { runId: string; title: string },
    private readonly model: ChatModelOption,
  ) {}

  static async create(
    params: DreamRunParams,
    run: { runId: string; title: string },
  ): Promise<ResponseType<DreamAsker>> {
    const model = await runModel(params);
    return model.success
      ? success(new DreamAsker(params, run, model.data))
      : model;
  }

  tokens(content: string): number {
    return estimateRequestMessageTokens(
      [{ role: "user", content }],
      this.model,
    );
  }

  /** What requests that all carry `fixed` may cost. */
  budget(fixed: string, credits: number): PieceBudget {
    return {
      model: this.model,
      modelCost: calculateCreditCost(
        this.model,
        DEFAULT_INPUT_TOKENS,
        DEFAULT_OUTPUT_TOKENS,
      ),
      credits,
      fixedTokens: SYSTEM_TOKENS + this.tokens(fixed),
    };
  }

  /** The most one request with this text can cost. */
  price(
    instructions: string,
    material: string,
    ours: readonly string[],
  ): number {
    return pieceCredits(
      this.budget(instructions, 0),
      this.tokens([material, ...ours].join("\n\n")),
    );
  }

  async creditsLeft(): Promise<ResponseType<number>> {
    const { taskId, user, locale, logger } = this.params;
    const run = await TaskGuard.creditsLeft(taskId, new Date());
    // The owner's own runs are counted, not paid from a wallet.
    if (isOwnerMetered(user)) {
      return success(run);
    }
    const wallet = await CreditRepository.getCreditBalanceForUser(
      user,
      locale,
      logger,
      creditsTranslation.scopedT(locale).t,
    );
    return wallet.success ? success(Math.min(run, wallet.data.total)) : wallet;
  }

  /**
   * One request, or the answer to it that a stopped run had paid for. An
   * answer that cannot be used is asked for once more.
   */
  async ask<T>({
    material,
    ours,
    instructions,
    already,
    price,
    left,
    read,
    concise = false,
  }: DreamQuestion<T>): Promise<ResponseType<{ answer: T; credits: number }>> {
    const { data, locale, toolExecutionContext } = this.params;
    const { t } = scopedTranslation.scopedT(locale);
    let credits = already?.credits ?? 0;
    const taken = already && read(already.text);
    this.spent.credits += credits;
    if (taken) {
      return success({ answer: taken, credits });
    }
    const request = [
      // The first line names the chat of the run.
      this.run.title,
      `The mark is ${this.run.runId}.`,
      materialLine(this.run.runId),
      material,
      materialLine(this.run.runId),
      ...ours,
    ].join("\n\n");
    let refused: ReturnType<typeof fail> | null = null;
    for (let tries = 0; tries < TRIES; tries++) {
      if (price > left - credits) {
        break;
      }
      const turn = await AiStreamRepository.runAndWait({
        ...this.params,
        toolExecutionContext: {
          ...toolExecutionContext,
          conciseThinking: concise,
        },
        data: {
          ...data,
          prompt: refused
            ? `${request}\n\nYour last answer could not be used: ${refused.message} Answer again.`
            : request,
          instructions,
          availableTools: [],
          pinnedTools: null,
          preCalls: null,
          excludeMemories: true,
          maxTurns: 1,
        },
      });
      if (!turn.success) {
        return turn;
      }
      this.last = turn.data;
      credits += turn.data.creditCost ?? 0;
      this.spent.credits += turn.data.creditCost ?? 0;
      this.spent.promptTokens += turn.data.promptTokens ?? 0;
      this.spent.completionTokens += turn.data.completionTokens ?? 0;
      if (toolExecutionContext.abortSignal.aborted) {
        return fail({
          message: t("dream.stopped"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const answer = read(turn.data.text ?? "");
      if (answer) {
        return success({ answer, credits });
      }
      refused = fail({
        message: t("dream.unreadable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    return refused ?? noRoom(price, locale);
  }
}

/** What is new waits for a night with more room. */
export function noRoom(
  price: number,
  locale: CountryLanguage,
): ReturnType<typeof fail> {
  return fail({
    message: scopedTranslation
      .scopedT(locale)
      .t("dream.noRoom", { credits: Math.ceil(price) }),
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    expected: true,
  });
}
