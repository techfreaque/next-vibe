/**
 * Shared types and pure helpers of the Cortex workspace (file tree, tabs,
 * editor, history, search).
 */

import type { CortexListResponseOutput } from "next-vibe/agent/cortex/list/definition";

export type CortexEntry = CortexListResponseOutput["entries"][number];

/** One folder of the tree as loaded from cortex-list. */
export type FolderState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; entries: CortexEntry[]; writable: boolean };

/** An open editor tab. `draft` holds unsaved text; undefined = clean. */
export interface OpenTab {
  path: string;
  draft: string | undefined;
}

export const ROOT_PATH = "/";

export function isDirEntry(entry: CortexEntry): boolean {
  return entry.nodeType === "dir" || entry.nodeType === "enums.nodeType.dir";
}

export function baseName(path: string): string {
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? path;
}

export function isTabDirty(tab: OpenTab): boolean {
  return tab.draft !== undefined;
}

/** Shortcut hint shown in the UI (Cmd works the same on macOS). */
export const QUICK_OPEN_SHORTCUT = "Ctrl+P";

/** sessionStorage key: open tabs and folders survive a reload of this tab. */
export const WORKSPACE_SESSION_KEY = "cortex-workspace";

export interface WorkspaceSession {
  tabs: string[];
  active: string | null;
  expanded: string[];
}

const SESSION_TAB = "T:";
const SESSION_ACTIVE = "A:";
const SESSION_EXPANDED = "E:";

/** One line per item (paths never hold a newline). */
export function writeWorkspaceSession(session: WorkspaceSession): string {
  return [
    ...(session.active ? [`${SESSION_ACTIVE}${session.active}`] : []),
    ...session.tabs.map((path) => `${SESSION_TAB}${path}`),
    ...session.expanded.map((path) => `${SESSION_EXPANDED}${path}`),
  ].join("\n");
}

export function readWorkspaceSession(raw: string | null): WorkspaceSession {
  const session: WorkspaceSession = { tabs: [], active: null, expanded: [] };
  for (const line of (raw ?? "").split("\n")) {
    const value = line.slice(2);
    if (!value.startsWith("/")) {
      continue;
    }
    if (line.startsWith(SESSION_TAB)) {
      session.tabs.push(value);
    } else if (line.startsWith(SESSION_ACTIVE)) {
      session.active = value;
    } else if (line.startsWith(SESSION_EXPANDED)) {
      session.expanded.push(value);
    }
  }
  if (session.active && !session.tabs.includes(session.active)) {
    session.active = null;
  }
  return session;
}
