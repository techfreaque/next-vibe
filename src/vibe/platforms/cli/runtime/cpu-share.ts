import { GENERATE_ALIASES } from "../../../core/generators/constants";
import type { CpuShare } from "../../../core/utils/cpu-share";
import { cliCommand, isDevCommandWord } from "../../../env/detect";
import { BUILDER_ALIAS } from "../../../tooling/builder/constants";
import {
  VIBE_CHECK_ALIAS,
  VIBE_CHECK_ALIAS_SHORT,
} from "../../../tooling/check/constants";
import { IMAGE_PUSH_ALIAS } from "../../../tooling/image-push/constants";
import { VIBE_DEPS_ALIAS } from "../../../tooling/vibe-deps/constants";
import { BUILD_ALIAS, BUILD_SERVER_ALIAS } from "../../web/build/constants";

/** Commands that use every core for minutes while somebody works beside them. */
const WORK_COMMANDS: ReadonlySet<string> = new Set([
  ...GENERATE_ALIASES,
  BUILDER_ALIAS,
  BUILD_ALIAS,
  BUILD_SERVER_ALIAS,
  IMAGE_PUSH_ALIAS,
  VIBE_CHECK_ALIAS,
  VIBE_CHECK_ALIAS_SHORT,
  VIBE_DEPS_ALIAS,
]);

/** The share of the processor a command line gets, if not its caller's. */
export function cpuShareOf(argv: readonly string[]): CpuShare | undefined {
  const command = cliCommand(argv);
  if (isDevCommandWord(command)) {
    return "server";
  }
  return command !== undefined && WORK_COMMANDS.has(command)
    ? "work"
    : undefined;
}
