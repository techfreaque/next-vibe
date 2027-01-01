/**
 * Two agents in separate processes use one browser at the same time, next to a
 * tab of a person. Runs against its own Chromium, never the shared one.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Browser } from "playwright";
import { chromium } from "playwright";
import { z } from "zod";

import { freePort } from "../../../realtime/client/slow-line.line";

const answerSchema = z.object({ ok: z.boolean(), text: z.string() });
type Answer = z.infer<typeof answerSchema>;
const PAGE = `<!doctype html><title>Stock</title>
<meta name="viewport" content="width=device-width"><p>Stock
`;
/** A chat field in a shadow root, whose app listens outside and as React does. */
const CHAT_PAGE = `<!doctype html><title>Chat</title><div id="rows"></div>
<button onclick="counted = this.textContent">Count</button><chat-box></chat-box>
<script>
  let counted = "", heard = "", sent = 0;
  const addRows = () => { rows.innerHTML = "<button>Delete</button><button>Other</button>"; };
  customElements.define("chat-box", class extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = '<textarea aria-label="Message"></textarea>';
      const field = root.firstChild;
      const native = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
      let known = "";
      Object.defineProperty(field, "value", {
        get: () => native.get.call(field),
        set: (value) => { known = value; native.set.call(field, value); },
      });
      document.addEventListener("input", () => {
        if (field.value !== known) heard = known = field.value;
      });
      field.addEventListener("keydown", ({ key }) => { if (key === "Enter") sent++; });
    }
  });
</script>`;
const recordSchema = z.looseObject({ activeAt: z.number() });
const targetSchema = z.object({
  id: z.string(),
  type: z.string(),
  url: z.string(),
});

const root = mkdtempSync(join(tmpdir(), "browser-tabs-"));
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

