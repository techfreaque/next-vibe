import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";

import * as spending from "@/credits/anti-farming/spending";
import { CreditRepository } from "@/credits/repository";
import { creditValidator } from "@/credits/validator";

import { ChatModelId, getChatModelById } from "../../models";
import { scopedTranslation } from "../../stream/i18n";
import {
  CreditValidatorHandler,
  type SetupCreditRefusal,
} from "./credit-validator-handler";

const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [],
};
const { t } = scopedTranslation.scopedT(defaultLocale);
const params = {
  user,
  locale: defaultLocale,
  ipAddress: undefined,
  modelInfo: getChatModelById(ChatModelId.KIMI_K3),
  logger: createEndpointLogger(false, defaultLocale),
  t,
};

afterEach(() => {
  mock.restore();
});

it("reports wallet insufficiency without changing the user-facing refusal", async () => {
  spyOn(creditValidator, "validateUserCredits").mockResolvedValue(
    success({ hasCredits: false, cost: 1, balance: 0, spendable: 0, canUseModel: false }),
  );
  spyOn(spending, "protectedBalance").mockResolvedValue(success(0));
  const onCreditRefusal = mock<(evidence: SetupCreditRefusal) => void>();
  const result = await CreditValidatorHandler.validateCredits({
    ...params,
    onCreditRefusal,
  });

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  expect(onCreditRefusal).toHaveBeenCalledWith({
    gate: "wallet-balance",
    requiredCredits: expect.any(Number),
    spendableCredits: 0,
  });
});

it("retains the cause of an account credit validation failure", async () => {
  const cause = fail({
    message: t("route.errors.creditValidationFailed"),
    errorType: ErrorResponseTypes.DATABASE_ERROR,
  });
  spyOn(creditValidator, "validateUserCredits").mockResolvedValue(cause);

  const result = await CreditValidatorHandler.validateCredits(params);

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
    cause,
  });
});

it("preserves a failed allowance read as a server error", async () => {
  spyOn(creditValidator, "validateUserCredits").mockResolvedValue(
    success({ hasCredits: true, cost: 1, balance: 20, spendable: 20, canUseModel: true }),
  );
  spyOn(spending, "protectedBalance").mockResolvedValue(success(20));
  const failure = fail({
    message: t("route.errors.creditValidationFailed"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
  spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(failure);
  const onCreditRefusal = mock<(evidence: SetupCreditRefusal) => void>();

  const result = await CreditValidatorHandler.validateCredits({
    ...params,
    onCreditRefusal,
  });

  expect(result).toEqual(failure);
  expect(onCreditRefusal).not.toHaveBeenCalled();
});

it("keeps the allowance scope in both the response and the setup evidence", async () => {
  spyOn(creditValidator, "validateUserCredits").mockResolvedValue(
    success({ hasCredits: true, cost: 1, balance: 20, spendable: 20, canUseModel: true }),
  );
  spyOn(spending, "protectedBalance").mockResolvedValue(success(20));
  const refusal = fail({
    message: t("route.errors.creditValidationFailed"),
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    allowance: {
      scope: "pool",
      remaining: 0.1,
      requestedCredits: 1,
      resetsAt: "2026-12-03T00:00:00.000Z",
    },
  });
  spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(refusal);
  const info = spyOn(params.logger, "info");
  const onCreditRefusal = mock<(evidence: SetupCreditRefusal) => void>();
  const result = await CreditValidatorHandler.validateCredits({
    ...params,
    onCreditRefusal,
  });

  expect(result).toEqual(refusal);
  expect(info).toHaveBeenCalledWith(
    "[AiStream] Daily free-tier gate refused generation",
    expect.objectContaining({
      outcome: "handled-allowance-refusal",
      allowanceRemainingCredits: 0.1,
    }),
  );
  expect(onCreditRefusal).toHaveBeenCalledWith({
    gate: "daily-allowance",
    requiredCredits: expect.any(Number),
    spendableCredits: 0.1,
    allowanceScope: "pool",
  });
});

it("identifies a protected balance refusal before evaluating the daily allowance", async () => {
  spyOn(creditValidator, "validateUserCredits").mockResolvedValue(
    success({ hasCredits: true, cost: 1, balance: 20, spendable: 20, canUseModel: true }),
  );
  const refusal = fail({
    message: t("route.errors.creditValidationFailed"),
    errorType: ErrorResponseTypes.SHARED_ALLOWANCE_REACHED,
  });
  spyOn(spending, "protectedBalance").mockResolvedValue(refusal);
  const allowance = spyOn(CreditRepository, "gateFreeTierCap");
  const onCreditRefusal = mock<(evidence: SetupCreditRefusal) => void>();
  const result = await CreditValidatorHandler.validateCredits({
    ...params,
    onCreditRefusal,
  });

  expect(result).toEqual(refusal);
  expect(allowance).not.toHaveBeenCalled();
  expect(onCreditRefusal).toHaveBeenCalledWith({
    gate: "protected-balance",
    requiredCredits: expect.any(Number),
  });
});
