/**
 * Which agent owns which tab of the shared browser.
 *
 * Every tab an agent opens has its own record, named by the tab's Chrome target
 * id, so agents in separate processes never overwrite each other's records. A
 * record names the owning process. Once that process ended, anyone may close
 * the tab. A tab without a record belongs to a person and is never touched.
 *
 * The browser has at most two windows: one for the signed-in session and one
 * for guests. Agents only add tabs. {@link openTab} is the one place that opens
 * a window, and a window stays when the last agent leaves it.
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
import { homedir } from "node:os";
import { join } from "node:path";

import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { z } from "zod";

import {
  isProcessLive,
  processIdentity,
} from "../../ai-stream/providers/native-agent/supervision/process-identity";
import { sendCdp } from "./cdp";
import { whileLocked } from "./lock";

/**
 * One folder per debugging port: target ids are only valid in one browser. It
 * belongs to the user like the browser does: in the working folder, an agent
 * that works elsewhere would neither see the tabs of the others nor wait for
 * them.
 */
const TABS_ROOT =
  process.env["CHROME_TABS_DIR"] ??
  join(homedir(), ".cache", "chrome-devtools-mcp", "tabs");

export const BLANK_PAGE = "about:blank";

/** An agent that did not use its tab for so long is not in the middle of it. */
const IDLE_AFTER_MS = 10 * 60_000;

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
  /** Chrome's id of the guest session, for a tab that belongs to it. */
  contextId: z.string().optional(),
  openedAt: z.number().optional(),
  /** Its last use. The tab with the latest one is the active one of its owner. */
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

interface OpenBrowser {
  tabs: BrowserTarget[];
  /** Guest sessions, the one that new guest tabs join first. */
  guestSessions: string[];
}

/**
 * What is open now, asked of Chrome itself: it outlives every agent. More than
 * one guest session is left from before guests shared one.
 */
async function readBrowser(port: number): Promise<OpenBrowser | null> {
  const sessions = contextsSchema.safeParse(
    await sendCdp(port, "Target.getBrowserContexts"),
  );
  const tabs = await listTargets(port);
  if (!sessions.success || !tabs) {
    return null;
  }
  const tabsIn = (session: string): number =>
    tabs.filter(({ browserContextId }) => browserContextId === session).length;
  return {
    tabs,
    guestSessions: sessions.data.browserContextIds.toSorted(
      (first, second) =>
        tabsIn(second) - tabsIn(first) || first.localeCompare(second),
    ),
  };
}

/** The tabs that share a window: of a guest session, or of the signed-in one. */
function tabsOfWindow(
  { tabs, guestSessions }: OpenBrowser,
  session: string | undefined,
): BrowserTarget[] {
  return tabs.filter(({ browserContextId }) =>
    session
      ? browserContextId === session
      : !browserContextId || !guestSessions.includes(browserContextId),
  );
}

/** Agents open and close windows one after the other, so nobody opens a third. */
function whileAlone<T>(
  port: number,
  work: () => Promise<T>,
): Promise<T | null> {
  return whileLocked(join(TABS_ROOT, `${port}.lock`), work);
}

/** End a guest session without a tab, whose window is gone. */
async function endSessionIfEmpty(
  port: number,
  session: string | undefined,
): Promise<void> {
  const browser = session ? await readBrowser(port) : null;
  if (
    session &&
    browser?.guestSessions.includes(session) &&
    tabsOfWindow(browser, session).length === 0
  ) {
    await sendCdp(port, "Target.disposeBrowserContext", {
      browserContextId: session,
    });
  }
}

/** Close one tab by its own id. True once it is gone. */
export async function closeTab(port: number, tab: OwnedTab): Promise<boolean> {
  return (await whileAlone(port, () => closeTabAlone(port, tab))) ?? false;
}

