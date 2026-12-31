import { expect, it } from "bun:test";

import { sendsDraftAfterConsent } from "./use-ai-stream";

it("agreeing to the 18+ notice sends the typed message, never a draft next to a recording", () => {
  const file = new File(["samples"], "voice.webm");
  expect(
    sendsDraftAfterConsent({ operation: "send", audioInput: { file: null } }),
  ).toBe(true);
  expect(sendsDraftAfterConsent({ operation: "send", audioInput: null })).toBe(
    true,
  );
  expect(sendsDraftAfterConsent({ operation: "send", audioInput: { file } })).toBe(
    false,
  );
  expect(
    sendsDraftAfterConsent({ operation: "retry", audioInput: { file: null } }),
  ).toBe(false);
});
