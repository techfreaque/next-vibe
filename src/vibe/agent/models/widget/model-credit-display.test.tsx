import { expect, test } from "bun:test";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { CREDIT_DECIMAL_PLACES } from "@/credits/precision";

import {
  ChatModelId,
  chatModelOptionsPool,
  getListedChatRoute,
  routeLacksImageInput,
} from "../../ai-stream/models";
import { getEnvAvailability } from "../../availability/env-availability";
import { AgentAvailabilityProvider } from "../../availability/env-availability-store";
import { imageGenModelOptions } from "../../media/image-generation/models";
import { SttModelId, sttModelOptions } from "../../media/speech-to-text/models";
import { ApiProvider, getModelPrice, ownerSubscriptionName } from "../models";
import { setMeasuredAnswers } from "../pricing/answer-price";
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
      showMoney={false}
    />,
  );
  expect(html).toMatch(/~[\d.,]+ credits? per answer/);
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
        showMoney={false}
      />
    </ChatPriceContext.Provider>,
  );
  expect(contextual).toMatch(/~[\d.,]+ credits · this chat/);
  // The last charge, grown with the prompt.
  expect(contextual).toContain("~3.8 credits");
});

test("chat picker shows the price per answer under the shared basis", () => {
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
      />
    </>,
  );
  expect(html.match(/usually costs/g)).toHaveLength(1);
  expect(html).toMatch(/>~[\d.]+ credits? per answer<\/span>/);
});

test("the price beside a model name has two digits and the right plural", () => {
  expect(formatAnswerPriceLabel(0, "en-US")).toBe("Free");
  expect(formatAnswerPriceLabel(0.3142, "en-US")).toBe("~0.31 credits per answer");
  expect(formatAnswerPriceLabel(0.3142, "de-DE")).toBe("ca. 0,31 Credits pro Antwort");
  expect(formatAnswerPriceLabel(0.0059, "en-US")).toBe("~0.0059 credits per answer");
  expect(formatAnswerPriceLabel(1, "en-US")).toBe("~1 credit per answer");
  expect(formatAnswerPriceLabel(2.43, "en-US")).toBe("~2.4 credits per answer");
  expect(formatAnswerPriceLabel(9.97, "en-US")).toBe("~10 credits per answer");
  expect(formatAnswerPriceLabel(26.4, "de-DE")).toBe("ca. 26 Credits pro Antwort");
  expect(formatAnswerPriceLabel(3, "pl-PL")).toBe("ok. 3 kredyty za odpowiedź");
  expect(formatAnswerPriceLabel(5, "pl-PL")).toBe("ok. 5 kredytów za odpowiedź");
  expect(formatAnswerPriceLabel(2.4, "pl-PL")).toBe("ok. 2,4 kredytu za odpowiedź");
  expect(formatAnswerPriceLabel(2.4, "sk-SK")).toBe("asi 2,4 kreditu za odpoveď");
  expect(formatAnswerPriceLabel(5, "sk-SK")).toBe("asi 5 kreditov za odpoveď");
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
      viewerIsOwner
    />,
  );
  expect(paidHtml).toMatch(/~[\d.,]+ credits? per answer/);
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
          showMoney={false}
        />
      </AgentAvailabilityProvider>,
    ).match(/~[\d.,]+/)?.[0];
  // Two digits hide a small difference between two routes: count in thousands.
  setMeasuredAnswers({ models: {}, scale: { usual: 1000 } });
  const [cheaper, served] = [await listed(true), await listed(false)];
  setMeasuredAnswers(null);
  expect(cheaper).toBeDefined();
  expect(served).toBeDefined();
  expect(served).not.toBe(cheaper);
});

test("a provider hold never changes the listed route of a cached page", async () => {
  // The host is named here: a release test has no provider keys.
  const availability = {
    ...(await getEnvAvailability()),
    aimlApi: true,
    heldRoutes: [],
  };
  const listed = getListedChatRoute(ChatModelId.GEMINI_3_8_FLASH, availability);
  if (!listed?.providerModel) {
    expect.unreachable("A listed route is needed for the hold fixture");
  }
  // Rendered while the hold runs, read again by a browser after it ended.
  for (const until of [Date.now() + 60_000, Date.now() - 60_000]) {
    expect(
      getListedChatRoute(ChatModelId.GEMINI_3_8_FLASH, {
        ...availability,
        heldRoutes: [
          {
            apiProvider: listed.apiProvider,
            providerModel: listed.providerModel,
            until,
            code: "model-family-restricted",
          },
        ],
      }),
    ).toBe(listed);
  }
});
