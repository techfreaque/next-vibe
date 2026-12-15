import { resolve } from "node:path";
import { runInNewContext } from "node:vm";

import { describe, expect, it } from "bun:test";

import { withRuntimeEnvPlaceholders } from "../../../platforms/cli/runtime/runtime-env-placeholders";
import { publicEnvScript } from "../../../platforms/web/frameworks/tanstack-start/public-env";
import {
  resolveTanstackAppAlias,
  stripTanstackClientPage,
  tanstackPublicDefines,
  tanstackRuntimePublicKeys,
  transformTanstackProductionLocales,
} from "./tanstack-production";

const srcDir = resolve("src").replaceAll("\\", "/");

describe("TanStack production build", () => {
  it("resolves TanStack overrides, web fallbacks and shared CSS asset URLs", () => {
    expect(
      resolveTanstackAppAlias("next-vibe/ui/components/body", srcDir),
    ).toBe(`${srcDir}/vibe/ui/tanstack/components/body.tsx`);
    expect(
      resolveTanstackAppAlias("next-vibe/ui/components/button", srcDir),
    ).toBe(`${srcDir}/vibe/ui/web/components/button.tsx`);
    expect(
      resolveTanstackAppAlias("next-vibe/ui/globals.css?url", srcDir),
    ).toBe(`${srcDir}/vibe/ui/globals.css?url`);
  });

  it("links server dictionaries synchronously and keeps browser locale chunks lazy", () => {
    const source =
      'export const locales = { pl: () => require("./pl").translations };';
    const id = `${srcDir}/_pages/layout-i18n/index.ts`;

    const server = transformTanstackProductionLocales(source, id, false);
    expect(server).toContain('from "./pl"');
    expect(server).not.toContain("require(");
    expect(server).not.toContain("await import(");

    const browser = transformTanstackProductionLocales(source, id, true);
    expect(browser).toContain('await import("./pl")');
    expect(browser).toContain("globalThis.__vibeI18nRegistry");
    expect(browser).not.toContain("require(");
  });

  it("reads public Docker configuration at runtime, including keys absent at build", () => {
    const buildEnv = withRuntimeEnvPlaceholders({
      NODE_ENV: "production",
      VIBE_BUILD_PLACEHOLDER_ENV: "true",
      NEXT_PUBLIC_APP_URL: "https://build.example",
      OPENROUTER_API_KEY: "private",
    });
    const keys = tanstackRuntimePublicKeys(buildEnv);
    const defines = tanstackPublicDefines(buildEnv);

    expect(defines["process.env.NEXT_PUBLIC_APP_URL"]).toBe(
      "globalThis.__vibePublicEnv.NEXT_PUBLIC_APP_URL",
    );
    expect(defines["process.env.NEXT_PUBLIC_PROJECT_URL"]).toBe(
      "globalThis.__vibePublicEnv.NEXT_PUBLIC_PROJECT_URL",
    );
    expect(defines["process.env.OPENROUTER_API_KEY"]).toBeUndefined();
    const env = {
      NEXT_PUBLIC_APP_URL: "https://runtime.example",
      NEXT_PUBLIC_PROJECT_URL: "https://runtime.example/</script>",
      OPENROUTER_API_KEY: "private",
    };
    const script = publicEnvScript(keys, env);
    expect(script).not.toContain("<");
    expect(script).not.toContain("private");
    const pageGlobal = {};
    runInNewContext(script, pageGlobal);
    expect(pageGlobal).toMatchObject({
      __vibePublicEnv: {
        NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
        NEXT_PUBLIC_PROJECT_URL: env.NEXT_PUBLIC_PROJECT_URL,
      },
    });
  });

  it("defines the configured project origin and the public port for development", () => {
    const defines = tanstackPublicDefines(
      {
        NODE_ENV: "development",
        NEXT_PUBLIC_PROJECT_URL: "https://project.example",
        OPENROUTER_API_KEY: "private",
      },
      {
        nodeEnv: "development",
        fallbackAppUrl: "http://localhost:3002",
      },
    );

    expect(defines).toEqual({
      "process.env.NODE_ENV": '"development"',
      "process.env.NEXT_PUBLIC_PROJECT_URL": '"https://project.example"',
      "process.env.NEXT_PUBLIC_APP_URL": '"http://localhost:3002"',
    });
  });

  it("keeps JSX imports and removes server-only page helpers and imports", () => {
    const source = `// Grüße
import "./client.css";
import {
  ServerRepository,
} from "./server.server";
import { Card } from "./card";
async function loadData() { return ServerRepository.load(); }
export const generateMetadata = async () => ({ title: "test" });
export async function tanstackLoader() { return loadData(); }
export function TanstackPage() { return <Card />; }
export default async function Page() { return tanstackLoader(); }`;

    const client = stripTanstackClientPage(source, `${srcDir}/_pages/page.tsx`);

    expect(client).toContain('import "./client.css"');
    expect(client).toContain('import { Card } from "./card"');
    expect(client).toContain("return <Card />");
    expect(client).not.toContain("ServerRepository");
    expect(client).not.toContain("loadData");
    expect(client).not.toContain("generateMetadata");
    expect(client).not.toContain("tanstackLoader");
    expect(client.split("\n")).toHaveLength(source.split("\n").length);
  });
});
