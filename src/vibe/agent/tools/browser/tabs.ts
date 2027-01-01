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

import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { z } from "zod";

import {
  isProcessLive,
  processIdentity,
} from "../../ai-stream/providers/native-agent/supervision/process-identity";
import { minimizeWindow, sendCdp } from "./cdp";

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
  /** Chrome's id of the incognito session, for a tab that belongs to one. */
  contextId: z.string().optional(),
  /** The tab with the latest value is the active one of its owner. */
  activeAt: z.number(),
  /** Arguments of the last `emulate`, which Chrome drops with its process. */
  emulation: z.record(z.string(), WidgetDataSchema).optional(),
});

export type TabOwner = z.infer<typeof tabOwnerSchema>;
export type OwnedTab = z.infer<typeof ownedTabSchema>;

const targetSchema = z.object({
  targetId: z.string(),
  type: z.string(),
  url: z.string(),
  openerId: z.string().optional(),
  browserContextId: z.string().optional(),
});
const targetsSchema = z.object({ targetInfos: z.array(targetSchema) });
const contextsSchema = z.object({ browserContextIds: z.array(z.string()) });
const newContextSchema = z.object({ browserContextId: z.string() });
const newTargetSchema = z.object({ targetId: z.string() });

type BrowserTarget = z.infer<typeof targetSchema>;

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

/** Leave a tab to the person: without a record no agent lists or closes it. */
export function giveToPerson(port: number, tab: OwnedTab): void {
  forgetTab(port, tab.targetId);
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
  const reply = targetsSchema.safeParse(
    await sendCdp(port, "Target.getTargets"),
  );
  return reply.success
    ? reply.data.targetInfos.filter((target) => target.type === "page")
    : null;
}

/** End an incognito session: Chrome forgets its cookies, storage and window. */
async function endSessionIfUnused(
  port: number,
  contextId: string | undefined,
): Promise<void> {
  if (contextId && !readTabs(port).some((tab) => tab.contextId === contextId)) {
    await sendCdp(port, "Target.disposeBrowserContext", {
      browserContextId: contextId,
    });
  }
}

/** Close one tab by its own id. True once it is gone. */
export async function closeTab(port: number, tab: OwnedTab): Promise<boolean> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- local Chrome DevTools Protocol
    const response = await fetch(
      `http://127.0.0.1:${port}/json/close/${tab.targetId}`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok && response.status !== 404) {
      return false;
    }
  } catch {
    return false;
  }
  forgetTab(port, tab.targetId);
  // Chrome answers before the tab is gone, and until then lists it as open.
  for (let attempt = 0; attempt < 40; attempt++) {
    const targets = await listTargets(port);
    if (!targets?.some(({ targetId }) => targetId === tab.targetId)) {
      break;
    }
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 50);
    });
  }
  await endSessionIfUnused(port, tab.contextId);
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
          contextId: opener.contextId,
          activeAt: 0,
        };
        saveTab(port, tab);
        known.set(tab.targetId, tab);
        tabs.push(tab);
        found = true;
      }
    }
  }
  // After the windows were assigned: one of them may keep the session alive.
  for (const tab of records) {
    if (!open.has(tab.targetId)) {
      await endSessionIfUnused(port, tab.contextId);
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

/**
 * Open an empty tab, record it and make it the owner's active one. Null when
 * Chrome refused. It opens behind the tab a person looks at, and a window it
 * needs starts minimized, so no agent takes the focus.
 *
 * An incognito tab joins the session of the owner's open incognito tabs, or
 * starts a clean one. Chrome gives each session a window of its own.
 */
export async function openTab(
  port: number,
  owner: TabOwner,
  incognito: boolean,
): Promise<OwnedTab | null> {
  const own = readTabs(port).filter((tab) => sameOwner(tab.owner, owner));
  let contextId = incognito
    ? own.find((tab) => tab.contextId)?.contextId
    : undefined;
  let needsWindow = false;
  if (incognito) {
    if (!contextId) {
      const created = newContextSchema.safeParse(
        await sendCdp(port, "Target.createBrowserContext"),
      );
      if (!created.success) {
        return null;
      }
      contextId = created.data.browserContextId;
      needsWindow = true;
    }
  } else {
    const sessions = contextsSchema.safeParse(
      await sendCdp(port, "Target.getBrowserContexts"),
    );
    const targets = await listTargets(port);
    needsWindow =
      sessions.success &&
      targets !== null &&
      targets.every(
        ({ browserContextId }) =>
          browserContextId !== undefined &&
          sessions.data.browserContextIds.includes(browserContextId),
      );
  }
  const created = newTargetSchema.safeParse(
    await sendCdp(port, "Target.createTarget", {
      url: "about:blank",
      background: true,
      browserContextId: contextId,
      ...(needsWindow && { newWindow: true, windowState: "minimized" }),
    }),
  );
  if (!created.success) {
    await endSessionIfUnused(port, contextId);
    return null;
  }
  if (needsWindow) {
    await minimizeWindow(port, created.data.targetId);
  }
  const tab: OwnedTab = {
    targetId: created.data.targetId,
    owner,
    pageId: nextPageId(own, owner),
    contextId,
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
    if (ended(tab.owner) && (await closeTab(port, tab))) {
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
