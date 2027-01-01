/** One logout per person and page, also while the page is already leaving. */

import { describe, expect, it } from "bun:test";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";

import { scopedTranslation } from "./i18n";
import { sendOneLogout } from "./one-logout";

const { t } = scopedTranslation.scopedT("en-GLOBAL");
const done = success({ success: true, message: t("success.message") });
const refused = (
  errorType: (typeof ErrorResponseTypes)[keyof typeof ErrorResponseTypes],
): ReturnType<typeof fail> =>
  fail({ message: t("errors.unauthorized.title"), errorType });

async function countSends(
  answer: typeof done | ReturnType<typeof refused>,
  leaving: boolean,
): Promise<number> {
  const identity = crypto.randomUUID();
  let sends = 0;
  const press = (): void =>
    sendOneLogout(
      identity,
      () => {
        sends += 1;
        return Promise.resolve(answer);
      },
      () => leaving,
    );
  press();
  press();
  await Bun.sleep(0);
  press();
  await Bun.sleep(0);
  return sends;
}

describe("sendOneLogout", () => {
  it("ignores a tap while the signed-out page is leaving", async () => {
    expect(await countSends(done, true)).toBe(1);
    expect(
      await countSends(refused(ErrorResponseTypes.FORBIDDEN), true),
    ).toBe(1);
  });

  it("sends again when the page stayed or the logout failed", async () => {
    expect(await countSends(done, false)).toBe(2);
    expect(
      await countSends(refused(ErrorResponseTypes.HTTP_ERROR), true),
    ).toBe(2);
  });
});
