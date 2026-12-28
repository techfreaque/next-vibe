import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "./i18n";
import { getImageGenRoutes, ImageGenModelId } from "./models";
import { imageReferenceRefusal } from "./reference-refusal";

it("quotes one price for an image model offered by multiple providers", () => {
  const routes = getImageGenRoutes(ImageGenModelId.FLUX_2_PRO);
  expect(
    routes.filter((route) => route.inputs.includes("image")).length,
  ).toBeGreaterThan(1);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const model = ImageGenModelId.CHROMA;
  const refusal = imageReferenceRefusal(model, routes, defaultLocale, t);
  expect(refusal).toBe(
    imageReferenceRefusal(model, routes.slice(0, 1), defaultLocale, t),
  );
  expect(refusal).toContain(ImageGenModelId.FLUX_2_PRO);
  expect(refusal).toMatch(/[\d.,]+ credits at default settings/);
});
