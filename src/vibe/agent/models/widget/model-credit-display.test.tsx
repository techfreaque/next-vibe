import { expect, test } from "bun:test";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { CREDIT_DECIMAL_PLACES } from "@/credits/precision";

import {
  ChatModelId,
  chatModelOptionsPool,
  routeLacksImageInput,
} from "../../ai-stream/models";
import { getEnvAvailability } from "../../availability/env-availability";
import { AgentAvailabilityProvider } from "../../availability/env-availability-store";
import { imageGenModelOptions } from "../../media/image-generation/models";
import { SttModelId, sttModelOptions } from "../../media/speech-to-text/models";
import { ApiProvider, getModelPrice, ownerSubscriptionName } from "../models";
import { formatAnswerPriceLabel } from "../pricing/price-label";
import {
  ChatPriceComparisonNote,
  ChatPriceContext,
  ChatPriceRoute,
  ModelCreditDisplay,
} from "./model-credit-display";

test("credit badges use the decimal separator of the site locale", () => {
  const imageModel = imageGenModelOptions.find(
    (option) => option.creditCostPerImage !== undefined,
  );
  if (!imageModel) {
    expect.unreachable("An image model is needed for the price fixture");
  }
  const model = { ...imageModel, creditCostPerImage: 1 };
  const price = getModelPrice(model);
  expect(Number.isInteger(price)).toBe(false);
  for (const locale of [
    "sk-SK",
    "sk-GLOBAL",
    "en-US",
    "en-IN",
    "hi-IN",
  ] as const) {
    const html = renderToStaticMarkup(
      <ModelCreditDisplay
        modelId={model.id}
        modelOption={model}
        locale={locale}
        interactive={false}
        showMoney={false}
      />,
    );
    expect(html).toContain(
      price.toLocaleString(stableIntlLocale(locale), {
        maximumFractionDigits: CREDIT_DECIMAL_PLACES,
      }),
    );
  }
});

test("token-priced chat badges identify the message price as an estimate", () => {
  const model = chatModelOptionsPool.find(
    (option) => typeof option.creditCost === "function",
  );
  if (!model) {
    expect.unreachable(
      "A token-priced chat model is needed for the price fixture",
    );
  }
  const html = renderToStaticMarkup(
    <ModelCreditDisplay
      modelId={model.id}
      modelOption={model}
      locale="en-US"
      interactive={false}
      showMoney={false}
    />,
  );
  expect(html).toMatch(/~[\d.,]+ credits · short reply/);
  const contextual = renderToStaticMarkup(
    <ChatPriceContext.Provider
      value={{
        promptTokens: 50_000,
        turns: [
          {
            credits: 3,
            uncachedInputTokens: 20_000,
            cachedInputTokens: 20_000,
            outputTokens: 700,
            promptTokens: 40_000,
            route: model,
          },
        ],
      }}
    >
      <ModelCreditDisplay
        modelId={model.id}
        modelOption={model}
        locale="en-US"
        interactive={false}
        showMoney={false}
      />
    </ChatPriceContext.Provider>,
  );
  expect(contextual).toMatch(/~[\d.,]+ credits · this chat/);
  // The last charge, grown with the prompt.
  expect(contextual).toContain("~3.8 credits");
});

test("chat picker shows whole credits per answer under the shared basis", () => {
  const model = chatModelOptionsPool.find(
    (option) => typeof option.creditCost === "function",
  );
  if (!model) {
    expect.unreachable("A token-priced chat model is needed for the price fixture");
  }
  const html = renderToStaticMarkup(
    <>
      <ChatPriceComparisonNote locale="en-US" />
      <ModelCreditDisplay
        modelId={model.id}
        modelOption={model}
        locale="en-US"
        perAnswer
        variant="text"
        interactive={false}
      />
    </>,
  );
  expect(html.match(/short reply/g)).toHaveLength(1);
  expect(html).toMatch(/>(?:~\d+ credits? per answer|under 1 credit)<\/span>$/);
});

test("the estimate beside a model name is whole credits with the right plural", () => {
  expect(formatAnswerPriceLabel(0, "en-US")).toBe("Free");
  expect(formatAnswerPriceLabel(0.18, "en-US")).toBe("under 1 credit");
  expect(formatAnswerPriceLabel(0.99, "de-DE")).toBe("unter 1 Credit");
  expect(formatAnswerPriceLabel(1.2, "en-US")).toBe("~1 credit per answer");
  expect(formatAnswerPriceLabel(5.05, "en-US")).toBe("~5 credits per answer");
  expect(formatAnswerPriceLabel(9.5, "de-DE")).toBe("ca. 10 Credits pro Antwort");
  expect(formatAnswerPriceLabel(3, "pl-PL")).toBe("ok. 3 kredyty za odpowiedź");
  expect(formatAnswerPriceLabel(5, "pl-PL")).toBe("ok. 5 kredytów za odpowiedź");
  expect(formatAnswerPriceLabel(12, "hi-IN")).toBe("लगभग 12 क्रेडिट प्रति जवाब");
});

