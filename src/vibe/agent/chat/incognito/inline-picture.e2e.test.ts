/**
 * E2E: a picture kept in an incognito message is shown by a browser that reads
 * every blob: URL as 0 bytes (prod NSEEtzPWyGyoZxsf).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { suppressOnboarding } from "../testing/e2e-seed";
import { seedIncognitoChat } from "../testing/incognito-seed";

describe("E2E: picture inside an incognito message", () => {
  const e2e = useE2E("agent/chat/incognito-inline-picture");

  e2e.it(
    "is shown without the browser's blob storage",
    async ({ page, context, baseUrl, gotoReady, cleanup }) => {
      const chat = await seedIncognitoChat(
        { context, baseUrl },
        {
          title: "With a picture",
          leadId: crypto.randomUUID(),
          inlinePicture: "holiday.png",
        },
      );
      cleanup(chat.removeFile);
      await suppressOnboarding(context);
      await page.addInitScript(() => {
        const create = URL.createObjectURL.bind(URL);
        URL.createObjectURL = (): string => create(new Blob([]));
      });

      const picture = page.getByRole("img", { name: "holiday.png" }).first();
      await gotoReady(chat.path, () => picture.waitFor());
      const width = await picture.evaluate(async (element) => {
        if (!(element instanceof HTMLImageElement)) {
          return 0;
        }
        await element.decode().catch(() => undefined);
        return element.naturalWidth;
      });
      expect(width).toBeGreaterThan(0);
    },
  );
});
