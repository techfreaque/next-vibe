import { Socket } from "node:net";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, spyOn, test } from "bun:test";

import { resolveClaudeExecutable } from "../../agent/ai-stream/providers/native-agent/claude/executable";
import {
  assertTestEnvironment,
  assertTestTarget,
} from "./production-guard.mjs";
import {
  createSeoContractRedirectTransport,
  fetchSeoContractPage,
} from "./test-fetch-guard";

const fixtureHosts = "production.example,203.0.113.10 198.51.100.20,192.0.2.2";
const fixtureDatabases = "fixture_deployment";
const projectRoot = fileURLToPath(new URL("../../../../", import.meta.url));
const nestedDirectory = fileURLToPath(new URL(".", import.meta.url));
const testFile = fileURLToPath(import.meta.url);

function runChild(
  name: string | null,
  cwd: string,
  env: Record<string, string>,
  fromProjectRoot = false,
  entry = testFile,
): Bun.SyncSubprocess<"pipe", "pipe"> {
  return Bun.spawnSync({
    cmd: [
      process.execPath,
      ...(fromProjectRoot ? [`--cwd=${projectRoot}`] : []),
      "test",
      "--no-env-file",
      "--isolate",
      entry,
      ...(name === null ? [] : ["-t", name]),
    ],
    cwd,
    env: { ...env, TEST_GUARD_CHILD: "1" },
    stdout: "pipe",
    stderr: "pipe",
  });
}

