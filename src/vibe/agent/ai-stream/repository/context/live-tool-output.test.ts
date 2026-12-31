import { afterEach, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { withCreditsLeft } from "./live-tool-output";

const guest: JwtPayloadType = {
  isPublic: true,
  leadId: "33333333-3333-4333-8333-333333333333",
  roles: [UserPermissionRole.PUBLIC],
};
const call = (
  user: JwtPayloadType = guest,
): Parameters<typeof withCreditsLeft>[2] => ({
  user,
  locale: defaultLocale,
  logger: createEndpointLogger(false, defaultLocale),
  toolExecutionContext: rootlessToolExecutionContext(),
});

beforeEach(() => {
  spyOn(CreditRepository, "getCreditBalanceForUser").mockResolvedValue(
    success({
      total: 20.76,
      free: 0,
      expiring: 0,
      permanent: 20.76,
      earned: 0,
      expiresAt: null,
      capacity: 100,
    }),
  );
});
afterEach(() => mock.restore());

it("adds the balance behind a paid result, also inside the envelope", async () => {
  const result = { result: { audioUrl: "a.mp3", creditCost: 3 } };
  expect(
    await withCreditsLeft({ type: "json", value: result }, result, call()),
  ).toEqual({ type: "json", value: { ...result, creditsLeft: 20.7 } });
});

it("names cost and balance beside a picture the model sees", async () => {
  const output = await withCreditsLeft(
    { type: "content", value: [{ type: "text", text: "imageUrl: a.png" }] },
    { imageUrl: "a.png", creditCost: 4 },
    call(),
  );
  expect(output).toEqual({
    type: "content",
    value: [
      { type: "text", text: "imageUrl: a.png" },
      { type: "text", text: '{"creditCost":4,"creditsLeft":20.7}' },
    ],
  });
});

it("leaves a list a list, as the result and as what is made of it", async () => {
  const list = ["a.png", "b.png"];
  const output = { type: "json" as const, value: list };
  expect(await withCreditsLeft(output, list, call())).toBe(output);
  expect(await withCreditsLeft(output, { creditCost: 4 }, call())).toBe(output);
});

it("adds nothing when the balance cannot be read", async () => {
  spyOn(CreditRepository, "getCreditBalanceForUser").mockResolvedValue(
    fail({
      message: creditsScopedTranslation
        .scopedT(defaultLocale)
        .t("errors.getBalanceFailed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    }),
  );
  const paid = { creditCost: 4 };
  const output = { type: "json" as const, value: paid };
  expect(await withCreditsLeft(output, paid, call())).toBe(output);
});

it("leaves free, metered and relayed results as they are", async () => {
  const paid = { creditCost: 4 };
  const free = { creditCost: 0 };
  const owner: JwtPayloadType = {
    isPublic: false,
    id: "44444444-4444-4444-8444-444444444444",
    leadId: "33333333-3333-4333-8333-333333333333",
    roles: [UserPermissionRole.ADMIN],
  };
  const relayed = call();
  relayed.toolExecutionContext.relayReceiver = true;
  for (const [result, context] of [
    [free, call()],
    [paid, call(owner)],
    [paid, relayed],
  ] as const) {
    const output = { type: "json" as const, value: result };
    expect(await withCreditsLeft(output, result, context)).toBe(output);
  }
  expect(CreditRepository.getCreditBalanceForUser).not.toHaveBeenCalled();
});
