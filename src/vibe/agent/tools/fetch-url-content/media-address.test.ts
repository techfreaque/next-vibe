import "server-only";

import { expect, it } from "bun:test";

import { mediaAddressAnswer } from "./media-address";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT("en-US");

it("names the size and the limit of a video over the limit", async () => {
  const answer = await mediaAddressAnswer({
    url: "https://example.com/film.mp4",
    mimeType: "video/mp4, application/octet-stream",
    bytes: 737_276_799,
    startedAt: Date.now(),
    t,
    caller: undefined,
  });

  expect(answer?.success && answer.data.message).toBe(
    t("get.errors.mediaTooLarge", {
      mimeType: "video/mp4",
      size: 704,
      limit: 50,
    }),
  );
});
