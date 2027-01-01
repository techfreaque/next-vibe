/**
 * The logins of the shared browser survive every start, with and without a
 * desktop. Runs on a throw-away profile, never on the shared one.
 */

import { afterAll, beforeAll, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { connectLocalSqlite } from "next-vibe/core/utils/local-sqlite";
import { z } from "zod";

import { freePort } from "../../../realtime/client/slow-line.line";
import { sendCdp } from "./cdp";

const answerSchema = z.object({ ok: z.boolean(), text: z.string() });
const root = mkdtempSync(join(tmpdir(), "browser-chrome-"));
const profile = join(root, "profile");
const cookieFile = join(profile, "Default", "Cookies");
let port = 0;
let site: ReturnType<typeof Bun.serve>;

/** One browser call of a new process that knows no desktop. */
async function call(
  tool: string,
  args: Record<string, string> = {},
  env: Record<string, string> = {},
): Promise<z.infer<typeof answerSchema>> {
  const child = Bun.spawn(
    [
      process.execPath,
      "--no-env-file",
      "--preload",
      "./src/vibe/platforms/cli/runtime/env-preload.ts",
      join(import.meta.dir, "tabs.fixture.ts"),
    ],
    {
      stdin: new Blob([`${JSON.stringify({ tool, args })}\n`]),
      stdout: "pipe",
      stderr: "inherit",
      env: {
        ...process.env,
        // The test guard refuses every browser tool, because they normally
        // drive the shared profile. This process gets a browser of its own.
        NODE_ENV: "development",
        BUN_OPTIONS: "",
        VIBE_TEST_GUARDED: "",
        VIBE_CODING_AGENT_PID: "",
        CLAUDE_PID: "",
        CHROME_REMOTE_DEBUG_PORT: String(port),
        CHROME_USER_DATA_DIR: profile,
        CHROME_TABS_DIR: join(root, "tabs"),
        CHROME_HEADLESS: "false",
        CHROME_PASSWORD_STORE: "basic",
        // An empty folder in place of the session of whoever runs the test.
        XDG_RUNTIME_DIR: join(root, "run"),
        DISPLAY: "",
        WAYLAND_DISPLAY: "",
        DBUS_SESSION_BUS_ADDRESS: "",
        ...env,
      },
    },
  );
  const output = await new Response(child.stdout).text();
  await child.exited;
  const line = output.split("\n").find((entry) => entry.startsWith("@answer "));
  return answerSchema.parse(JSON.parse(line?.slice(8) ?? "null"));
}

async function stopBrowser(): Promise<void> {
  await sendCdp(port, "Browser.close");
  for (let attempt = 0; attempt < 50; attempt++) {
    if (!(await sendCdp(port, "Browser.getVersion"))) {
      return;
    }
    await Bun.sleep(100);
  }
}

beforeAll(async () => {
  port = await freePort();
  mkdirSync(join(root, "run"), { mode: 0o700 });
  site = Bun.serve({
    port: 0,
    fetch: (request) => {
      const { pathname } = new URL(request.url);
      const isIn = request.headers.get("cookie")?.includes("login=yes");
      const headers = new Headers({ "content-type": "text/html" });
      if (pathname === "/enter") {
        headers.set("set-cookie", "login=yes; Max-Age=86400; Path=/; HttpOnly");
      } else if (pathname === "/login" && isIn) {
        return new Response(null, { status: 302, headers: { location: "/" } });
      }
      const form = pathname === "/login" ? '<input type="password">' : "";
      return new Response(`<title>Shop ${pathname}</title>${form}`, {
        headers,
      });
    },
  });
});

afterAll(async () => {
  await stopBrowser();
  await site.stop(true);
  rmSync(root, { recursive: true, force: true });
});

it("keeps a login for the next start, with or without a session bus", async () => {
  const login = { url: `${site.url.href}login` };
  const signedOut = await call("sign_in", login);
  expect(signedOut.ok).toBe(false);
  expect(signedOut.text).toContain("desktop");

  await call("new_page", { url: `${site.url.href}enter` });
  await stopBrowser();
  const signedIn = await call("sign_in", login, {
    DBUS_SESSION_BUS_ADDRESS: `unix:path=${join(root, "run", "bus")}`,
    XDG_CURRENT_DESKTOP: "KDE",
  });
  expect(signedIn).toEqual({
    ok: true,
    text: `signedIn=true Signed in. The page led on to: Shop / (${site.url.href})`,
  });

  // A page that a guest gets as well proves no login.
  const sameForAll = await call("sign_in", { url: `${site.url.href}help` });
  expect(sameForAll.ok).toBe(false);
}, 120_000);

it("refuses to start on logins it cannot read, and leaves them alone", async () => {
  await stopBrowser();
  const database = connectLocalSqlite(cookieFile);
  database.exec(
    "UPDATE cookies SET encrypted_value = CAST('v11' AS BLOB) || substr(encrypted_value, 4)",
  );
  database.close();
  const before = await Bun.file(cookieFile).bytes();

  const refused = await call("new_page", { url: site.url.href });
  expect(refused.ok).toBe(false);
  expect(refused.text).toContain("CHROME_PASSWORD_STORE");
  expect(await Bun.file(cookieFile).bytes()).toEqual(before);
  expect(await sendCdp(port, "Browser.getVersion")).toBeNull();

  // The right store alone is not enough while nothing can reach it.
  const unreachable = await call(
    "new_page",
    { url: site.url.href },
    { CHROME_PASSWORD_STORE: "gnome-libsecret" },
  );
  expect(unreachable.ok).toBe(false);

  // A file that is no database could hold logins as well.
  writeFileSync(cookieFile, "broken");
  expect((await call("new_page", { url: site.url.href })).ok).toBe(false);
}, 120_000);
