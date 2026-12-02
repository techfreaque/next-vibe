import { describe, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";

import { assertTestEnvironment } from "./production-guard.mjs";
import { fetchSeoContractPage } from "./test-fetch-guard";

describe("test production guard", () => {
  test.each([
    "file:./data.db",
    "file:///tmp/test-data.db",
    "postgresql://test@localhost:5432/atlas",
    "postgres://test@127.0.0.2/hermes",
    "postgres://test@[::1]/atlas_test",
  ])("accepts local test database %s", (databaseUrl) => {
    expect(() => assertTestEnvironment({ DATABASE_URL: databaseUrl })).not.toThrow();
  });

  test.each([
    "postgresql://db.example.invalid/atlas",
    "postgresql://127.0.0.999/atlas",
    "postgresql://localhost/%70ostgres",
    "postgresql://localhost/postgres%00atlas",
    "postgresql://localhost/unbottled",
    "postgresql://localhost/",
    "postgresql://localhost/atlas?host=db.example.invalid",
    "postgresql://localhost/atlas?hostaddr=72.61.156.49",
    "file://db.example.invalid/test.db",
    "file:////db.example.invalid/test.db",
  ])("rejects unsafe database %s", (databaseUrl) => {
    expect(() => assertTestEnvironment({ DATABASE_URL: databaseUrl })).toThrow(
      /production guard.*DATABASE_URL/,
    );
    expect(() => assertTestEnvironment({ HERMES_DATABASE_URL: databaseUrl })).toThrow(
      /production guard.*HERMES_DATABASE_URL/,
    );
  });

  test.each([
    "https://UNBOTTLED.ai.:443/",
    "https://preview.unbottled.ai/",
    "https://72.61.156.49:8443/",
    "http://179.198.214.41/",
    "http://10.88.0.2/",
    "http://[::ffff:72.61.156.49]/",
  ])("rejects production base URL %s even with the mode opt-in", (baseUrl) => {
    expect(() =>
      assertTestEnvironment({
        NODE_ENV: "production",
        VIBE_TEST_ALLOW_PRODUCTION: "1",
        E2E_BASE_URL: baseUrl,
      }),
    ).toThrow(/production guard.*E2E_BASE_URL/);
  });

  test("requires an explicit production-mode opt-in and still checks the database", () => {
    expect(() => assertTestEnvironment({ NODE_ENV: "production" })).toThrow(
      /VIBE_TEST_ALLOW_PRODUCTION=1/,
    );
    expect(() =>
      assertTestEnvironment({
        NODE_ENV: "production",
        VIBE_TEST_ALLOW_PRODUCTION: "1",
        DATABASE_URL: "postgres://localhost/unbottled",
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

  test("Bun reads the preload before running a test and redacts the database URL", () => {
    const run = Bun.spawnSync({
      cmd: [
        process.execPath,
        "test",
        "--isolate",
        fileURLToPath(import.meta.url),
        "-t",
        "preload child marker",
      ],
      env: {
        DATABASE_URL: "postgres://test:guard-fixture-password@db.example.invalid/atlas",
        NODE_ENV: "test",
      },
      stdout: "pipe",
      stderr: "pipe",
    });
    const output = run.stderr.toString();
    expect(run.exitCode).not.toBe(0);
    expect(output).toContain("[test production guard] DATABASE_URL");
    expect(output).not.toContain("guard-fixture-password");
    expect(output).not.toContain("(pass)");
  });

  test("preload child marker", () => {
    expect(() => assertTestEnvironment()).not.toThrow();
  });

  test("blocks production WebSocket upgrades before connecting", () => {
    // An unsupported protocol keeps this regression test off the network
    // even if the guard disappears.
    const open = () => new WebSocket("ftp://unbottled.ai");
    expect(open).toThrow(
      /production guard.*targets production/,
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
            request.url.endsWith("/safe") ? "/local" : "http://unbottled.ai/user/signup",
            request.url,
          ),
          307,
        );
      },
    });
    try {
      await expect(
        fetch("http://unbottled.ai/user/signup", { proxy: proxy.url.href }),
      ).rejects.toThrow(/HTTP request targets production/);
      await expect(
        fetch(new URL("/local", server.url), { method: "POST", body: "test" })
          .then((response) => response.text()),
      ).resolves.toBe("POST test");
      await expect(
        fetch(new URL("/safe", server.url), { method: "POST", body: "test" })
          .then((response) => response.text()),
      ).resolves.toBe("POST test");
      // Route even the first hop through a loopback proxy. If the guard
      // regresses, both hops still terminate locally and the test fails.
      const redirectingProxy = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(request) {
          proxyRequests++;
          return request.url.includes("unbottled.ai")
            ? new Response(null, { status: 418 })
            : Response.redirect("http://unbottled.ai/user/signup", 307);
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
          headers: { location: "http://unbottled.ai/user/signup" },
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
      expect(() => fetchSeoContractPage("//unbottled.ai/robots.txt")).toThrow(
        /public document GET/,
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
