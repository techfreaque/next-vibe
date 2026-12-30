/**
 * Which agent owns which tab of the shared browser.
 *
 * Every tab an agent opens has its own record, named by the tab's Chrome target
 * id, so agents in separate processes never overwrite each other's records. A
 * record names the owning process. Once that process ended, anyone may close
 * the tab. A tab without a record belongs to a person and is never touched.
 *
 * No "server-only" and no app env here: the native agent worker imports this.
 */

import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import {
  isProcessLive,
  processIdentity,
} from "../../ai-stream/providers/native-agent/supervision/process-identity";

/** One folder per debugging port: target ids are only valid in one browser. */
const TABS_ROOT =
  process.env["CHROME_TABS_DIR"] ?? join(process.cwd(), ".tmp", "browser-tabs");

/** Owner of the tabs a person opens from a plain terminal. It never ends. */
export const TERMINAL_OWNER = "terminal";

const tabOwnerSchema = z.object({
  /** Process identity of the agent, or {@link TERMINAL_OWNER}. */
  process: z.string(),
  /** The chat that opened the tab, where one server runs many chats. */
  threadId: z.string().optional(),
  /** The `instanceId` of the caller, for more than one session per agent. */
  name: z.string().optional(),
});

const ownedTabSchema = z.object({
  targetId: z.string(),
  owner: tabOwnerSchema,
  /** The page number the agent sees. It stays the same in every process. */
  pageId: z.number(),
  /** The tab with the latest value is the active one of its owner. */
  activeAt: z.number(),
  /** Last snapshot the agent saw, as [uid, rest of the line]. */
  snapshot: z.array(z.tuple([z.string(), z.string()])).optional(),
});

export type TabOwner = z.infer<typeof tabOwnerSchema>;
export type OwnedTab = z.infer<typeof ownedTabSchema>;

const browserVersionSchema = z.object({ webSocketDebuggerUrl: z.string() });

const targetsReplySchema = z.object({
  result: z.object({
    targetInfos: z.array(
      z.object({
        targetId: z.string(),
        type: z.string(),
        url: z.string(),
        openerId: z.string().optional(),
      }),
    ),
  }),
});

interface BrowserTarget {
  targetId: string;
  url: string;
  openerId?: string;
}

export function processOwner(pid: number): string {
  return processIdentity(pid);
}

function recordPath(port: number, targetId: string): string {
  return join(TABS_ROOT, String(port), `${targetId}.json`);
}

/** Written beside the record and moved over it, so no reader sees half a file. */
export function saveTab(port: number, tab: OwnedTab): void {
  mkdirSync(join(TABS_ROOT, String(port)), { recursive: true });
  const path = recordPath(port, tab.targetId);
  const draft = `${path}.${process.pid}`;
  writeFileSync(draft, JSON.stringify(tab), "utf8");
  renameSync(draft, path);
}

function forgetTab(port: number, targetId: string): void {
  try {
    unlinkSync(recordPath(port, targetId));
  } catch {
    // Another agent's cleanup removed it first.
  }
}

function readTabs(port: number): OwnedTab[] {
  let files: string[];
  try {
    files = readdirSync(join(TABS_ROOT, String(port)));
  } catch {
    return [];
  }
  return files
    .filter((file) => file.endsWith(".json"))
    .flatMap((file) => {
      try {
        const tab = ownedTabSchema.safeParse(
          JSON.parse(readFileSync(join(TABS_ROOT, String(port), file), "utf8")),
        );
        return tab.success ? [tab.data] : [];
      } catch {
        return [];
      }
    });
}

function sameOwner(first: TabOwner, second: TabOwner): boolean {
  return (
    first.process === second.process &&
    first.threadId === second.threadId &&
    first.name === second.name
  );
}

/** Every open tab of the browser, or null when the browser did not answer. */
async function listTargets(port: number): Promise<BrowserTarget[] | null> {
  let url: string;
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- local Chrome DevTools Protocol
    const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
      signal: AbortSignal.timeout(5000),
    });
    url = browserVersionSchema.parse(
      await response.json(),
    ).webSocketDebuggerUrl;
  } catch {
    return null;
  }
  return new Promise((resolve) => {
    const socket = new WebSocket(url);
    const finish = (targets: BrowserTarget[] | null): void => {
      clearTimeout(timer);
      socket.close();
      resolve(targets);
    };
    const timer = setTimeout(() => finish(null), 5000);
    socket.addEventListener("open", () =>
      socket.send(JSON.stringify({ id: 1, method: "Target.getTargets" })),
    );
    socket.addEventListener("error", () => finish(null));
    socket.addEventListener("message", (event: MessageEvent) => {
      try {
        const reply = targetsReplySchema.safeParse(
          JSON.parse(String(event.data)),
        );
        finish(
          reply.success
            ? reply.data.result.targetInfos.filter(
                (target) => target.type === "page",
              )
            : null,
        );
      } catch {
        finish(null);
      }
    });
  });
}

/** Close one tab by its own id. True once it is gone. */
export async function closeTab(
  port: number,
  targetId: string,
): Promise<boolean> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- local Chrome DevTools Protocol
    const response = await fetch(
      `http://127.0.0.1:${port}/json/close/${targetId}`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok && response.status !== 404) {
      return false;
    }
  } catch {
    return false;
  }
  forgetTab(port, targetId);
  return true;
}

