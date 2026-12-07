import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { imageGenModelOptions } from "../../image-generation/models";
import { SttModelId, sttModelOptions } from "../../speech-to-text/models";
import { ApiProvider, getModelPrice } from "../models";
import { ModelCreditDisplay } from "./model-credit-display";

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
    expect(html).toContain(price.toLocaleString(locale));
  }
});

test("Whisper Large V3 shows variable pricing for both the direct and relay route", () => {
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
    expect(html).toContain("Price varies");
    expect(html).not.toContain("credits/msg");
    expect(html).not.toContain("≈");
  }
  const fixed = renderToStaticMarkup(
    <ModelCreditDisplay
      modelId={SttModelId.OPENAI_WHISPER}
      locale="en-US"
      interactive={false}
    />,
  );
  expect(fixed).toContain("credits/msg");
  expect(fixed).not.toContain("Price varies");
});
