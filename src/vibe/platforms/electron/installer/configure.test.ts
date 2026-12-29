import { afterAll, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { SETUP_STATE } from "../../../identity/setup-state";
import {
  prepareInstallerSignIn,
  readEnvValue,
  writeConfiguration,
} from "./configure";
import { INSTALLER_GRANT_FRAGMENT, type OpenAppRequest } from "./protocol";
import { serverPort } from "./runner";
import { claimInstallerGrant } from "./sign-in-grant";

const roots: string[] = [];

function fakeCheckout(): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), "installer-configure-"));
  roots.push(dir);
  mkdirSync(path.join(dir, "src/vibe/platforms/cli"), { recursive: true });
  writeFileSync(path.join(dir, "src/vibe/platforms/cli/vibe-runtime.ts"), "");
  return dir;
}

afterAll(async () => {
  const { rm } = await import("node:fs/promises");
  for (const dir of roots) {
    await rm(dir, { recursive: true, force: true });
  }
});

describe("writeConfiguration provider keys", () => {
  it("writes every filled provider key and nothing else", () => {
    const dir = fakeCheckout();
    const result = writeConfiguration({
      installDir: dir,
      adminEmail: "admin@example.com",
      adminPassword: "long-enough-pass",
      aiMode: "keys",
      providerKeys: {
        OPENROUTER_API_KEY: " sk-or-v1-abc ",
        UNCENSORED_AI_API_KEY: "uncensored-key",
        VENICE_AI_API_KEY: "venice-key",
        MODELSLAB_API_KEY: "modelslab-key",
        NANO_GPT_API_KEY: "nano-gpt-key",
        DEEPGRAM_API_KEY: "",
        JWT_SECRET_KEY: "injected",
        DATABASE_URL: "postgres://evil",
      },
    });
    expect(result.ok).toBe(true);
    const env = readFileSync(path.join(dir, ".env"), "utf-8");
    expect(readEnvValue(env, "OPENROUTER_API_KEY")).toBe("sk-or-v1-abc");
    expect(readEnvValue(env, "UNCENSORED_AI_API_KEY")).toBe("uncensored-key");
    expect(readEnvValue(env, "VENICE_AI_API_KEY")).toBe("venice-key");
    expect(readEnvValue(env, "MODELSLAB_API_KEY")).toBe("modelslab-key");
    expect(readEnvValue(env, "NANO_GPT_API_KEY")).toBe("nano-gpt-key");
    expect(readEnvValue(env, "DEEPGRAM_API_KEY")).toBeNull();
    expect(readEnvValue(env, "DATABASE_URL")).toBeNull();
    expect(readEnvValue(env, "JWT_SECRET_KEY")).not.toBe("injected");
  });

  it("ignores keys when the user picked another AI option", () => {
    const dir = fakeCheckout();
    writeConfiguration({
      installDir: dir,
      adminEmail: "admin@example.com",
      adminPassword: "long-enough-pass",
      aiMode: "later",
      providerKeys: { OPENROUTER_API_KEY: "sk-or-v1-abc" },
    });
    const env = readFileSync(path.join(dir, ".env"), "utf-8");
    expect(readEnvValue(env, "OPENROUTER_API_KEY")).toBeNull();
    expect(readEnvValue(env, "VIBE_SETUP_STATE")).toBe(SETUP_STATE.IN_PROGRESS);
  });

  it.each([
    "VIBE_ADMIN_USER_EMAIL=original@example.com\n",
    "VIBE_ADMIN_USER_PASSWORD=previous-admin-password\n",
    "VIBE_SETUP_STATE=complete\n",
  ])(
    "keeps module setup complete when reconfiguring an installed copy %#",
    (original) => {
      const dir = fakeCheckout();
      const envPath = path.join(dir, ".env");
      writeFileSync(envPath, original);
      const result = writeConfiguration({
        installDir: dir,
        adminEmail: "admin@example.com",
        adminPassword: "long-enough-pass",
        aiMode: "later",
        providerKeys: {},
      });
      expect(result.ok).toBe(true);
      expect(
        readEnvValue(readFileSync(envPath, "utf-8"), "VIBE_SETUP_STATE"),
      ).toBe(SETUP_STATE.COMPLETE);
    },
  );
});

