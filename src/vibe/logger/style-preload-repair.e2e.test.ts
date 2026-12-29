/** A stylesheet preload lost on a dead connection must not cost the page its styles. */
import { createServer, type Server } from "node:http";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "bun:test";
import { type Browser, chromium, firefox } from "playwright";

const PAGE_ENTRY = join(import.meta.dir, "style-preload-repair.page.ts");
const CSS = "/_next/static/css/822326ffa80bac0c.css";

let browser: Browser | null = null;
let server: Server | null = null;

afterEach(async () => {
  await browser?.close();
  browser = null;
  server?.close();
  server = null;
});

describe("a stylesheet preload that got no answer (prod O9yZK54FYHQoU99a)", () => {
  it.each([
    ["chromium", 0, chromium],
    ["firefox", 0, firefox],
    ["chromium", 1000, chromium],
    ["firefox", 1000, firefox],
  ] as const)(
    "is loaded again before the page needs it in %s, connection back after %d ms",
    async (_name, deadForMs, type) => {
      const build = await Bun.build({
        entrypoints: [PAGE_ENTRY],
        target: "browser",
        define: { "process.env.NODE_ENV": '"production"' },
      });
      const bundle = (await build.outputs[0]?.text()) ?? "";
      let connectionDead = true;
      let served = 0;
      server = createServer((request, response) => {
        if (request.url === CSS) {
          if (connectionDead) {
            request.socket.destroy();
            return;
          }
          served += 1;
          response.setHeader("content-type", "text/css");
          response.setHeader("cache-control", "public, max-age=31536000");
          response.end("body { color: rgb(1, 2, 3) }");
          return;
        }
        const script = request.url === "/page.js";
        response.setHeader(
          "content-type",
          script ? "text/javascript" : "text/html",
        );
        response.end(
          script
            ? bundle
            : '<!doctype html><body>x<script>var process = { env: {} }</script><script type="module" src="/page.js"></script>',
        );
      });
      const { promise, resolve } = Promise.withResolvers<void>();
      server.listen(0, "127.0.0.1", resolve);
      await promise;
      const address = server.address();
      const port = typeof address === "object" ? address?.port : null;
      browser = await type.launch();
      const page = await browser.newPage();
      await page.goto(`http://127.0.0.1:${port}/`);

      // The connection works again once the preload has failed on it.
      const addLink = (rel: string): Promise<string> =>
        page.evaluate(
          ([linkRel, href]) =>
            new Promise<string>((settle) => {
              const link = document.createElement("link");
              link.rel = linkRel;
              if (linkRel === "preload") {
                link.as = "style";
              }
              link.href = href;
              link.addEventListener("load", () => settle("load"));
              link.addEventListener("error", () => settle("error"));
              document.head.append(link);
            }),
          [rel, CSS] as const,
        );
      page.once("requestfailed", () => {
        if (deadForMs === 0) {
          connectionDead = false;
          return;
        }
        setTimeout(() => {
          connectionDead = false;
        }, deadForMs);
      });
      expect(await addLink("preload")).toBe("error");
      await page.waitForFunction(
        () => document.body.dataset["rows"] !== undefined,
      );
      const color = (): Promise<string> =>
        page.evaluate(() => getComputedStyle(document.body).color);
      expect(served).toBe(1);
      expect(await color()).toBe("rgb(0, 0, 0)");

      expect(await addLink("stylesheet")).toBe("load");
      expect(await color()).toBe("rgb(1, 2, 3)");
      const rows = await page.evaluate(() => document.body.dataset["rows"]);
      expect(rows).toBe('["info: Resource failed to load: <link>"]');
    },
    60_000,
  );
});