describe("test production guard", () => {
  const originalHosts = process.env["PRODUCTION_GUARD_HOSTS"];
  beforeAll(() => {
    process.env["PRODUCTION_GUARD_HOSTS"] = fixtureHosts;
  });
  afterAll(() => {
    if (originalHosts === undefined)
      delete process.env["PRODUCTION_GUARD_HOSTS"];
    else process.env["PRODUCTION_GUARD_HOSTS"] = originalHosts;
  });
  test.each([
    "file:./data.db",
    "file:///tmp/test-data.db",
    "postgresql://test@localhost:5432/atlas",
    "postgres://test@127.0.0.2/hermes",
    "postgres://test@[::1]/atlas_test",
  ])("accepts local test database %s", (databaseUrl) => {
    expect(() =>
      assertTestEnvironment({
        DATABASE_URL: databaseUrl,
        PRODUCTION_GUARD_DATABASES: fixtureDatabases,
      }),
    ).not.toThrow();
  });

  test.each([
    "postgresql://db.example.invalid/atlas",
    "postgresql://127.0.0.999/atlas",
    "postgresql://localhost/%70ostgres",
    "postgresql://localhost/postgres%00atlas",
    "postgresql://localhost/fixture_deployment",
    "postgresql://localhost/",
    "postgresql://localhost/atlas?host=db.example.invalid",
    "postgresql://localhost/atlas?hostaddr=203.0.113.10",
    "file://db.example.invalid/test.db",
    "file:////db.example.invalid/test.db",
  ])("rejects unsafe database %s", (databaseUrl) => {
    expect(() =>
      assertTestEnvironment({
        DATABASE_URL: databaseUrl,
        PRODUCTION_GUARD_DATABASES: fixtureDatabases,
      }),
    ).toThrow(/production guard.*DATABASE_URL/);
    expect(() =>
      assertTestEnvironment({
        HERMES_DATABASE_URL: databaseUrl,
        PRODUCTION_GUARD_DATABASES: fixtureDatabases,
      }),
    ).toThrow(/production guard.*HERMES_DATABASE_URL/);
  });

  test.each([
    "https://PRODUCTION.example.:443/",
    "https://preview.production.example/",
    "https://203.0.113.10:8443/",
    "http://198.51.100.20/",
    "http://192.0.2.2/",
    "http://[::ffff:203.0.113.10]/",
  ])("rejects production base URL %s even with the mode opt-in", (baseUrl) => {
    expect(() =>
      assertTestEnvironment({
        NODE_ENV: "production",
        VIBE_TEST_ALLOW_PRODUCTION: "1",
        E2E_BASE_URL: baseUrl,
        PRODUCTION_GUARD_HOSTS: fixtureHosts,
      }),
    ).toThrow(/production guard.*E2E_BASE_URL/);
  });

  test("detects the deployment URL while allowing a loopback app URL", () => {
    expect(() =>
      assertTestEnvironment({
        NEXT_PUBLIC_APP_URL: "https://deployment.example",
      }),
    ).toThrow(/production guard.*NEXT_PUBLIC_APP_URL/);
    expect(() =>
      assertTestEnvironment({
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
        NEXT_PUBLIC_PROJECT_URL: "https://deployment.example",
      }),
    ).not.toThrow();
  });

  test("requires an explicit production-mode opt-in and still checks the database", () => {
    expect(() => assertTestEnvironment({ NODE_ENV: "production" })).toThrow(
      /VIBE_TEST_ALLOW_PRODUCTION=1/,
    );
    expect(() =>
      assertTestEnvironment({
        NODE_ENV: "production",
        VIBE_TEST_ALLOW_PRODUCTION: "1",
        DATABASE_URL: "postgres://localhost/fixture_deployment",
        PRODUCTION_GUARD_DATABASES: fixtureDatabases,
      }),
    ).toThrow(/dedicated test database/);
    expect(() =>
      assertTestEnvironment({
        NODE_ENV: "production",
        VIBE_TEST_ALLOW_PRODUCTION: "1",
        E2E_BASE_URL: "http://localhost:3000",
      }),
    ).not.toThrow();
  });

  describe("Bun launch", () => {
    const childTest = test.skipIf(process.env["TEST_GUARD_CHILD"] !== "1");

    test.skipIf(process.platform === "win32")(
      "resolves Claude to the test shim before any installed client",
      () => {
        const shim = fileURLToPath(
          new URL("./no-coding-agents/claude", import.meta.url),
        );
        expect(resolveClaudeExecutable()).toBe(shim);
        const result = Bun.spawnSync([shim], { stderr: "pipe" });
        expect(result.exitCode).toBe(1);
        expect(result.stderr.toString()).toContain(
          "Put a fake first on the PATH.",
        );
      },
    );

    test.each([projectRoot, nestedDirectory])(
      "validates the database before running tests from %s with the project config",
      (cwd) => {
        const run = runChild(
          "startup child probe",
          cwd,
          {
            DATABASE_URL:
              "postgres://test:guard-fixture-password@db.example.invalid/atlas",
            NODE_ENV: "test",
          },
          cwd === nestedDirectory,
        );
        const output = run.stderr.toString();
        expect(run.exitCode).not.toBe(0);
        expect(output).toContain("[test production guard] DATABASE_URL");
        expect(output).not.toContain("guard-fixture-password");
        expect(output).not.toContain("(pass)");
      },
    );

    test.each(["test", "development", "production"])(
      "blocks test transport, database and inference startup without the preload in %s mode",
      (nodeEnv) => {
        const run = runChild("startup child probe", nestedDirectory, {
          DATABASE_URL: "file:./test-guard-fixture.db",
          NODE_ENV: nodeEnv,
          VIBE_TEST_ALLOW_PRODUCTION: "1",
          VIBE_FIXTURE_REPLAY_ONLY: "1",
        });
        const output = run.stderr.toString();
        expect(run.exitCode).not.toBe(0);
        expect(output).toContain(
          "[test production guard] Bun test preload is missing.",
        );
        expect(output).toContain(
          "(fail) test production guard > Bun launch > transport startup child probe",
        );
        expect(output).toContain(
          "(fail) test production guard > Bun launch > database startup child probe",
        );
        expect(output).toContain(
          "(fail) test production guard > Bun launch > inference startup child probe",
        );
      },
    );

    test("installs all guards and anchors the database for a nested launch with --cwd", () => {
      const database = runChild(
        "database startup child probe",
        nestedDirectory,
        {
          DATABASE_URL: "file:./test-guard-fixture.db",
          EXPECTED_TEST_DATABASE_URL: new URL(
            "../../../../test-guard-fixture.db",
            import.meta.url,
          ).href,
          NODE_ENV: "test",
        },
        true,
      );
      expect(database.stderr.toString()).toContain("1 pass");
      expect(database.exitCode).toBe(0);

      const transport = runChild(
        "transport startup child probe|inference startup child probe",
        nestedDirectory,
        {
          DATABASE_URL: "postgres://localhost:1/atlas",
          NODE_ENV: "test",
          TEST_REPLAY_GUARD_PROBE: "1",
          VIBE_FIXTURE_REPLAY_ONLY: "1",
        },
        true,
      );
      expect(transport.stderr.toString()).toContain("2 pass");
      expect(transport.exitCode).toBe(0);
    });

    test("guards a source file passed explicitly to Bun test without a test suffix", () => {
      const run = runChild(
        null,
        nestedDirectory,
        {
          DATABASE_URL: "file:./test-guard-fixture.db",
          NODE_ENV: "production",
        },
        false,
        fileURLToPath(new URL("../../database/env.ts", import.meta.url)),
      );
      expect(run.exitCode).not.toBe(0);
      expect(run.stderr.toString()).toContain(
        "[test production guard] Bun test preload is missing.",
      );
    });

    childTest("transport startup child probe", () => {
      assertTestEnvironment();
    });

    childTest("database startup child probe", async () => {
      const { databaseEnv } = await import("../../database/env");
      const expectedUrl = process.env["EXPECTED_TEST_DATABASE_URL"];
      if (expectedUrl) {
        expect(databaseEnv.DATABASE_URL).toBe(expectedUrl);
      }
    });

    test("checks the effective database again before initializing the client", () => {
      const run = runChild("client target child probe", projectRoot, {
        DATABASE_URL: "file:./test-guard-fixture.db",
        TEST_CLIENT_DATABASE_URL: "postgres://localhost/postgres",
        NODE_ENV: "test",
      });
      expect(run.exitCode).not.toBe(0);
      expect(run.stderr.toString()).toContain(
        "[test production guard] DATABASE_URL must explicitly name a dedicated test database.",
      );
    });

    childTest("client target child probe", async () => {
      const override = process.env["TEST_CLIENT_DATABASE_URL"];
      if (override) {
        await import("../../database/env");
        process.env["DATABASE_URL"] = override;
        await import("../../database/client");
      }
    });

    childTest("inference startup child probe", async () => {
      const { createFixtureFetch } =
        await import("../../agent/ai-stream/testing/fetch-cache");
      if (process.env["TEST_REPLAY_GUARD_PROBE"] !== "1") {
        createFixtureFetch(undefined);
        return;
      }
      const open = () => new WebSocket("ftp://production.example");
      expect(open).toThrow(/production guard.*targets production/);
      const liveFetch = spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(),
      );
      try {
        const inference = createFixtureFetch(undefined);
        await expect(
          inference("https://inference.example.invalid/v1/chat/completions"),
        ).rejects.toThrow(/FetchCache STRICT.*live fetch blocked/);
        expect(liveFetch).not.toHaveBeenCalled();
      } finally {
        liveFetch.mockRestore();
      }
    });
  });

  test("blocks production WebSocket upgrades before connecting", () => {
    // An unsupported protocol keeps this regression test off the network
    // even if the guard disappears.
    const open = () => new WebSocket("ftp://production.example");
    expect(open).toThrow(/production guard.*targets production/);
  });

  test("refuses external HTTP, WebSockets and TCP in nightly replay mode", async () => {
    const previous = process.env["VIBE_E2E_BLOCK_EXTERNAL"];
    process.env["VIBE_E2E_BLOCK_EXTERNAL"] = "1";
    const socket = new Socket();
    try {
      await expect(fetch("https://provider.example.invalid/")).rejects.toThrow(
        "external requests require a fixture",
      );
      expect(() => new WebSocket("wss://provider.example.invalid/")).toThrow(
        "external requests require a fixture",
      );
      expect(() => socket.connect(443, "provider.example.invalid")).toThrow(
        "external sockets require a fixture",
      );
    } finally {
      socket.destroy();
      if (previous === undefined) delete process.env["VIBE_E2E_BLOCK_EXTERNAL"];
      else process.env["VIBE_E2E_BLOCK_EXTERNAL"] = previous;
    }
  });

  test("refuses shared Chromium from browser targets, HTTP and WebSockets", async () => {
    expect(() =>
      assertTestTarget(
        "http://127.0.0.1:9222",
        "Test browser CDP endpoint",
        true,
      ),
    ).toThrow(/shared Chromium profile/);
    await expect(
      fetch("http://shared-chromium.invalid:9222/json/version"),
    ).rejects.toThrow(/shared Chromium profile/);
    expect(
      () => new WebSocket("ws://shared-chromium.invalid:9222/devtools/browser"),
    ).toThrow(/shared Chromium profile/);
    const socket = new Socket();
    expect(() => socket.connect(9222, "shared-chromium.invalid")).toThrow(
      /shared Chromium profile/,
    );
  });

  test("blocks production requests and write-preserving redirects before a second hop", async () => {
    let proxyRequests = 0;
    const proxy = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch() {
        proxyRequests++;
        return new Response(null, { status: 418 });
      },
    });
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      async fetch(request) {
        if (new URL(request.url).pathname === "/local") {
          return new Response(`${request.method} ${await request.text()}`);
        }
        return Response.redirect(
          new URL(
            request.url.endsWith("/safe")
              ? "/local"
              : "http://production.example/user/signup",
            request.url,
          ),
          307,
        );
      },
    });
    try {
      await expect(
        fetch("http://production.example/user/signup", {
          proxy: proxy.url.href,
        }),
      ).rejects.toThrow(/HTTP request targets production/);
      await expect(
        fetch(new URL("/local", server.url), {
          method: "POST",
          body: "test",
        }).then((response) => response.text()),
      ).resolves.toBe("POST test");
      await expect(
        fetch(new URL("/safe", server.url), {
          method: "POST",
          body: "test",
        }).then((response) => response.text()),
      ).resolves.toBe("POST test");
      // Route even the first hop through a loopback proxy. If the guard
      // regresses, both hops still terminate locally and the test fails.
      const redirectingProxy = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(request) {
          proxyRequests++;
          return request.url.includes("production.example")
            ? new Response(null, { status: 418 })
            : Response.redirect("http://production.example/user/signup", 307);
        },
      });
      try {
        await expect(
          fetch("http://test.example.invalid/redirect", {
            method: "POST",
            body: "test",
            proxy: redirectingProxy.url.href,
          }),
        ).rejects.toThrow(/HTTP request targets production/);
        expect(proxyRequests).toBe(1);
      } finally {
        await redirectingProxy.stop(true);
      }
    } finally {
      await Promise.all([proxy.stop(true), server.stop(true)]);
    }
  });

  test("SEO contract allows same-origin public GETs with manual redirects", async () => {
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(request) {
        return new Response(request.method, {
          status: 302,
          headers: { location: "http://production.example/user/signup" },
        });
      },
    });
    const oldOrigin = process.env["SEO_CONTRACT_ORIGIN"];
    process.env["SEO_CONTRACT_ORIGIN"] = server.url.origin;
    try {
      const response = await fetchSeoContractPage("/robots.txt");
      expect(response.status).toBe(302);
      expect(await response.text()).toBe("GET");
      expect(() => fetchSeoContractPage("/en-US/user/signup")).toThrow(
        /public document GET/,
      );
      expect(() => fetchSeoContractPage("/en-US/user/%73ignup")).toThrow(
        /public document GET/,
      );
      expect(() =>
        fetchSeoContractPage("//production.example/robots.txt"),
      ).toThrow(/public document GET/);
      expect(() => fetchSeoContractPage("/en-GLOBAL/docs/api")).toThrow(
        /public document GET/,
      );
      const getRedirect = createSeoContractRedirectTransport([
        "/en-GLOBAL/docs/api",
      ]);
      expect((await getRedirect("/en-GLOBAL/docs/api")).status).toBe(302);
      expect((await getRedirect("/robots.txt")).status).toBe(302);
      expect(() => getRedirect("/en-GLOBAL/docs/api/keys")).toThrow(
        /public document GET/,
      );
      expect(() => getRedirect("/api/en-GLOBAL/user/me")).toThrow(
        /public document GET/,
      );
      expect(() =>
        getRedirect("//production.example/en-GLOBAL/docs/api"),
      ).toThrow(/public document GET/);
      expect(() => createSeoContractRedirectTransport(["/api/health"])).toThrow(
        /page paths only/,
      );
    } finally {
      if (oldOrigin === undefined) {
        delete process.env["SEO_CONTRACT_ORIGIN"];
      } else {
        process.env["SEO_CONTRACT_ORIGIN"] = oldOrigin;
      }
      await server.stop(true);
    }
  });
});
