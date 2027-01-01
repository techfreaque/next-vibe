/**
 * A change in one module must not reload a page of another. Runs a real Vite
 * server; a tab is the set of modules a page requested from it.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import {
  createServer,
  type HotPayload,
  parseSync,
  type Plugin,
  type ViteDevServer,
} from "vite";

import { ROOT_DIR } from "./constants";
import {
  modulePath,
  SCOPED_ERROR_EVENT,
  SCOPED_RELOAD_EVENT,
  tabReloadChain,
} from "./dev-reload-scope";
import {
  type ScopedHmr,
  scopedDevHmr,
  withDefinitionUpdate,
} from "./dev-scoped-hmr";
import { createTabModules, type TabModules } from "./dev-tab-updates";

const ACCEPT = "if (import.meta.hot) { import.meta.hot.accept(); }";
const FILES: Record<string, string> = {
  // Two tools behind one registry, as /tools loads them.
  "registry.ts": `export const load = { trips: () => import("./trips/widget.ts"), bills: () => import("./bills/widget.ts") }; ${ACCEPT}`,
  "trips/widget.ts": `import { odometer } from "./odometer"; import { title } from "./definition"; import { texts } from "./i18n/index.ts"; import { shared } from "../shared"; export default [odometer, title, texts, shared]; ${ACCEPT}`,
  "trips/odometer.ts": "export const odometer = 1;",
  "trips/definition.ts":
    'export const title = "trips"; export const GET = {}; export default { GET };',
  // A page that only links to the trips list, through the definition.
  "link.ts": 'import trips from "./trips/definition"; export const link = trips;',
  // A dictionary that the bills page loads through a definition it never shows.
  "trips/i18n/en/index.ts": 'export const texts = "trips";',
  "trips/i18n/index.ts": 'export { texts } from "./en/index.ts";',
  "trips/repository.ts": "export const rows = 1;",
  "bills/widget.ts": `import { shared } from "../shared"; import { total } from "./total"; export default [shared, total]; ${ACCEPT}`,
  "bills/total.ts": "export const total = 1;",
  "shared.ts": "export const shared = 1;",
  // A page that imports a helper of the trips module without a boundary.
  "report.ts": 'import { odometer } from "./trips/odometer"; export const report = odometer;',
};

type Outcome = "nothing" | "hot" | "reload";

let root: string;
let server: ViteDevServer;
let scoped: ScopedHmr;
let updated = Promise.withResolvers<void>();
const messages: HotPayload[] = [];

const fileOf = (name: string): string => join(root, "src", name);

async function openTab(...entries: string[]): Promise<TabModules> {
  const tab = createTabModules();
  const { client } = server.environments;
  const visit = async (path: string): Promise<void> => {
    if (tab.hasRequested(path)) {
      return;
    }
    const result = await client.transformRequest(path).catch(() => null);
    tab.observe({
      name: `http://localhost${path}`,
      responseStatus: result ? 200 : 500,
    });
    const mod = await client.moduleGraph.getModuleByUrl(path);
    const staticUrls =
      result?.code.matchAll(/^import .*? from "([^"]+)"/gm) ?? [];
    for (const [, url] of staticUrls) {
      if (url?.startsWith("/src/") && mod) {
        await visit(modulePath(url));
      }
    }
  };
  for (const entry of entries) {
    await visit(`/src/${entry}`);
  }
  return tab;
}

function outcome(tab: TabModules): Outcome {
  let result: Outcome = "nothing";
  for (const message of messages) {
    if (message.type === "full-reload") {
      return "reload";
    }
    if (
      message.type === "custom" &&
      message.event === SCOPED_RELOAD_EVENT &&
      tabReloadChain(message.data, tab.hasRequested)
    ) {
      return "reload";
    }
    if (
      message.type === "update" &&
      message.updates.some((update) => tab.hasRequested(modulePath(update.path)))
    ) {
      result = "hot";
    }
  }
  return result;
}

async function change(name: string, code?: string): Promise<void> {
  messages.length = 0;
  updated = Promise.withResolvers<void>();
  const file = fileOf(name);
  writeFileSync(file, code ?? `${readFileSync(file, "utf8")}\n// edited`);
  server.watcher.emit("change", file);
  await updated.promise;
}

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "vibe-scoped-hmr-")).replaceAll("\\", "/");
  for (const [name, code] of Object.entries(FILES)) {
    mkdirSync(dirname(fileOf(name)), { recursive: true });
    writeFileSync(fileOf(name), code);
  }
  scoped = scopedDevHmr({ sourcePrefix: `${root}/src/` });
  // What leaves the server, below the scoped channel.
  const browser: Plugin = {
    name: "test-browser-channel",
    enforce: "pre",
    configureServer(srv) {
      srv.environments.client.hot.send = (payload: HotPayload | string): void => {
        if (typeof payload !== "string") {
          messages.push(payload);
        }
      };
    },
  };
  // Nitro tells all tabs about a module only the server runs.
  const nitro: Plugin = {
    name: "test-nitro",
    hotUpdate({ file, modules, server: srv }) {
      const { client } = srv.environments;
      if (
        this.environment.config.consumer === "server" &&
        modules.length > 0 &&
        !client.moduleGraph.getModulesByFile(file)
      ) {
        client.hot.send({ type: "full-reload", triggeredBy: file });
        return [];
      }
      return undefined;
    },
  };
  server = await createServer({
    root,
    configFile: false,
    logLevel: "silent",
    server: {
      middlewareMode: true,
      ws: false,
      watch: null,
      async hotUpdateEnvironments({ environments }, update) {
        await Promise.all(Object.values(environments).map(update));
        updated.resolve();
      },
    },
    plugins: [browser, scoped.plugin, nitro],
  });
});

afterAll(async () => {
  await server.close();
  rmSync(root, { recursive: true, force: true });
});

describe("a change reaches only the tabs that run it", () => {
  const open = async (): Promise<Record<string, TabModules>> => ({
    trips: await openTab("registry.ts", "trips/widget.ts"),
    bills: await openTab("registry.ts", "bills/widget.ts"),
    report: await openTab("report.ts"),
    link: await openTab("link.ts"),
  });

  it.each<[string, Record<string, Outcome>]>([
    [
      "trips/widget.ts",
      { trips: "hot", bills: "nothing", report: "nothing", link: "nothing" },
    ],
    // Vite alone reloads all three: `report.ts` has no boundary.
    ["trips/odometer.ts", { trips: "hot", bills: "nothing", report: "reload", link: "nothing" }],
    ["bills/total.ts", { trips: "nothing", bills: "hot", report: "nothing", link: "nothing" }],
    ["shared.ts", { trips: "hot", bills: "hot", report: "nothing", link: "nothing" }],
    [
      "trips/i18n/en/index.ts",
      { trips: "hot", bills: "nothing", report: "nothing", link: "nothing" },
    ],
    [
      // The link keeps its page although the definition exports a title too.
      "trips/definition.ts",
      { trips: "hot", bills: "nothing", report: "nothing", link: "hot" },
    ],
  ])("%s", async (name, expected) => {
    const tabs = await open();
    await change(name);
    const seen = Object.fromEntries(
      Object.entries(tabs).map(([tab, modules]) => [tab, outcome(modules)]),
    );
    expect(seen).toEqual(expected);
    const mod = await server.transformRequest(`/src/${name}`);
    expect(mod?.code).toContain("// edited");
  });

  it("reloads no tab for code only the server runs", async () => {
    await server.environments.ssr.transformRequest("/src/trips/repository.ts");
    const tabs = await open();
    await change("trips/repository.ts");
    expect(Object.values(tabs).map(outcome)).toEqual([
      "nothing",
      "nothing",
      "nothing",
      "nothing",
    ]);
  });

  it("sends one message for many files", async () => {
    const tabs = await open();
    messages.length = 0;
    scoped.reloadTabs([fileOf("trips/odometer.ts"), fileOf("trips/widget.ts")]);
    expect(Object.values(tabs).map(outcome)).toEqual([
      "hot",
      "nothing",
      "reload",
      "nothing",
    ]);
  });

  it("reloads nothing when every file of a burst can be swapped", async () => {
    const tabs = await open();
    messages.length = 0;
    scoped.reloadTabs([
      fileOf("trips/widget.ts"),
      fileOf("bills/widget.ts"),
      fileOf("trips/definition.ts"),
      fileOf("trips/i18n/en/index.ts"),
    ]);
    expect(Object.values(tabs).map(outcome)).toEqual([
      "hot",
      "hot",
      "nothing",
      "hot",
    ]);
  });

  it("names the chain that makes a tab reload", async () => {
    const { report } = await open();
    await change("trips/odometer.ts");
    const chains = messages.flatMap((message) =>
      message.type === "custom" && message.event === SCOPED_RELOAD_EVENT
        ? [tabReloadChain(message.data, (path) => report?.hasRequested(path) ?? false)]
        : [],
    );
    expect(chains).toEqual([["/src/trips/odometer.ts", "/src/report.ts"]]);
  });

  it("reloads the tabs of a module whose update a tab refused", async () => {
    const tabs = await open();
    messages.length = 0;
    // What React Refresh ends in when a module's exports changed shape.
    server.environments.client.hot.send({
      type: "full-reload",
      triggeredBy: fileOf("registry.ts"),
    });
    expect(Object.values(tabs).map(outcome)).toEqual([
      "reload",
      "reload",
      "nothing",
      "nothing",
    ]);
  });

  it("passes on a reload that concerns the whole server", async () => {
    const { report } = await open();
    messages.length = 0;
    server.environments.client.hot.send({ type: "full-reload", path: "*" });
    expect(messages).toEqual([{ type: "full-reload", path: "*" }]);
    expect(report && outcome(report)).toBe("reload");
  });

  it("names the module of an error, so that other tabs show no overlay", async () => {
    const tabs = await open();
    messages.length = 0;
    const err = { message: "broken", stack: "", id: fileOf("bills/total.ts") };
    server.environments.client.hot.send({ type: "error", err });
    const [message] = messages;
    expect(message).toEqual({
      type: "custom",
      event: SCOPED_ERROR_EVENT,
      data: { paths: ["/src/bills/total.ts"], err },
    });
    tabs["bills"]?.observe({
      name: "http://localhost/src/bills/total.ts?t=1",
      responseStatus: 500,
    });
    expect(
      Object.values(tabs).map((tab) => tab.isBroken(["/src/bills/total.ts"])),
    ).toEqual([false, true, false, false]);
  });
});

it("the code added to a definition parses in every definition of the app", () => {
  const source = join(ROOT_DIR, "src");
  const broken: string[] = [];
  let definitions = 0;
  for (const path of new Bun.Glob("**/definition.ts").scanSync(source)) {
    definitions++;
    const code = readFileSync(join(source, path), "utf8");
    const { errors } = parseSync(
      path,
      withDefinitionUpdate(code, path) ?? "the file does not parse",
    );
    broken.push(...errors.map(({ message }) => `${path}: ${message}`));
  }
  expect(definitions).toBeGreaterThan(1000);
  expect(broken).toEqual([]);
});

it("a half-written definition shows its own error", () => {
  expect(withDefinitionUpdate("export default {", "definition.ts")).toBe(
    undefined,
  );
});

it("Nitro names the changed file when it tells the tabs to reload", () => {
  const source = readFileSync(
    join(ROOT_DIR, "node_modules/nitro/dist/vite.mjs"),
    "utf8",
  );
  const sends = source.match(/server\.ws\.send\(\{ type: "full-reload".*?\}\)/g);
  expect(sends).toEqual([
    'server.ws.send({ type: "full-reload", triggeredBy: file })',
  ]);
});
