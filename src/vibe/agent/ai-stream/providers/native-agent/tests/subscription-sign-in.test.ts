import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import {
  finishSubscriptionSignIn,
  readSubscriptions,
  startSubscriptionSignIn,
} from "../accounts/subscriptions";

/** Prints what `codex login --device-auth` prints and waits for the browser. */
const FAKE_CODEX = `#!/bin/sh
state="$(dirname "$0")"
if [ "$2" = status ]; then test -f "$state/codex-in" && echo "Logged in using ChatGPT"; exit; fi
printf 'Welcome to Codex [v\\033[90m0.170.0\\033[0m]\\n\\n1. Open this link in your browser and sign in to your account\\n   \\033[94mhttps://auth.openai.com/codex/device\\033[0m\\n\\n2. Enter this one-time code \\033[90m(expires in 15 minutes)\\033[0m\\n   \\033[94mRCSL-X41UH\\033[0m\\n\\n'
while [ ! -f "$state/browser-done" ]; do sleep 0.1; done
touch "$state/codex-in"; echo "Successfully logged in"
`;

const FAKE_AGY = `#!/bin/sh
state="$(dirname "$0")"
if [ "$2" = --status ]; then test -f "$state/agy-in" && echo "Signed in as me@example.com (Google OAuth)."; exit; fi
printf 'Open this URL in a browser to sign in with Google:\\n\\n  https://accounts.google.com/o/oauth2/auth?state=nHw\\n\\nPaste the authorization code (or full callback URL) and press Enter:\\n'
read -r code
[ "$code" = good ] && touch "$state/agy-in" && exit 0
echo "Error: login failed: that code is not valid"; exit 1
`;

describe.skipIf(process.platform === "win32")("subscription sign-in", () => {
  const saved = {
    PCV_CODEX_BIN: process.env.PCV_CODEX_BIN,
    PCV_AGY_BIN: process.env.PCV_AGY_BIN,
    PCV_SUBAGENTS_HOME: process.env.PCV_SUBAGENTS_HOME,
  };
  let dir = "";

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "subscriptions-"));
    mkdirSync(join(dir, "state"));
    for (const [name, script] of [
      ["codex", FAKE_CODEX],
      ["agy", FAKE_AGY],
    ] as const) {
      writeFileSync(join(dir, name), script);
      chmodSync(join(dir, name), 0o755);
    }
    process.env.PCV_CODEX_BIN = join(dir, "codex");
    process.env.PCV_AGY_BIN = join(dir, "agy");
    process.env.PCV_SUBAGENTS_HOME = join(dir, "state");
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    rmSync(dir, { recursive: true, force: true });
  });

  it("shows the Codex code and notices when the browser is done", async () => {
    expect(await startSubscriptionSignIn("codex")).toEqual({
      url: "https://auth.openai.com/codex/device",
      userCode: "RCSL-X41UH",
    });
    const finished = finishSubscriptionSignIn("codex", undefined);
    writeFileSync(join(dir, "browser-done"), "");
    expect(await finished).toMatchObject({ provider: "codex", signedIn: true });
    expect(await finishSubscriptionSignIn("codex", undefined)).toEqual({
      failure: "expired",
    });
  });

  it("signs in to Antigravity with the pasted code", async () => {
    const link = {
      url: "https://accounts.google.com/o/oauth2/auth?state=nHw",
      userCode: null,
    };
    expect(await startSubscriptionSignIn("antigravity")).toEqual(link);
    expect(await finishSubscriptionSignIn("antigravity", "bad")).toEqual({
      failure: "rejected",
      detail: "Error: login failed: that code is not valid",
    });
    expect(await startSubscriptionSignIn("antigravity")).toEqual(link);
    expect(await finishSubscriptionSignIn("antigravity", "good")).toEqual({
      provider: "antigravity",
      installed: true,
      signedIn: true,
      email: "me@example.com",
    });
  });

  it("tells signed out from not installed", async () => {
    process.env.PCV_AGY_BIN = join(dir, "missing");
    const states = await readSubscriptions();
    expect(states.find(({ provider }) => provider === "codex")).toEqual({
      provider: "codex",
      installed: true,
      signedIn: false,
      email: null,
    });
    expect(
      states.find(({ provider }) => provider === "antigravity"),
    ).toMatchObject({ installed: false });
    expect(await startSubscriptionSignIn("antigravity")).toEqual({
      failure: "no-cli",
    });
  });
});