describe("serverPort", () => {
  it("reads the port the scripts recorded", () => {
    const dir = fakeCheckout();
    mkdirSync(path.join(dir, ".tmp"));
    writeFileSync(
      path.join(dir, ".tmp/installer-dev.pid"),
      "1234\nPORT:3401\n",
    );
    expect(serverPort(dir)).toBe(3401);
  });

  it("returns null without a pid file", () => {
    expect(serverPort(fakeCheckout())).toBeNull();
  });
});

describe("installer browser sign-in", () => {
  it("uses the recorded install and keeps fallback URLs free of grants", async () => {
    const installDir = fakeCheckout();
    const env = process.env["VIBE_STATE_FILE"];
    const stateFile = path.join(installDir, "state.json");
    const email = "installer-admin@example.test";
    const port = 3417;
    process.env["VIBE_STATE_FILE"] = stateFile;
    try {
      writeFileSync(
        path.join(installDir, ".env"),
        `VIBE_ADMIN_USER_EMAIL="${email}"\n`,
      );
      writeFileSync(
        stateFile,
        JSON.stringify({ installDir, port, steps: { server: "done" } }),
      );
      mkdirSync(path.join(installDir, ".tmp"));
      const request: OpenAppRequest = {
        installDir,
        port,
        locale: "en-US",
        email,
      };

      const fallback = prepareInstallerSignIn(request);
      expect(fallback.pathname).toBe("/en-US/user/login");
      expect(fallback.searchParams.get("email")).toBe(email);
      expect(fallback.hash).toBe("");

      writeFileSync(
        path.join(installDir, ".tmp/installer-dev.pid"),
        `${process.pid}\nPORT:${port}\n`,
      );
      expect(
        prepareInstallerSignIn({ ...request, installDir: fakeCheckout() }).hash,
      ).toBe("");
      expect(prepareInstallerSignIn(request, false).hash).toBe("");
      const signIn = prepareInstallerSignIn(request);
      expect(signIn.origin).toBe(`http://localhost:${port}`);
      expect(signIn.searchParams.get("email")).toBe(email);
      expect(signIn.searchParams.has("callbackUrl")).toBe(false);
      expect(signIn.hash.startsWith(INSTALLER_GRANT_FRAGMENT)).toBe(true);
      expect(
        await claimInstallerGrant(
          installDir,
          signIn.origin,
          email,
          signIn.hash.slice(INSTALLER_GRANT_FRAGMENT.length),
        ),
      ).toBe(true);

      const envPath = path.join(installDir, ".env");
      writeFileSync(envPath, "");
      const firstRun = prepareInstallerSignIn({ ...request, locale: "de-AT" });
      expect(firstRun.href).toBe(`http://localhost:${port}/de-AT/setup`);

      writeFileSync(
        envPath,
        `VIBE_ADMIN_USER_EMAIL="${email}"\nVIBE_SETUP_STATE=${SETUP_STATE.IN_PROGRESS}\n`,
      );
      const pendingRequest: OpenAppRequest = { ...request, locale: "de-AT" };
      const passwordFallback = prepareInstallerSignIn(pendingRequest, false);
      expect(passwordFallback.pathname).toBe("/de-AT/user/login");
      expect(passwordFallback.searchParams.get("email")).toBe(email);
      expect(passwordFallback.searchParams.get("callbackUrl")).toBe(
        "/de-AT/setup",
      );
      expect(passwordFallback.hash).toBe("");
      const pendingSignIn = prepareInstallerSignIn(pendingRequest);
      expect(pendingSignIn.search).toBe(passwordFallback.search);
      expect(pendingSignIn.hash.startsWith(INSTALLER_GRANT_FRAGMENT)).toBe(
        true,
      );
      expect(
        await claimInstallerGrant(
          installDir,
          pendingSignIn.origin,
          email,
          pendingSignIn.hash.slice(INSTALLER_GRANT_FRAGMENT.length),
        ),
      ).toBe(true);

      writeFileSync(
        envPath,
        `VIBE_ADMIN_USER_EMAIL="${email}"\nVIBE_SETUP_STATE=${SETUP_STATE.COMPLETE}\n`,
      );
      const finished = prepareInstallerSignIn(pendingRequest, false);
      expect(finished.pathname).toBe("/de-AT/user/login");
      expect(finished.searchParams.get("email")).toBe(email);
      expect(finished.searchParams.has("callbackUrl")).toBe(false);
    } finally {
      if (env === undefined) {
        delete process.env["VIBE_STATE_FILE"];
      } else {
        process.env["VIBE_STATE_FILE"] = env;
      }
    }
  });
});
