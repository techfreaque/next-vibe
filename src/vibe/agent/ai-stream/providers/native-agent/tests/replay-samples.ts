import { constants, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import {
  cacheDir,
  fileStem,
  resolveInstanceName,
} from "../../../testing/fetch-cache";

export type NativeReplayName =
  | "native-claude-turn"
  | "native-claude-continuation"
  | "native-codex-continuation"
  | "native-agy-continuation"
  | "native-model-switch";

const recordings: Record<NativeReplayName, readonly string[]> = {
  "native-claude-turn": ["claude-claude-haiku-5-5"],
  "native-claude-continuation": Array<string>(3).fill(
    "claude-claude-haiku-5-5",
  ),
  "native-codex-continuation": Array<string>(2).fill("codex-gpt-6-2-sol"),
  "native-agy-continuation": Array<string>(2).fill("agy-gemini-4-neon-high"),
  "native-model-switch": [
    "claude-claude-haiku-5-5",
    "z-ai-glm-5-3-flash",
    "z-ai-glm-5-3-flash",
    "claude-claude-haiku-5-5",
    "codex-gpt-6-2-sol",
    "z-ai-glm-5-3-flash",
  ],
};

/** Keep one public recording. The replay engine includes the instance role in
 * its lookup, so give each test a private prefix with the local role's stems. */
export async function nativeReplayPrefix(
  name: NativeReplayName,
  cleanups: Array<() => Promise<void>>,
): Promise<string> {
  const instance = await resolveInstanceName();
  const key = `native-replay-${crypto.randomUUID()}`;
  const dir = cacheDir(key);
  mkdirSync(dir, { recursive: false });
  const copies: string[] = [];
  cleanups.push(async () => {
    if (copies.length) {
      await Bun.spawn([
        "find",
        ...copies,
        "-maxdepth",
        "0",
        "-type",
        "f",
        "-delete",
      ]).exited;
    }
    await Bun.spawn([
      "find",
      dir,
      "-maxdepth",
      "0",
      "-type",
      "d",
      "-empty",
      "-delete",
    ]).exited;
  });
  for (const [index, model] of recordings[name].entries()) {
    const source = join(
      cacheDir(name),
      `${fileStem("atlas", model, index + 1)}-res.json`,
    );
    const copy = join(dir, `${fileStem(instance, model, index + 1)}-res.json`);
    copyFileSync(source, copy, constants.COPYFILE_EXCL);
    copies.push(copy);
  }
  return key;
}
