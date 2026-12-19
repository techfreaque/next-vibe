import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { scopedTranslation } from "./i18n";

describe("Public folder gate for guests", () => {
  const e2e = useE2E("agent/chat/public-folder-guest");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const publicRoot = DefaultFolderId.PUBLIC;

  e2e.it("a fresh guest reads the public root only after passing its gate", async (fixtures) => {
    const { page } = fixtures;
    const publicReads: string[] = [];
    const refusals: string[] = [];
    const publicRead = /\/chat\/(?:folders|folder-contents)\/public(?:[/?]|$)/;
    page.on("request", (request) => {
      if (publicRead.test(new URL(request.url()).pathname)) {
        publicReads.push(new URL(request.url()).pathname);
      }
    });
    page.on("response", (response) => {
      if (response.status() >= 400) {
        refusals.push(`${response.status()} ${new URL(response.url()).pathname}`);
      }
    });

    const dialog = page.getByRole("dialog", { name: t("publicRules.heading") });
    await fixtures.gotoReady(`/threads/${publicRoot}`, () => dialog.waitFor());
    expect(publicReads).toEqual([]);
    expect(refusals).toEqual([]);

    for (const check of await dialog.getByRole("checkbox").all()) {
      await check.check();
    }
    const contents = page.waitForResponse(
      (response) =>
        /\/chat\/folder-contents\/public(?:[/?]|$)/.test(new URL(response.url()).pathname),
    );
    await dialog.getByRole("button", { name: t("publicRules.enter") }).click();
    expect((await contents).status()).toBe(200);
    expect(refusals).toEqual([]);
  });
});