/**
 * Drop records of tabs that are gone and give a window that an agent's page
 * opened to the same agent. Returns null when the browser did not answer:
 * unknown is not "closed", and a dropped record leaves a tab nobody can close.
 */
async function reconcileTabs(port: number): Promise<OwnedTab[] | null> {
  // Records first: a tab opened in between then counts as open.
  const records = readTabs(port);
  const targets = await listTargets(port);
  if (!targets) {
    return null;
  }
  const open = new Set(targets.map((target) => target.targetId));
  const known = new Map(records.map((tab) => [tab.targetId, tab]));
  const tabs = records.filter((tab) => open.has(tab.targetId));
  for (const tab of records) {
    if (!open.has(tab.targetId)) {
      forgetTab(port, tab.targetId);
    }
  }
  // Also windows opened by a window, in whatever order Chrome lists them.
  for (let found = true; found;) {
    found = false;
    for (const target of targets) {
      const opener = target.openerId ? known.get(target.openerId) : undefined;
      if (opener && !known.has(target.targetId)) {
        const tab: OwnedTab = {
          targetId: target.targetId,
          owner: opener.owner,
          pageId: nextPageId(tabs, opener.owner),
          activeAt: 0,
        };
        saveTab(port, tab);
        known.set(tab.targetId, tab);
        tabs.push(tab);
        found = true;
      }
    }
  }
  return tabs;
}

function nextPageId(tabs: readonly OwnedTab[], owner: TabOwner): number {
  return tabs
    .filter((tab) => sameOwner(tab.owner, owner))
    .reduce((next, tab) => Math.max(next, tab.pageId + 1), 1);
}

/** The open tabs of one owner by page number, or null: browser not reachable. */
export async function listOwnTabs(
  port: number,
  owner: TabOwner,
): Promise<OwnedTab[] | null> {
  const tabs = await reconcileTabs(port);
  return (
    tabs
      ?.filter((tab) => sameOwner(tab.owner, owner))
      .toSorted((first, second) => first.pageId - second.pageId) ?? null
  );
}

export function activeTab(tabs: readonly OwnedTab[]): OwnedTab | undefined {
  return tabs.reduce<OwnedTab | undefined>(
    (active, tab) => (active && active.activeAt >= tab.activeAt ? active : tab),
    undefined,
  );
}

/** Record a tab the agent just opened and make it the agent's active one. */
export function claimTab(
  port: number,
  targetId: string,
  owner: TabOwner,
): OwnedTab {
  const tab: OwnedTab = {
    targetId,
    owner,
    pageId: nextPageId(readTabs(port), owner),
    activeAt: Date.now(),
  };
  saveTab(port, tab);
  return tab;
}

/** The active tab this process opened under a name, without asking Chrome. */
export function findOwnTab(port: number, name: string): OwnedTab | undefined {
  const self = processOwner(process.pid);
  return activeTab(
    readTabs(port).filter(
      (tab) => tab.owner.process === self && tab.owner.name === name,
    ),
  );
}

/** Other chats of this process that still have a tab open. */
export function otherThreadsWithTabs(port: number, owner: TabOwner): string[] {
  return [
    ...new Set(
      readTabs(port).flatMap(({ owner: { process, threadId } }) =>
        process === owner.process && threadId && threadId !== owner.threadId
          ? [threadId]
          : [],
      ),
    ),
  ];
}

async function closeTabsWhere(
  port: number,
  ended: (owner: TabOwner) => boolean,
): Promise<number> {
  if (!readTabs(port).some((tab) => ended(tab.owner))) {
    return 0;
  }
  const tabs = await reconcileTabs(port);
  let closed = 0;
  for (const tab of tabs ?? []) {
    if (ended(tab.owner) && (await closeTab(port, tab.targetId))) {
      closed++;
    }
  }
  return closed;
}

function hasEnded(owner: TabOwner): boolean {
  return owner.process !== TERMINAL_OWNER && !isProcessLive(owner.process);
}

/** Close the tabs of every agent whose process no longer runs. */
export function closeTabsOfEndedAgents(port: number): Promise<number> {
  return closeTabsWhere(port, hasEnded);
}

/** Close the tabs that chats of this process opened. */
export function closeTabsOfThreads(
  port: number,
  threadIds: readonly string[],
): Promise<number> {
  const self = processOwner(process.pid);
  return closeTabsWhere(
    port,
    (owner) =>
      owner.process === self &&
      owner.threadId !== undefined &&
      threadIds.includes(owner.threadId),
  );
}

/**
 * An agent run ends: close what it opened, from its commands (this process) or
 * through the tools its chat was given (the process that started it). Also close
 * what agents left behind that were killed before they got here.
 */
export async function closeTabsAtAgentEnd(threadId?: string): Promise<void> {
  let ports: number[];
  try {
    ports = readdirSync(TABS_ROOT).map(Number).filter(Number.isSafeInteger);
  } catch {
    return;
  }
  const self = processOwner(process.pid);
  for (const port of ports) {
    await closeTabsWhere(
      port,
      (owner) =>
        owner.process === self ||
        (threadId !== undefined && owner.threadId === threadId) ||
        hasEnded(owner),
    );
  }
}
