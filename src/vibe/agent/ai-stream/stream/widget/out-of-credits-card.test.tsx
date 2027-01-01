/**
 * One card per refusal reason: the daily free limit never stacks on the
 * wallet's "not enough credits" card, and a lighter model is offered only
 * when one fits what is left today.
 */

import { afterAll, describe, expect, it, mock, setSystemTime } from "bun:test";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import * as availabilityStoreModule from "next-vibe/agent/availability/env-availability-store";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType, JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as navigationModule from "next-vibe/ui/hooks/use-navigation";
import * as widgetContextModule from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import * as creditHooksModule from "@/credits/hooks";
import * as funnelHooksModule from "@/credits/public-cap/funnel/hooks";
import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";
import * as subscriptionHooksModule from "@/subscription/hooks";

import type { BudgetCut } from "../../../chat/threads/[threadId]/messages/widget/balance-cut";
import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "../../../models/constants";
import {
  ApiProvider,
  calculateCreditCost,
  type ModelOptionCreditBased,
} from "../../../models/models";
import { getChatModelById } from "../../models";
import { ChatModelId } from "../../models-definitions";
import { nextStepCredits, usualOutputTokens } from "../../repository/billing/step-price";

const ALL: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: true,
  voice: true,
  braveSearch: true,
  kagiSearch: true,
  mojeekSearch: true,
  yepSearch: true,
  anySearch: true,
  uncensoredAI: true,
  freedomGPT: true,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  scrappey: true,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  edenAiStt: true,
  deepgram: true,
  openAiTts: true,
  edenAiTts: true,
  elevenlabs: true,
  unbottledSystem: false,
  unbottledForce: false,
};

const logger = createEndpointLogger(false, defaultLocale);
const member: JwtPrivatePayloadType = {
  id: "fixture-user",
  leadId: "fixture-lead",
  roles: [],
  isPublic: false,
};

const guest: JwtPayloadType = {
  leadId: "fixture-lead",
  roles: [UserPermissionRole.PUBLIC],
  isPublic: true,
};

const widgetContext = { ...widgetContextModule };
const availabilityStore = { ...availabilityStoreModule };
const navigation = { ...navigationModule };
const creditHooks = { ...creditHooksModule };
const subscriptionHooks = { ...subscriptionHooksModule };
const funnelHooks = { ...funnelHooksModule };
/** What the slot-full card's funnel read reports (email allowed or not). */
let notifyAvailable = true;

void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
  ...widgetContext,
  useWidgetUser: (): JwtPrivatePayloadType => member,
  useWidgetLogger: (): typeof logger => logger,
}));
void mock.module("next-vibe/agent/availability/env-availability-store", () => ({
  ...availabilityStore,
  useProviderAvailability: (): AgentEnvAvailability => ALL,
}));
void mock.module("next-vibe/ui/hooks/use-navigation", () => ({
  ...navigation,
  usePathname: (): string => "/en-GLOBAL/threads/private",
}));
void mock.module("@/credits/hooks", () => ({
  ...creditHooks,
  useFreeCreditsStatus: (): undefined => undefined,
  useCreditsTotal: (): number => 37.02,
}));
void mock.module("@/credits/public-cap/funnel/hooks", () => ({
  ...funnelHooks,
  useFreeTierFunnel: (): ReturnType<
    typeof funnelHooksModule.useFreeTierFunnel
  > => ({
    data: {
      stage: "slotFull",
      nextSlotAt: new Date(Date.now() + 20 * 60_000),
      tier: "account",
      prompt: null,
      promptReason: null,
      freeAllowance: 40,
      freeLeft: 12,
      dailyLimit: 20,
      nextDailyLimit: 40,
      notifyAvailable,
    },
    record: (): Promise<null> => Promise.resolve(null),
    canRecordImpression: true,
    isRecording: false,
  }),
}));
void mock.module("@/subscription/hooks", () => ({
  ...subscriptionHooks,
  useSubscription: (): { read: { data: undefined } } => ({
    read: { data: undefined },
  }),
}));
// Mid-month: a pause that ends in the next month names renewed credits instead.
setSystemTime(new Date("2026-12-15T12:00:00.000Z"));
afterAll(() => {
  setSystemTime();
});
const resetsAt = new Date(Date.now() + 5 * 3_600_000).toISOString();

async function render(
  allowance: AllowanceRefusal | undefined,
  isGuest = false,
  lighterModel?: { name: string; onPick: () => void } | null,
  onRetry?: () => void,
  cut?: { kind: BudgetCut; detail: string },
): Promise<string> {
  const { OutOfCreditsCard } = await import("./out-of-credits-card");
  return renderToStaticMarkup(
    <OutOfCreditsCard
      locale={defaultLocale}
      isGuest={isGuest}
      variant="composer"
      allowance={allowance}
      cut={cut}
      balance={37.02}
      currentModelId="kimi-k3"
      lighterModel={lighterModel}
      onDismiss={(): void => undefined}
      onRetry={onRetry}
      autoSend={{ chosen: false, onChange: (): void => undefined }}
    />,
  );
}

