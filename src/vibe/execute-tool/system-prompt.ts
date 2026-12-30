/* eslint-disable i18next/no-literal-string */
import "server-only";

import type { SystemPromptFragment } from "../agent/ai-stream/system-prompt/types";

export const UNFULFILLED_REQUEST_INSTRUCTION =
  "**Requested sources:** Use the original files for edits and compilations. If a source is missing, ask for the file or a direct file link. Get approval before spending credits on a substitute.";

export const unfulfilledRequestFragment: SystemPromptFragment = {
  id: "unfulfilled-request",
  placement: "leading",
  priority: 72, // Right after tool-execution-control (70), before media-capabilities (75)
  build: async () => UNFULFILLED_REQUEST_INSTRUCTION,
};
