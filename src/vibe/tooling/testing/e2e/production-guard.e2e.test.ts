import { afterAll, beforeAll, expect, test } from "bun:test";
import { chromium } from "playwright";

import { newTestBrowserPage } from "../playwright-test-guard.mjs";
import {
  chromiumProductionBlockArgs,
  protectTestBrowserContext,
} from "../production-guard.mjs";

const originalHosts = process.env["PRODUCTION_GUARD_HOSTS"];
beforeAll(() => {
  process.env["PRODUCTION_GUARD_HOSTS"] = "production.example";
});
afterAll(() => {
  if (originalHosts === undefined) delete process.env["PRODUCTION_GUARD_HOSTS"];
  else process.env["PRODUCTION_GUARD_HOSTS"] = originalHosts;
});

test.each(["Chrome DevTools Protocol", "host resolver"])(
  "Chromium blocks a form's 307 redirect via the %s",
  async (protection) => {
    const methods: string[] = [];
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(request, listener) {
        const path = new URL(request.url).pathname;
        if (path === "/form") {
          return new Response(
            '<form method="post" action="/submit"><button>Sign up</button></form>',
            { headers: { "content-type": "text/html" } },
          );
        }
        if (path === "/submit") {
          methods.push(request.method);
          return Response.redirect(`http://production.example:${listener.port}/escaped`, 307);
        }
        if (path === "/escaped") {
          methods.push("escaped");
        }
        return new Response(null, { status: 404 });
      },
    });
    let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
    try {
      browser = await chromium.launch({
        // If the guard regresses, the production hostname resolves to the local
        // fixture server and the unexpected request fails the assertion.
        args: protection === "host resolver"
          ? chromiumProductionBlockArgs().map((arg) =>
              arg.startsWith("--host-resolver-rules=") ? `${arg},MAP * 127.0.0.1` : arg,
            )
          : ["--no-proxy-server", "--host-resolver-rules=MAP * 127.0.0.1"],
      });
      const context = await browser.newContext({ serviceWorkers: "block" });
      await protectTestBrowserContext(context);
      const page = protection === "host resolver"
        ? await context.newPage()
        : await newTestBrowserPage(context);
      await page.goto(new URL("/form", server.url).href);
      await page.getByRole("button", { name: "Sign up" }).click();
      await page.waitForLoadState("domcontentloaded");
      expect(methods).toEqual(["POST"]);
    } finally {
      try {
        await browser?.close();
      } finally {
        await server.stop(true);
      }
    }
  },
  15_000,
);