describe("OutOfCreditsCard per refusal reason", () => {
  const inMinutes = (minutes: number): string =>
    new Date(Date.now() + minutes * 60_000 - 1000).toISOString();

  it.each([
    [
      "five-minute release",
      { scope: "slot", paced: true, remaining: 0, resetsAt: inMinutes(4) },
      "Too much traffic right now",
      "Others are waiting too.",
      "It opens again",
      "in 4 minutes",
    ],
    [
      "hour or staggered reopening",
      { scope: "slot", remaining: 0, resetsAt: inMinutes(35) },
      "Too much traffic right now",
      "Everyone who has chatted here waits too.",
      "Back",
      "in 35 minutes",
    ],
    [
      "daily pool",
      { scope: "pool", remaining: 0, poolExhausted: true, resetsAt },
      "Too much traffic today",
      "The same goes for everyone.",
      "It opens again",
      "at",
    ],
  ] as const)(
    "%s: traffic, who else waits, then the time, no word on the own credits, and buying stays quiet",
    async (_name, allowance, title, others, when, time) => {
      const markup = await render({ ...allowance });
      const order = [
        title,
        "than we can serve",
        others,
        when,
      ].map((text) => markup.indexOf(text));
      expect(order.every((at) => at >= 0)).toBe(true);
      expect(order).toEqual(order.toSorted((x, y) => x - y));
      expect(markup).toContain(time);
      expect(markup).not.toMatch(/quota|limit|used up|UTC|2026|2027/);
      expect(markup).not.toContain("37");
      expect(markup).not.toContain("/user/signup");
      expect(markup).toContain('aria-label="Dismiss"');
    },
  );

  it.each([
    { scope: "slot", paced: true, remaining: 0, resetsAt },
    { scope: "slot", remaining: 0, resetsAt },
    { scope: "pool", remaining: 0, poolExhausted: true, resetsAt },
    { scope: "caller", remaining: 0, resetsAt },
    {
      scope: "highDemand",
      freeTier: "guest",
      dailyLimit: 10,
      nextDailyLimit: 20,
      remaining: 0,
      resetsAt,
    },
  ] as const)(
    "offers a guest one way to an account and back to this chat: $scope",
    async (allowance) => {
      const markup = await render({ ...allowance }, true, null);
      expect(markup.match(/\/user\/signup\?callbackUrl=/g)).toHaveLength(1);
      expect(markup).toContain(
        encodeURIComponent("/en-GLOBAL/threads/private"),
      );
      expect(markup).toContain(
        `${FREE_CREDIT_SIGNED_IN_TOTAL} credits a month, and this chat stays`,
      );
      expect(markup).toContain("Skip the wait: Starter");
    },
  );

  it("offers no account once free chat is open or while an answer runs", async () => {
    for (const allowance of [
      { scope: "slot", remaining: 0, resetsAt: inMinutes(-1) },
      { scope: "inFlight", remaining: 0, resetsAt },
    ] as const) {
      expect(await render(allowance, true)).not.toContain("/user/signup");
    }
  });

  it("holds the message for a short wait and offers to send it when free chat opens", async () => {
    const short = { scope: "slot", paced: true, remaining: 0 } as const;
    const hold = (): void => undefined;
    expect(
      await render({ ...short, resetsAt: inMinutes(4) }, false, null, hold),
    ).toContain("Send my message then");
    expect(
      await render({ ...short, resetsAt }, false, null, hold),
    ).not.toContain("Send my message then");
    const open = await render(
      { ...short, resetsAt: inMinutes(-1) },
      false,
      null,
      hold,
    );
    expect(open).toContain("Free chat is open again");
    expect(open).toContain("Send my message");
    expect(open).not.toContain("/subscription/buy");
  });

  it("tells the person's own daily share apart from the pause", async () => {
    const markup = await render({
      scope: "highDemand",
      freeTier: "account",
      dailyLimit: 20,
      nextDailyLimit: 40,
      remaining: 0,
      resetsAt,
    });
    expect(markup).toContain("Your free share for today is used");
    expect(markup).toContain("Free use comes as a share per day");
    expect(markup).toContain("You keep your 37 free credits");
    expect(markup).toContain("at the latest");
    expect(markup).not.toContain("paused for everyone");
  });

  it("names the taper and the model that still answers", async () => {
    const allowance: AllowanceRefusal = {
      scope: "pool",
      taper: true,
      remaining: 2,
      requestedCredits: 6.5,
      resetsAt,
    };
    const markup = await render(allowance, false, {
      name: "Chroma",
      onPick: (): void => undefined,
    });
    expect(markup).toContain("bigger models is paused for everyone");
    expect(markup).toContain("Continue with Chroma");
  });

  it("offers the email for the hour, not for the five-minute release", async () => {
    const allowance: AllowanceRefusal = {
      scope: "slot",
      remaining: 0,
      resetsAt,
    };
    notifyAvailable = true;
    expect(await render(allowance)).toContain("Email me when");
    expect(await render({ ...allowance, paced: true })).not.toContain(
      "Email me when",
    );
    notifyAvailable = false;
    expect(await render(allowance)).not.toContain("Email me when");
  });

  it("explains an answer that still holds the credits", async () => {
    const markup = await render({ scope: "inFlight", remaining: 0, resetsAt });
    expect(markup).toContain("Your last message is still being answered");
    expect(markup).not.toContain("/subscription/buy");
  });

  it("keeps an empty wallet apart from the traffic pause", async () => {
    const markup = await render(undefined);
    expect(markup).toContain("Not enough credits for this message");
    expect(markup).toContain("37.02 credits left");
    expect(markup).not.toMatch(/everyone|traffic/);
  });

  it("says what a cut reply came to, and offers a cheaper model only when it has no answer", async () => {
    const card = (kind: BudgetCut): Promise<string> =>
      render(undefined, false, { name: "Light Model", onPick: (): void => undefined }, undefined, {
        kind,
        detail: "What the server said.",
      });
    const stopped = await card("errors.balanceStoppedBeforeAnswer");
    expect(stopped).toContain("Stopped before the answer");
    expect(stopped).toContain("What the server said.");
    expect(stopped).toContain("Light Model");
    expect(stopped).not.toContain("Not enough credits for this message");
    const withoutTools = await card("errors.balanceAnsweredWithoutTools");
    expect(withoutTools).toContain("Answered without tools");
    expect(withoutTools).not.toContain("Light Model");
  });

  it("never sends a person to a dearer, stricter or unstartable model (Atlas 2026-12-31: Opus 5.6 for Kimi K3)", async () => {
    const { findLighterModel } = await import("./daily-limit");
    const pick = findLighterModel({
      remaining: 15.56,
      currentModelId: ChatModelId.KIMI_K3,
      user: guest,
      availability: { ...ALL, claudeCode: false },
    });
    expect(pick).not.toBeNull();
    if (!pick) {
      return;
    }
    const kimi = getChatModelById(ChatModelId.KIMI_K3);
    expect(pick.cost).toBeLessThan(calculateCreditCost(kimi, DEFAULT_INPUT_TOKENS, DEFAULT_OUTPUT_TOKENS));
    expect(pick.model.content).toBe(kimi.content);
    expect(
      nextStepCredits(pick.model, null, DEFAULT_INPUT_TOKENS, usualOutputTokens(pick.model)),
    ).toBeLessThanOrEqual(15.56);
  });

  it("suggests the strongest model that fits, none when nothing does", async () => {
    const { findLighterModel } = await import("./daily-limit");
    const none = findLighterModel({
      remaining: -1,
      currentModelId: undefined,
      user: member,
      availability: ALL,
    });
    expect(none).toBeNull();
    const fit = findLighterModel({
      remaining: 5,
      currentModelId: undefined,
      user: member,
      availability: ALL,
    });
    expect(fit).not.toBeNull();
    expect(fit?.cost ?? Infinity).toBeLessThanOrEqual(5);
  });

  it("uses a free offer at zero, hides it after removal, and fits a paid route to the remaining credits", async () => {
    const { findLighterModel } = await import("./daily-limit");
    function withFixedCreditCost(
      id: ChatModelId,
      creditCost: number,
    ): ModelOptionCreditBased {
      return {
        ...getChatModelById(id),
        apiProvider: ApiProvider.NANO_GPT,
        creditCost,
        inputTokenCost: undefined,
        maxInputTokenCost: undefined,
        outputTokenCost: undefined,
      };
    }
    const paid = withFixedCreditCost(
      ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
      1,
    );
    const free = withFixedCreditCost(ChatModelId.GLM_5_3_UNCENSORED, 0);
    const options = {
      currentModelId: ChatModelId.KIMI_K3,
      user: member,
      availability: ALL,
    };
    expect(
      findLighterModel({ ...options, remaining: 0, models: [paid, free] }),
    ).toEqual({ model: free, cost: 0 });
    expect(
      findLighterModel({ ...options, remaining: 0, models: [paid] }),
    ).toBeNull();
    const nearLimit = findLighterModel({
      ...options,
      remaining: 5,
      models: [paid],
    });
    expect(nearLimit?.model).toBe(paid);
    expect(nearLimit?.cost ?? Infinity).toBeLessThanOrEqual(5);
  });
});
