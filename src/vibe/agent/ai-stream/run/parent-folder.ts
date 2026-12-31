import "server-only";

import { realpathSync } from "node:fs";
import { resolve } from "node:path";

import {
  isConfined,
  NATIVE_SANDBOX_MODES,
  type ProjectFolder,
} from "../providers/native-agent/options/schema";
import { isPathWithinRoot } from "../providers/native-agent/workspace";
import type { AiStreamRunPostRequestOutput } from "./definition";

/** Links are followed first: one may lead out of the folder. */
function inside(folder: ProjectFolder, path: string): string | null {
  try {
    const real = realpathSync(resolve(folder.path, path));
    return isPathWithinRoot(real, folder.path) ? real : null;
  } catch {
    return null;
  }
}

/**
 * An agent hands on no more than it has: a child of one that keeps to a folder
 * starts there with the same access, or with less. Both are always named, so
 * that they win over what the child's favorite or earlier chat says. Null: the
 * request wants more.
 */
export function withinParentFolder(
  data: AiStreamRunPostRequestOutput,
  parent: ProjectFolder | undefined,
): AiStreamRunPostRequestOutput | null {
  if (!isConfined(parent)) {
    return data;
  }
  const cwd = inside(parent, data.cwd ?? "");
  const promptFile = data.promptFile && inside(parent, data.promptFile);
  const sandbox = data.sandbox ?? parent.sandbox;
  return cwd === null ||
    promptFile === null ||
    // A terminal window belongs to the person and has no such limits.
    data.interactiveMode ||
    NATIVE_SANDBOX_MODES.indexOf(sandbox) >
      NATIVE_SANDBOX_MODES.indexOf(parent.sandbox)
    ? null
    : { ...data, cwd, sandbox, promptFile };
}
