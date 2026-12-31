/**
 * The project folder of the run whose tool is working right now. Tools start
 * calls with contexts of their own, and one of those that forgets the folder
 * would work without its limits.
 */

import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import {
  isConfined,
  type ProjectFolder,
} from "../agent/ai-stream/providers/native-agent/options/schema";

declare global {
  // Survives hot reload: two copies of this module must share it.
  var __vibeProjectScope: AsyncLocalStorage<ProjectFolder> | undefined;
}

const scope = (globalThis.__vibeProjectScope ??= new AsyncLocalStorage());

/** Runs `work` in the limits of `folder`. Without limits nothing changes. */
export function withProjectFolder<T>(
  folder: ProjectFolder | undefined,
  work: () => T,
): T {
  return isConfined(folder) ? scope.run(folder, work) : work();
}

/** What the server does for itself, not because a run asked for it. */
export function outsideProjectScope<T>(work: () => T): T {
  return scope.exit(work);
}

/** The folder a call has to keep to: its own, else that of the run around it. */
export function confinedFolder(
  folder?: ProjectFolder,
): ProjectFolder | undefined {
  return isConfined(folder) ? folder : scope.getStore();
}