/** `agentPid`: a command of that agent, as a CLI call is, not an agent itself. */
function startAgent(agentPid?: number, folder = process.cwd()): Agent {
  const child = Bun.spawn(
    [
      process.execPath,
      "--no-env-file",
      "--preload",
      join(process.cwd(), "src/vibe/platforms/cli/runtime/env-preload.ts"),
      join(import.meta.dir, "tabs.fixture.ts"),
    ],
    {
      cwd: folder,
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
        VIBE_CODING_AGENT_PID: agentPid ? String(agentPid) : "",
        CLAUDE_PID: "",
        CHROME_REMOTE_DEBUG_PORT: String(port),
        // The records must be found from every folder an agent works in.
        HOME: root,
        CHROME_TABS_DIR: undefined,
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
    fetch: ({ url }) =>
      new Response(url.endsWith("/chat") ? CHAT_PAGE : PAGE, {
        headers: { "content-type": "text/html" },
      }),
  });
  browser = await chromium.launch({
    // The whole browser: the small headless one knows no windows.
    channel: "chromium",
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
  rmSync(root, { recursive: true, force: true });
});

const script = (body: string): { function: string } => ({
  function: `() => ${body}`,
});

const tabSchema = z.object({
  targetId: z.string(),
  type: z.string(),
  browserContextId: z.string().optional(),
});

/** The open tabs by window, as Chrome itself counts them. */
async function openWindows(): Promise<{
  windows: number[];
  guestTabs: string[];
}> {
  const session = await browser.newBrowserCDPSession();
  const { browserContextIds } = await session.send("Target.getBrowserContexts");
  const { targetInfos } = await session.send("Target.getTargets");
  const pages = z
    .array(tabSchema)
    .parse(targetInfos)
    .filter(({ type }) => type === "page");
  const ids = await Promise.all(
    pages.map(({ targetId }) =>
      session.send("Browser.getWindowForTarget", { targetId }),
    ),
  );
  await session.detach();
  return {
    windows: [...new Set(ids.map(({ windowId }) => windowId))].toSorted(
      (first, second) => first - second,
    ),
    guestTabs: pages
      .filter(({ browserContextId }) =>
        browserContextIds.includes(browserContextId ?? ""),
      )
      .map(({ targetId }) => targetId),
  };
}

describe("one regular and one incognito window", () => {
  const cookies = script(`"cookies:" + document.cookie`);
  const signIn = script(
    `(localStorage.seen = "yes", document.cookie = "guest=known; path=/")`,
  );
  const state = script(`["state", document.cookie, localStorage.seen].join()`);

  it("hold the tabs of all agents, popups too, and stay open", async () => {
    const url = site.url.href;
    const elsewhere = join(root, "elsewhere");
    mkdirSync(elsewhere);
    const [first, second, third] = [
      startAgent(),
      startAgent(undefined, elsewhere),
      startAgent(),
    ];
    const all = [first, second, third];
    await first.call("new_page", { url });
    await first.call(
      "evaluate_script",
      script(`(document.cookie = "user=person; path=/")`),
    );
    for (const opened of await Promise.all(
      all.map((agent) => agent.call("new_page", { url, incognito: true })),
    )) {
      expect(opened).toEqual({
        ok: true,
        text: `1: Stock (${url}) [incognito] [selected]`,
      });
    }
    await second.call("new_page", { url, replacePage: false });
    const { windows } = await openWindows();
    expect(windows).toHaveLength(2);

    // Guests share their session and never see the signed-in one.
    expect((await first.call("evaluate_script", cookies)).text).toContain(
      '"cookies:"',
    );
    await first.call("evaluate_script", signIn);
    expect((await third.call("evaluate_script", cookies)).text).toContain(
      '"cookies:guest=known"',
    );
    expect((await first.call("take_screenshot")).ok).toBe(true);

    await first.call("evaluate_script", {
      function: `() => { window.open("${url}popup", "_blank", "width=300,height=300"); }`,
    });
    expect((await first.call("list_pages")).text).toContain("2: ");
    expect((await openWindows()).windows).toEqual(windows);

    // Without any agent both windows wait for the next one.
    await first.kill();
    await second.end();
    await third.call("list_pages");
    await third.end();
    expect((await openWindows()).windows).toEqual(windows);
    const next = startAgent();
    await next.call("new_page", { url, incognito: true });
    expect((await openWindows()).windows).toEqual(windows);

    // A person closes the incognito window: it opens once more, still one.
    const session = await browser.newBrowserCDPSession();
    for (const targetId of (await openWindows()).guestTabs) {
      await session.send("Target.closeTarget", { targetId });
    }
    await session.detach();
    await Promise.all(
      [next, startAgent()].map((agent) =>
        agent.call("new_page", { url, incognito: true }),
      ),
    );
    expect((await openWindows()).windows).toHaveLength(2);
    await Promise.all(agents.map((agent) => agent.end()));
  }, 180_000);

  it("give a visitor nobody has seen only while no other agent works there", async () => {
    const url = site.url.href;
    const [first, second] = [startAgent(), startAgent()];
    await first.call("new_page", { url });
    await first.call(
      "evaluate_script",
      script(`(document.cookie = "user=person; path=/")`),
    );
    await first.call("new_page", { url, incognito: true });
    await first.call("evaluate_script", signIn);
    await second.call("new_page", { url, incognito: true });
    const { windows } = await openWindows();

    const refused = await first.call("new_page", { url, fresh: true });
    expect(refused.ok).toBe(false);
    expect(refused.text).toContain(url);
    expect(refused.text).toContain("last used");
    for (const agent of [first, second]) {
      expect((await agent.call("evaluate_script", state)).text).toContain(
        '"state,guest=known,yes"',
      );
    }

    // The other agent has not used its tab for an hour.
    const folder = join(root, ".cache/chrome-devtools-mcp/tabs", String(port));
    for (const file of readdirSync(folder)) {
      const path = join(folder, file);
      const record = recordSchema.parse(JSON.parse(readFileSync(path, "utf8")));
      writeFileSync(
        path,
        JSON.stringify({ ...record, activeAt: Date.now() - 3_600_000 }),
      );
    }
    const fresh = await first.call("new_page", { url, fresh: true });
    expect(fresh).toEqual({
      ok: true,
      text: `1: Stock (${url}) [incognito] [selected]`,
    });
    expect((await first.call("evaluate_script", state)).text).toContain(
      '"state,,"',
    );
    expect((await second.call("list_pages")).text).toContain(
      "1: about:blank [incognito] [selected]",
    );
    expect((await openWindows()).windows).toEqual(windows);

    // The signed-in session keeps its cookies.
    await first.call("new_page", { url });
    expect((await first.call("evaluate_script", cookies)).text).toContain(
      '"cookies:user=person"',
    );
  }, 180_000);
});

/** One command of the agent that runs this test, in a process of its own. */
async function run(
  tool: string,
  args?: Parameters<Agent["call"]>[1],
): Promise<Answer> {
  const command = startAgent(process.pid);
  const answer = await command.call(tool, args);
  await command.end();
  return answer;
}

describe("commands of one agent in separate processes", () => {
  it("keep the screen size and the state of the page", async () => {
    await run("new_page", { url: site.url.href, incognito: true });
    await run("emulate", {
      viewport: "390x844x3,mobile,touch",
      colorScheme: "dark",
    });
    await run("evaluate_script", script(`(window.kept = "yes")`));
    const state = script(
      `[innerWidth, devicePixelRatio, matchMedia("(prefers-color-scheme: dark)").matches, window.kept].join()`,
    );
    expect((await run("evaluate_script", state)).text).toContain(
      '"390,3,true,yes"',
    );
    await run("resize_page", { width: 820, height: 1180 });
    expect((await run("evaluate_script", state)).text).toContain(
      '"820,3,true,yes"',
    );
    await run("emulate", { javaScript: false });
    await run("navigate_page", { type: "reload" });
    const html = await run("evaluate_script", script("document.title"));
    expect(html.text).toContain('"Stock"');
    expect((await run("close_page")).ok).toBe(true);
  }, 180_000);

  it("click and fill what an earlier command saw", async () => {
    await run("new_page", { url: `${site.url.href}chat`, incognito: true });
    const { text } = await run("take_snapshot");
    const uidOf = (name: string): string =>
      new RegExp(`uid=(\\S+) \\w+ "${name}"`).exec(text)?.[1] ?? "";

    // Rows that arrive above it must not move the click to another element.
    await run("evaluate_script", script("addRows()"));
    expect((await run("click", { uid: uidOf("Count") })).ok).toBe(true);
    const state = script("JSON.stringify([counted, heard, sent])");
    const message = `First line\nSecond line ${"x".repeat(120)}`;
    for (const value of [message, "Two\nlines", ""]) {
      const filled = await run("fill", { uid: uidOf("Message"), value });
      expect(filled.ok).toBe(true);
      expect((await run("evaluate_script", state)).text).toContain(
        JSON.stringify(JSON.stringify(["Count", value, 0])),
      );
    }

    // After a reload the element is gone, and no other one takes its place.
    await run("navigate_page", { type: "reload" });
    expect((await run("click", { uid: uidOf("Count") })).ok).toBe(false);
    expect((await run("close_page")).ok).toBe(true);
  }, 180_000);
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