test("Whisper Large V3 shows its listed rate as an estimate on both the direct and relay route", () => {
  for (const apiProvider of [ApiProvider.NANO_GPT, ApiProvider.UNBOTTLED]) {
    const model = sttModelOptions.find(
      (option) =>
        option.id === SttModelId.WHISPER_LARGE_V3 &&
        option.apiProvider === apiProvider,
    );
    if (!model) {
      expect.unreachable("Whisper Large V3 must have both pricing routes");
    }
    const html = renderToStaticMarkup(
      <ModelCreditDisplay
        modelId={model.id}
        modelOption={model}
        locale="en-US"
        interactive={false}
      />,
    );
    // Billed at the provider's reported charge, so the listed rate is "~"
    expect(html).toMatch(/~[\d.]+ credits\/min/);
    expect(html).not.toContain("Price varies");
    expect(html).not.toContain("credits/msg");
  }
  const fixed = renderToStaticMarkup(
    <ModelCreditDisplay
      modelId={SttModelId.OPENAI_WHISPER}
      locale="en-US"
      interactive={false}
    />,
  );
  expect(fixed).toContain("credits/min");
  expect(fixed).not.toContain("Price varies");
});

test("the owner sees their subscription instead of a credit price on subscription routes", () => {
  const routes = chatModelOptionsPool.filter(
    (option) =>
      option.apiProvider === ApiProvider.NATIVE_AGENT ||
      option.apiProvider === ApiProvider.CLAUDE_CODE,
  );
  expect(routes.length).toBeGreaterThan(0);
  for (const model of routes) {
    expect(ownerSubscriptionName(model)).not.toBeNull();
    const owner = renderToStaticMarkup(
      <ModelCreditDisplay
        modelId={model.id}
        modelOption={model}
        locale="en-US"
        interactive={false}
        viewerIsOwner
      />,
    );
    expect(owner).toContain("Your subscription");
    expect(owner).not.toContain("credits");
    expect(owner).not.toContain("≈");
    const other = renderToStaticMarkup(
      <ModelCreditDisplay
        modelId={model.id}
        modelOption={model}
        locale="en-US"
        interactive={false}
      />,
    );
    expect(other).not.toContain("Your subscription");
  }
  const paid = chatModelOptionsPool.find(
    (option) => option.apiProvider === ApiProvider.OPENROUTER,
  );
  if (!paid) {
    expect.unreachable("An OpenRouter chat route is needed for the fixture");
  }
  expect(ownerSubscriptionName(paid)).toBeNull();
  const paidHtml = renderToStaticMarkup(
    <ModelCreditDisplay
      modelId={paid.id}
      modelOption={paid}
      locale="en-US"
      interactive={false}
      viewerIsOwner
    />,
  );
  expect(paidHtml).toContain("credits · short reply");
});

test("the open chat's route sets the price, also for a listed cheaper route", () => {
  const routes = chatModelOptionsPool.filter(
    ({ id }) => id === ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
  );
  const textOnly = routes.find((route) => routeLacksImageInput(route));
  const picture = routes.findLast((route) => !routeLacksImageInput(route));
  if (!textOnly || !picture) {
    expect.unreachable("A model with both kinds of route is needed");
  }
  const price = (html: string): string | undefined =>
    html.match(/~[\d.,]+/)?.[0];
  const badge = (option: typeof textOnly): JSX.Element => (
    <ModelCreditDisplay
      modelId={option.id}
      modelOption={option}
      locale="en-US"
      interactive={false}
      showMoney={false}
    />
  );
  const inChat = renderToStaticMarkup(
    <ChatPriceRoute.Provider value={() => picture}>
      {badge(textOnly)}
    </ChatPriceRoute.Provider>,
  );
  expect(price(inChat)).toBe(price(renderToStaticMarkup(badge(picture))));
  expect(price(inChat)).not.toBe(price(renderToStaticMarkup(badge(textOnly))));
});

test("a listed price is one this instance can charge", async () => {
  const id = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;
  const listed = async (computeCheap: boolean): Promise<string | undefined> =>
    renderToStaticMarkup(
      <AgentAvailabilityProvider
        availability={{
          ...(await getEnvAvailability()),
          nanoGPT: true,
          computeCheap,
        }}
      >
        <ModelCreditDisplay
          modelId={id}
          locale="en-US"
          interactive={false}
          showMoney={false}
        />
      </AgentAvailabilityProvider>,
    ).match(/~[\d.,]+/)?.[0];
  const [cheaper, served] = [await listed(true), await listed(false)];
  expect(cheaper).toBeDefined();
  expect(served).toBeDefined();
  expect(served).not.toBe(cheaper);
});
