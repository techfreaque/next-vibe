/**
 * Two agents in separate processes use one browser at the same time, next to a
 * tab of a person. Runs against its own Chromium, never the shared one.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { rmSync } from "node:fs";
import { join } from "node:path";

import type { Browser } from "playwright";
import { chromium } from "playwright";
import { z } from "zod";

import { freePort } from "../../../realtime/client/slow-line.line";

const answerSchema = z.object({ ok: z.boolean(), text: z.string() });
type Answer = z.infer<typeof answerSchema>;
const targetSchema = z.object({
  id: z.string(),
  type: z.string(),
  url: z.string(),
});

let port = 0;
let browser: Browser;
let site: ReturnType<typeof Bun.serve>;
let personTab = "";
const agents: Agent[] = [];

interface Agent {
  call: (
    tool: string,
    args?: Record<string, string | number | boolean>,
  ) => Promise<Answer>;
  end: () => Promise<void>;
  kill: () => Promise<void>;
}

function startAgent(): Agent {
  const child = Bun.spawn(
    [
      process.execPath,
      "--no-env-file",
      "--preload",
      "./src/vibe/platforms/cli/runtime/env-preload.ts",
      join(import.meta.dir, "tabs.fixture.ts"),
    ],
    {
      stdin: "pipe",
      stdout: "pipe",
      stderr: "inherit",
      env: {
        ...process.env,
        // The test guard refuses every browser tool, because they normally
        // drive the shared profile. This process gets its own browser's port.
        NODE_ENV: "development",
        BUN_OPTIONS: "",
        VIBE_TEST_GUARDED: "",
        VIBE_CODING_AGENT_PID: "",
        CLAUDE_PID: "",
        CHROME_REMOTE_DEBUG_PORT: String(port),
      },
    },
  );
  const answers = (async function* (): AsyncGenerator<Answer> {
    let pending = "";
    const decoder = new TextDecoder();
    for await (const chunk of child.stdout) {
      const lines = (pending + decoder.decode(chunk, { stream: true })).split(
        "\n",
      );
      pending = lines.pop() ?? "";
      for (const line of lines) {
        if (line.startsWith("@answer ")) {
          yield answerSchema.parse(JSON.parse(line.slice(8)));
        }
      }
    }
  })();
  const agent: Agent = {
    call: async (tool, args = {}) => {
      child.stdin.write(`${JSON.stringify({ tool, args })}\n`);
      await child.stdin.flush();
      const answer = await answers.next();
      return answer.done ? { ok: false, text: "agent ended" } : answer.value;
    },
    end: async () => {
      await child.stdin.end();
      await child.exited;
    },
    kill: async () => {
      child.kill("SIGKILL");
      await child.exited;
    },
  };
  agents.push(agent);
  return agent;
}

async function openTabs(): Promise<string[]> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- the test's own Chromium
  const response = await fetch(`http://127.0.0.1:${port}/json`);
  return z
    .array(targetSchema)
    .parse(await response.json())
    .filter((target) => target.type === "page")
    .map((target) => target.id);
}

beforeAll(async () => {
  port = await freePort();
  site = Bun.serve({
    port: 0,
    fetch: () =>
      new Response("<!doctype html><title>Stock</title><p>Stock", {
        headers: { "content-type": "text/html" },
      }),
  });
  browser = await chromium.launch({
    args: [`--remote-debugging-port=${port}`],
  });
  // oxlint-disable-next-line restricted/no-raw-fetch -- the test's own Chromium
  const opened = await fetch(
    `http://127.0.0.1:${port}/json/new?${site.url.href}`,
    { method: "PUT" },
  );
  personTab = targetSchema.parse(await opened.json()).id;
}, 60_000);

afterAll(async () => {
  await Promise.all(agents.map((agent) => agent.kill()));
  await browser?.close();
  await site?.stop(true);
  if (port) {
    rmSync(join(process.cwd(), ".tmp", "browser-tabs", String(port)), {
      recursive: true,
      force: true,
    });
  }
});

describe("tabs of two agents in one browser", () => {
  it("belong to the agent that opened them and close with it", async () => {
    const before = await openTabs();
    const [first, second] = [startAgent(), startAgent()];
    const both = [first, second];
    const url = site.url.href;

    // The same address at the same moment: neither URL nor order tells them apart.
    for (const opened of await Promise.all(
      both.map((agent) => agent.call("new_page", { url })),
    )) {
      expect(opened).toEqual({
        ok: true,
        text: `1: Stock (${url}) [selected]`,
      });
    }
    expect(await openTabs()).toHaveLength(before.length + 2);

    const setName = (name: string): Record<string, string> => ({
      function: `() => { window.name = "${name}"; return window.name; }`,
    });
    await Promise.all([
      first.call("evaluate_script", setName("first")),
      second.call("evaluate_script", setName("second")),
    ]);
    const readName = { function: "() => window.name" };
    const names = await Promise.all(
      both.map((agent) => agent.call("evaluate_script", readName)),
    );
    expect(names[0]?.text).toContain('"first"');
    expect(names[1]?.text).toContain('"second"');

    // A second tab of one agent is no page of the other one.
    await second.call("new_page", { url, replacePage: false });
    for (const tool of ["select_page", "close_page"]) {
      const refused = await first.call(tool, { pageId: 2 });
      expect(refused.ok).toBe(false);
    }

    // A window that a page opens belongs to the agent of that page.
    await first.call("evaluate_script", {
      function: `() => { window.open("${url}popup", "_blank", "noopener"); }`,
    });
    const listed = await first.call("list_pages");
    expect(listed.text).toContain(`1: Stock (${url}) [selected]`);
    expect(listed.text).toContain("2: ");
    expect(listed.text).not.toContain("3: ");
    expect(await openTabs()).toHaveLength(before.length + 4);

    // Killed before it could clean up: the next call of any agent does it.
    await first.kill();
    const remaining = await second.call("list_pages");
    expect(remaining.text.match(/^\d+: /gm)).toHaveLength(2);
    expect(await openTabs()).toHaveLength(before.length + 2);

    // A normal end closes the rest. The person's tab was never touched.
    await second.end();
    const after = await openTabs();
    expect(after.toSorted()).toEqual(before.toSorted());
    expect(after).toContain(personTab);
  }, 180_000);
});
