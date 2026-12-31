import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type AllowanceRefusal,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { protectedBalance } from "@/credits/anti-farming/spending";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { creditValidator } from "@/credits/validator";
import { formatCreditAmount, formatCreditPrice } from "@/products/credit-money";

import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "../../../models/constants";
import { calculateCreditCost } from "../../../models/models";
import {
  isOwnerMetered,
  type UsageExecutionLoad,
} from "../../../usage-meter/policy";
import type { ChatModelOption } from "../../models";
import type { AiStreamT } from "../../stream/i18n";

/** The daily limit that ends this turn before the wallet is empty. */
export interface DailyLimit {
  message: TranslatedKeyType;
  allowance?: AllowanceRefusal;
}

export interface SetupCreditRefusal {
  gate:
    | "wallet-balance"
    | "limit"
    | "protected-balance"
    | "daily-allowance"
    | "prompt-input"
    | "minimum-output";
  requiredCredits: number;
  spendableCredits?: number;
  allowanceScope?: AllowanceRefusal["scope"];
}

export class CreditValidatorHandler {
  /** The credits the wallet shows right now, undefined when it cannot be read. */
  static async walletBalance(
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<number | undefined> {
    const balance = await CreditRepository.getCreditBalanceForUser(
      user,
      locale,
      logger,
      creditsScopedTranslation.scopedT(locale).t,
    );
    return balance.success ? balance.data.total : undefined;
  }

  static async validateCredits(params: {
    user: JwtPayloadType;
    ipAddress: string | undefined;
    modelInfo: ChatModelOption;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: AiStreamT;
    onCreditRefusal?: (evidence: SetupCreditRefusal) => void;
    executionLoad?: UsageExecutionLoad;
  }): Promise<
    ResponseType<{
      effectiveLeadId: string;
      modelCost: number;
      /** Spendable credits at validation time, in listed credits */
      balance: number;
      /** The credits the wallet shows, for messages to the user */
      walletBalance: number;
      dailyLimit?: DailyLimit;
      freeTierReservationId?: string;
    }>
  > {
    const { user, ipAddress, modelInfo, locale, logger, t, onCreditRefusal } =
      params;
    const leadId = user.leadId;
    if (params.executionLoad && isOwnerMetered(user, params.executionLoad)) {
      // modelCost buys wallet admission and holds. The settlement pipeline
      // still prices model usage from the selected route and its receipts.
      return success({
        effectiveLeadId: leadId,
        modelCost: 0,
        balance: 0,
        walletBalance: 0,
      });
    }
    const { t: creditsT } = creditsScopedTranslation.scopedT(locale);

    const modelCost = calculateCreditCost(
      modelInfo,
      DEFAULT_INPUT_TOKENS,
      DEFAULT_OUTPUT_TOKENS,
    );
    const limited = await CreditRepository.limitRefusal(
      user.isPublic ? undefined : user.id,
      modelCost,
      locale,
    );
    if (limited) {
      onCreditRefusal?.({ gate: "limit", requiredCredits: modelCost });
      return limited;
    }
    let validationResult;
    let effectiveLeadId = leadId;

    if (!user.isPublic) {
      validationResult = await creditValidator.validateUserCredits(
        user,
        modelInfo.id,
        modelCost,
        logger,
        creditsT,
        locale,
        modelInfo.apiProvider,
      );
    } else if (leadId) {
      validationResult = await creditValidator.validateLeadCredits(
        leadId,
        modelInfo.id,
        modelCost,
        logger,
        creditsT,
        locale,
        modelInfo.apiProvider,
      );
    } else if (ipAddress) {
      const leadByIpResult = await creditValidator.validateLeadByIp(
        ipAddress,
        modelInfo.id,
        modelCost,
        locale,
        logger,
        creditsT,
        modelInfo.apiProvider,
      );

      if (!leadByIpResult.success) {
        return fail({
          message: t("route.errors.creditValidationFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
          cause: leadByIpResult,
        });
      }

      effectiveLeadId = leadByIpResult.data.leadId;
      validationResult = success(leadByIpResult.data.validation);
    } else {
      logger.error("No user, lead, or IP address provided");
      return fail({
        message: t("route.errors.noIdentifier"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    if (!validationResult.success) {
      return fail({
        message: t("route.errors.creditValidationFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
        cause: validationResult,
      });
    }

    const eligible = await protectedBalance(
      user.id,
      effectiveLeadId,
      modelInfo.id,
      validationResult.data.spendable,
      modelCost,
      creditsT,
      locale,
      modelInfo.apiProvider,
    );
    if (!eligible.success) {
      onCreditRefusal?.({
        gate: "protected-balance",
        requiredCredits: modelCost,
      });
      return eligible;
    }

    if (!validationResult.data.canUseModel) {
      onCreditRefusal?.({
        gate: "wallet-balance",
        requiredCredits: modelCost,
        spendableCredits: eligible.data,
      });
      // Keep numeric evidence beside the localized 402 without creating a
      // second error-log entry for the same refusal.
      logger.info("[AiStream] Wallet balance refused generation", {
        walletKind: user.isPublic ? "lead" : "user",
        modelId: modelInfo.id,
        requiredCredits: modelCost,
        spendableCredits: eligible.data,
      });

      return fail({
        message: t("route.errors.insufficientCredits", {
          cost: formatCreditPrice(modelCost, locale),
          balance: formatCreditAmount(validationResult.data.balance, locale),
        }),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      });
    }

    // Public free-tier daily cap: hard gate BEFORE generation. PAYMENT_REQUIRED
    // routes into the same out-of-credits conversion card as an empty wallet.
    // Free pools also reserve modelCost here, atomically: parallel turns of
    // one guest / IP pool cannot all pass against the same allowance.
    const capGate = await CreditRepository.gateFreeTierCap(
      user,
      ipAddress,
      modelCost,
      modelInfo.id,
      logger,
      creditsT,
      locale,
      eligible.data,
      false,
      modelInfo.apiProvider,
    );
    if (!capGate.success) {
      if (
        capGate.errorType.errorKey !==
        ErrorResponseTypes.PAYMENT_REQUIRED.errorKey
      ) {
        return capGate;
      }
      onCreditRefusal?.({
        gate: "daily-allowance",
        requiredCredits: modelCost,
        spendableCredits: capGate.allowance?.remaining,
        allowanceScope: capGate.allowance?.scope,
      });
      logger.info("[AiStream] Daily free-tier gate refused generation", {
        walletKind: user.isPublic ? "lead" : "user",
        modelId: modelInfo.id,
        requiredCredits: modelCost,
        spendableCredits: eligible.data,
        gateErrorKey: capGate.errorType.errorKey,
        ...(capGate.allowance?.requestedCredits !== undefined
          ? {
              outcome: "handled-allowance-refusal",
              allowanceRemainingCredits: capGate.allowance.remaining,
            }
          : {}),
      });
      return capGate;
    }

    logger.debug("Credit validation passed", {
      user,
      cost: modelCost,
      balance: validationResult.data.balance,
    });

    return {
      success: true,
      data: {
        effectiveLeadId,
        modelCost,
        freeTierReservationId: capGate.data?.reservationId,
        balance: Math.min(
          eligible.data,
          capGate.data?.remaining ?? eligible.data,
        ),
        walletBalance: validationResult.data.balance,
        dailyLimit:
          capGate.data && capGate.data.remaining < eligible.data
            ? {
                message: capGate.data.limitMessage,
                allowance: capGate.data.limitedBy,
              }
            : undefined,
      },
    };
  }
}