async function closeTabAlone(port: number, tab: OwnedTab): Promise<boolean> {
  const browser = await readBrowser(port);
  const beside = browser ? tabsOfWindow(browser, tab.contextId) : [];
  const isLast = beside.length === 1 && beside[0]?.targetId === tab.targetId;
  // The window stays for the next agent: opening it again would show it again.
  // Without a record the empty tab is nobody's, so no agent closes it.
  if (isLast && (!tab.contextId || browser?.guestSessions.length === 1)) {
    await createTab(port, tab.contextId, false);
  }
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
  await endSessionIfEmpty(port, tab.contextId);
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
  // A person closed the window of the guests.
  const left = new Set(
    records.flatMap(({ targetId, contextId }) =>
      contextId &&
      !open.has(targetId) &&
      !targets.some(({ browserContextId }) => browserContextId === contextId)
        ? [contextId]
        : [],
    ),
  );
  for (const session of left) {
    await whileAlone(port, () => endSessionIfEmpty(port, session));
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

/** An empty tab behind the one a person looks at. Null when Chrome refused. */
async function createTab(
  port: number,
  session: string | undefined,
  newWindow: boolean,
): Promise<string | null> {
  const created = newTargetSchema.safeParse(
    await sendCdp(port, "Target.createTarget", {
      url: BLANK_PAGE,
      background: true,
      browserContextId: session,
      ...(newWindow && { newWindow }),
    }),
  );
  return created.success ? created.data.targetId : null;
}

/**
 * Open an empty tab, record it and make it the owner's active one. Null when
 * Chrome refused. It opens in the window of its session, and a window that is
 * not there yet opens without taking the focus.
 */
export function openTab(
  port: number,
  owner: TabOwner,
  asGuest: boolean,
): Promise<OwnedTab | null> {
  return whileAlone(port, async () => {
    const browser = await readBrowser(port);
    if (!browser) {
      return null;
    }
    let contextId = asGuest ? browser.guestSessions[0] : undefined;
    if (asGuest && !contextId) {
      const created = newContextSchema.safeParse(
        await sendCdp(port, "Target.createBrowserContext"),
      );
      if (!created.success) {
        return null;
      }
      contextId = created.data.browserContextId;
    }
    const targetId = await createTab(
      port,
      contextId,
      tabsOfWindow(browser, contextId).length === 0,
    );
    if (!targetId) {
      await endSessionIfEmpty(port, contextId);
      return null;
    }
    const own = readTabs(port).filter((tab) => sameOwner(tab.owner, owner));
    const now = Date.now();
    const tab: OwnedTab = {
      targetId,
      owner,
      pageId: nextPageId(own, owner),
      contextId,
      openedAt: now,
      activeAt: now,
    };
    saveTab(port, tab);
    return tab;
  });
}

/** A guest tab that stands in the way of a fresh session. */
export interface GuestUse {
  url: string;
  /** Undefined: a person opened it. */
  tab: OwnedTab | undefined;
}

/**
 * Make the guest session forget everything, in its window. Nothing happens
 * while somebody else uses it: the answer then lists those tabs. Null when the
 * browser did not do it.
 */
export function clearGuestSession(
  port: number,
  owner: TabOwner,
): Promise<GuestUse[] | null> {
  const isDone = (tab: OwnedTab): boolean =>
    sameOwner(tab.owner, owner) || hasEnded(tab.owner);
  return whileAlone(port, async () => {
    const browser = await readBrowser(port);
    const session = browser?.guestSessions[0];
    if (!browser || !session) {
      return browser && [];
    }
    const records = new Map(readTabs(port).map((tab) => [tab.targetId, tab]));
    const open = tabsOfWindow(browser, session).map(({ targetId, url }) => ({
      url,
      targetId,
      tab: records.get(targetId),
    }));
    const inUse = open.filter(({ url, tab }) =>
      tab ? !isDone(tab) && !isIdle(tab) : url !== BLANK_PAGE,
    );
    if (inUse.length > 0) {
      return inUse;
    }
    for (const { targetId, url, tab } of open) {
      if (tab && isDone(tab)) {
        await closeTabAlone(port, tab);
      } else if (url !== BLANK_PAGE) {
        // Its idle owner keeps a guest tab. Without one the next call would
        // open a tab that is signed in.
        await sendCdp(port, "Page.navigate", { url: BLANK_PAGE }, { targetId });
      }
    }
    const targetId = (await listTargets(port))?.find(
      ({ browserContextId }) => browserContextId === session,
    )?.targetId;
    if (!targetId) {
      return [];
    }
    const cleared = [
      await sendCdp(
        port,
        "Storage.clearDataForOrigin",
        { origin: "*", storageTypes: "all" },
        { targetId, timeoutMs: 20_000 },
      ),
      await sendCdp(port, "Network.clearBrowserCache", {}, { targetId }),
    ];
    return cleared.includes(null) ? null : [];
  });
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
  isDone: (tab: OwnedTab) => boolean,
): Promise<number> {
  if (!readTabs(port).some(isDone)) {
    return 0;
  }
  const tabs = await reconcileTabs(port);
  let closed = 0;
  for (const tab of tabs ?? []) {
    if (isDone(tab) && (await closeTab(port, tab))) {
      closed++;
    }
  }
  return closed;
}

function hasEnded(owner: TabOwner): boolean {
  return owner.process !== TERMINAL_OWNER && !isProcessLive(owner.process);
}

function isIdle(tab: OwnedTab): boolean {
  return tab.activeAt < Date.now() - IDLE_AFTER_MS;
}

/**
 * Close the tabs of every agent whose process no longer runs, and empty ones
 * that a running agent left: it can work for hours and forget them.
 */
export async function closeAbandonedTabs(port: number): Promise<number> {
  const empty = new Set(
    (await listTargets(port))
      ?.filter(({ url }) => url === BLANK_PAGE)
      .map(({ targetId }) => targetId),
  );
  return closeTabsWhere(
    port,
    (tab) =>
      hasEnded(tab.owner) ||
      // A guest keeps it, or the next call would open a tab that is signed in.
      (!tab.contextId && empty.has(tab.targetId) && isIdle(tab)),
  );
}

/** Close the tabs that chats of this process opened. */
export function closeTabsOfThreads(
  port: number,
  threadIds: readonly string[],
): Promise<number> {
  const self = processOwner(process.pid);
  return closeTabsWhere(
    port,
    ({ owner }) =>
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
      ({ owner }) =>
        owner.process === self ||
        (threadId !== undefined && owner.threadId === threadId) ||
        hasEnded(owner),
    );
  }
}
