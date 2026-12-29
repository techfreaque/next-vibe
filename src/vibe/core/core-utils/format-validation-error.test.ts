import { expect, it } from "bun:test";
import { z } from "zod";

import imageConcatEndpoints from "../../agent/media/image-concat/definition";
import { scopedTranslation } from "../i18n/shared";
import { formatValidationErrorDetails } from "./format-validation-error";

const { t } = scopedTranslation.scopedT("en-GLOBAL");
const schema = z.object({ ids: z.array(z.string()).max(2), name: z.string() });

function headerOf(input: Record<string, string | string[]>): string {
  const result = schema.safeParse(input, { reportInput: true });
  if (result.success) {
    return "";
  }
  return (
    formatValidationErrorDetails(t, result.error.issues, null).split("\n")[0] ??
    ""
  );
}

it("calls only absent values missing, not an invalid present value", () => {
  expect(headerOf({ ids: ["a"] })).toBe(
    t("validation.missingFields", { count: 1 }),
  );
  // 2026-12-20: a list over its limit was announced as "Missing required fields".
  expect(headerOf({ ids: ["a", "b", "c"], name: "x" })).toBe(
    t("validation.failedOne"),
  );
  expect(headerOf({ ids: ["a", "b", "c"] })).toBe(
    t("validation.failedMany", { count: 2 }),
  );
});

it("keeps a rejected value out of the copyable command and lets interactive users edit it", () => {
  const endpoint = imageConcatEndpoints.POST;
  const input = {
    imageUrls: ["https://example.test/a.png", "https://example.test/b.png"],
    background: "red",
  };
  const result = endpoint.formSchema.safeParse(input);
  expect(result.success).toBe(false);
  if (result.success) {
    return;
  }

  const details = formatValidationErrorDetails(
    t,
    result.error.issues,
    endpoint,
    input,
  );
  const example = details
    .split("\n")
    .find((line) => line.endsWith(" concat_image"));
  const interactive = details
    .split("\n")
    .find((line) => line.endsWith("--interactive"));
  expect(example).toContain(
    '"imageUrls":["https://example.test/a.png","https://example.test/b.png"]',
  );
  expect(example).not.toContain('"background":"red"');
  expect(interactive).toContain('"background":"red"');
});
