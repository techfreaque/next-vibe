import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { AnyModelId } from "../vibe/agent/models/models";
import type { CreditsT } from "./i18n";
import { CreditRepository } from "./repository";
import { listedSpendable } from "./spendable";

/**
 * Validation Result Interface
 */
export interface CreditValidationResult {
  hasCredits: boolean;
  cost: number;
  /** What the wallet shows, for messages to the user. */
  balance: number;
  /** The same credits in listed credits: compare costs with this. */
  spendable: number;
  canUseModel: boolean;
}

/**
 * Credit Validator Interface
 */
export interface CreditValidatorInterface {
  validateUserCredits(
    user: JwtPrivatePayloadType,
    modelId: AnyModelId,
    modelCost: number,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    apiProvider: string | undefined,
  ): Promise<ResponseType<CreditValidationResult>>;

  validateLeadCredits(
    leadId: string,
    modelId: AnyModelId,
    modelCost: number,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    apiProvider: string | undefined,
  ): Promise<ResponseType<CreditValidationResult>>;

  validateLeadByIp(
    ipAddress: string,
    modelId: AnyModelId,
    modelCost: number,
    locale: string,
    logger: EndpointLogger,
    t: CreditsT,
    apiProvider: string | undefined,
  ): Promise<
    ResponseType<{
      leadId: string;
      validation: CreditValidationResult;
    }>
  >;
}

/**
 * Credit Validator Implementation
 */
class CreditValidator implements CreditValidatorInterface {
  async validateUserCredits(
    user: JwtPrivatePayloadType,
    modelId: AnyModelId,
    modelCost: number,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    apiProvider: string | undefined,
  ): Promise<ResponseType<CreditValidationResult>> {
    try {
      const balanceResult = await CreditRepository.getBalance(
        user,
        logger,
        t,
        locale,
      );

      if (!balanceResult.success) {
        return fail({
          message: t("errors.getBalanceFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
          cause: balanceResult,
        });
      }

      const { total: balance, free } = balanceResult.data;
      const spendable = listedSpendable(
        { free, paid: balance - free },
        apiProvider,
      );
      const hasCredits = spendable >= modelCost;

      logger.debug("Validated user credits", {
        userId: user.id,
        modelId,
        cost: modelCost,
        balance,
        spendable,
        hasCredits,
      });

      return success({
        hasCredits,
        cost: modelCost,
        balance,
        spendable,
        canUseModel: hasCredits || modelCost === 0,
      });
    } catch (error) {
      logger.error("Failed to validate user credits", parseError(error), {
        userId: user.id,
        modelId,
      });
      return fail({
        message: t("errors.getBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  async validateLeadCredits(
    leadId: string,
    modelId: AnyModelId,
    modelCost: number,
    logger: EndpointLogger,
    t: CreditsT,
    locale: CountryLanguage,
    apiProvider: string | undefined,
  ): Promise<ResponseType<CreditValidationResult>> {
    try {
      const balanceResult = await CreditRepository.getLeadBalance(
        leadId,
        logger,
        t,
        locale,
      );
      if (!balanceResult.success) {
        return fail({
          message: t("errors.getLeadBalanceFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
          cause: balanceResult,
        });
      }

      const { total: balance, free } = balanceResult.data;
      const spendable = listedSpendable(
        { free, paid: balance - free },
        apiProvider,
      );
      const hasCredits = spendable >= modelCost;

      logger.debug("Validated lead credits", {
        leadId,
        modelId,
        cost: modelCost,
        balance,
        spendable,
        hasCredits,
      });

      return success({
        hasCredits,
        cost: modelCost,
        balance,
        spendable,
        canUseModel: hasCredits || modelCost === 0,
      });
    } catch (error) {
      logger.error("Failed to validate lead credits", parseError(error), {
        leadId,
        modelId,
      });
      return fail({
        message: t("errors.getLeadBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  async validateLeadByIp(
    ipAddress: string,
    modelId: AnyModelId,
    modelCost: number,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: CreditsT,
    apiProvider: string | undefined,
  ): Promise<
    ResponseType<{
      leadId: string;
      validation: CreditValidationResult;
    }>
  > {
    try {
      const leadResult = await CreditRepository.getOrCreateLeadByIp(
        ipAddress,
        locale,
        logger,
        t,
      );

      if (!leadResult.success) {
        return fail({
          message: t("errors.getOrCreateLeadFailed"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
          cause: leadResult,
        });
      }

      const { leadId, credits, free } = leadResult.data;
      const spendable = listedSpendable(
        { free, paid: credits - free },
        apiProvider,
      );
      const hasCredits = spendable >= modelCost;

      logger.debug("Validated lead by IP", {
        ipAddress,
        leadId,
        modelId,
        cost: modelCost,
        balance: credits,
        spendable,
        hasCredits,
      });

      return success({
        leadId,
        validation: {
          hasCredits,
          cost: modelCost,
          balance: credits,
          spendable,
          canUseModel: hasCredits || modelCost === 0,
        },
      });
    } catch (error) {
      logger.error("Failed to validate lead by IP", parseError(error), {
        ipAddress,
        modelId,
      });
      return fail({
        message: t("errors.getLeadBalanceFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

export const creditValidator = new CreditValidator();
