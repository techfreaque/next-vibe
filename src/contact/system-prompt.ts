/* eslint-disable i18next/no-literal-string */
import "server-only";

import type { SystemPromptFragment } from "next-vibe/agent/ai-stream/system-prompt/types";

import { CONTACT_FORM_ALIAS } from "./constants";

// ─── Fragment ──────────────────────────────────────────────────────────────────

export const contactFragment: SystemPromptFragment = {
  id: "contact",
  placement: "leading",
  priority: 500,
  build: async (params) => {
    const emailNote = params.user.isPublic
      ? "User not logged in - submit without email if not provided. Never ask for it."
      : "User is logged in - leave email field empty.";

    return `## Contact Support
Tool: \`${CONTACT_FORM_ALIAS}\` - use for bugs, billing, complaints, or anything needing a human.
Show what will be sent and get the user's confirmation before submitting. Submit after completing the other work in the turn.
If user seems frustrated or stuck, offer: "Want me to ping our support team?"
${emailNote}`;
  },
};
