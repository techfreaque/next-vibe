import { describe, expect, test } from "bun:test";

import {
  liveModels,
  modelFact,
  modelNameList,
  modelSentences,
  UNAVAILABLE_MODEL,
} from "./model-copy";

const glm = { name: "GLM 5.3", contextWindow: 1_000_000 };
const venice = { name: "Venice Uncensored", contextWindow: 32_000 };
function lookup(name: string): typeof glm | undefined {
  return name === glm.name ? glm : undefined;
}
const missing = lookup("retired model");
const X = UNAVAILABLE_MODEL;

describe("model copy helpers", () => {
  test("liveModels drops unavailable models and keeps order", () => {
    expect(liveModels([missing, venice, null, glm])).toEqual([venice, glm]);
  });

  test("modelNameList joins only live models in the locale's style", () => {
    expect(modelNameList([missing, glm, venice], "en-US")).toBe(
      "GLM 5.3 and Venice Uncensored",
    );
    expect(modelNameList([glm, missing, venice], "de-DE")).toBe(
      "GLM 5.3 und Venice Uncensored",
    );
    expect(modelNameList([glm, venice], "en-US", "or")).toBe(
      "GLM 5.3 or Venice Uncensored",
    );
    expect(modelNameList([missing, glm, venice, glm], "en-US", "open")).toBe(
      "GLM 5.3, Venice Uncensored",
    );
    expect(modelNameList([missing, null], "en-US")).toBe("");
  });

  test("modelFact marks the facts of an unavailable model", () => {
    expect(modelFact(glm, (m) => m.name)).toBe("GLM 5.3");
    expect(modelFact(missing, (m) => m.contextWindow)).toBe(X);
  });

  test("modelSentences cuts only the sentences naming a missing model", () => {
    expect(
      modelSentences(
        `GLM 5.3 holds 1M tokens, about 1,613 pages. ${X} holds ${X}, about ${X} pages. When a thread outgrows the window, the oldest scenes drop out.`,
      ),
    ).toBe(
      "GLM 5.3 holds 1M tokens, about 1,613 pages. When a thread outgrows the window, the oldest scenes drop out.",
    );
    // Abbreviations never end a sentence early.
    expect(
      modelSentences(
        `Mieści 1M tokenów, czyli ok. 1 613 stron. ${X} mieści ${X}, czyli ok. ${X} stron. Najważniejsze wpisz w opis postaci.`,
      ),
    ).toBe(
      "Mieści 1M tokenów, czyli ok. 1 613 stron. Najważniejsze wpisz w opis postaci.",
    );
    expect(
      modelSentences(
        `Bis zu 1 Mio. Tokens, etwa 1.613 Seiten. ${X} fasst etwa ${X} Seiten. Schreib das Wichtigste z. B. in die Beschreibung.`,
      ),
    ).toBe(
      "Bis zu 1 Mio. Tokens, etwa 1.613 Seiten. Schreib das Wichtigste z. B. in die Beschreibung.",
    );
    expect(
      modelSentences(
        `कॉन्टेक्स्ट विंडो मेमोरी है। ${X} ${X} रखता है, लगभग ${X} पेज। ज़रूरी बातें डालें।`,
      ),
    ).toBe("कॉन्टेक्स्ट विंडो मेमोरी है। ज़रूरी बातें डालें।");
    expect(modelSentences(`${X} leads here. ${X} is fine-tuned.`)).toBe("");
    // A no-break space after the period glues the follow-up sentence.
    expect(
      modelSentences(
        `Every model is included. ${X} is trained on banned books.\u00A0The result is a contrary model. Pick per message.`,
      ),
    ).toBe("Every model is included. Pick per message.");
    expect(modelSentences("No model named here.")).toBe("No model named here.");
  });
});
