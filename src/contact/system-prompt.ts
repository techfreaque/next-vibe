/* eslint-disable i18next/no-literal-string */
import "server-only";

import { promptToolFilter } from "next-vibe/agent/ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "next-vibe/agent/ai-stream/system-prompt/types";

import { CONTACT_FORM_ALIAS } from "./constants";
import {
  SUPPORT_TICKET_ALIAS,
  SUPPORT_TICKET_REPLY_ALIAS,
  SUPPORT_TICKETS_ALIAS,
} from "./tickets/constants";

// ─── Fragment ──────────────────────────────────────────────────────────────────

export const contactFragment: SystemPromptFragment = {
  id: "contact",
  placement: "leading",
  priority: 500,
  build: async (params) => {
    const mayCall = await promptToolFilter(params);
    if (!mayCall(CONTACT_FORM_ALIAS)) {
      return null;
    }
    const emailNote = params.user.isPublic
      ? "User not logged in - submit without email if not provided. Never ask for it."
      : "User is logged in - leave email field empty.";

    return `## Contact Support
Tool: \`${CONTACT_FORM_ALIAS}\` - use for bugs, billing, complaints, or anything needing a human.
Show what will be sent and get the user's confirmation before submitting. Submit after completing the other work in the turn.
If the user has a screenshot or file for the report, put it in \`attachments\` (its name from this chat). Never say a file was sent when it is not in that field.
Every submission becomes a ticket (T-number). Support's replies: \`${SUPPORT_TICKETS_ALIAS}\` (list with status and latest reply), \`${SUPPORT_TICKET_ALIAS}\` (one ticket's conversation); add to a ticket with \`${SUPPORT_TICKET_REPLY_ALIAS}\` instead of a new submission.
If user seems frustrated or stuck, offer: "Want me to ping our support team?"
${emailNote}`;
  },
};
