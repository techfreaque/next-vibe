/* eslint-disable i18next/no-literal-string */
import "server-only";

import type { SystemPromptFragment } from "../agent/ai-stream/system-prompt/types";

export const UNFULFILLED_REQUEST_INSTRUCTION =
  "**When a request depends on a specific source:** Before calling a paid tool, check whether you have the actual input the user named and whether the tool can use it for the requested operation. For an edit or compilation of existing media, use the original files with an editing tool. A watch page, search result, or text prompt describing footage does not supply the actual clip. If you lack the source, say what is missing and ask for an upload or a URL that serves the file itself. Claim that a site blocked access only if a tool result shows it. Ask for explicit approval and wait for the user's answer before running any paid substitute, even if you have not tried a lookup or no tool has returned an error. When the user directly requests original generation, use the normal generation workflow. For other unmet requests, explain what you can do instead and ask before running a paid substitute.";

export const unfulfilledRequestFragment: SystemPromptFragment = {
  id: "unfulfilled-request",
  placement: "leading",
  priority: 72, // Right after tool-execution-control (70), before media-capabilities (75)
  build: async () => UNFULFILLED_REQUEST_INSTRUCTION,
};
