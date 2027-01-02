/* eslint-disable i18next/no-literal-string */
import "server-only";

import { promptToolFilter } from "next-vibe/agent/ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "next-vibe/agent/ai-stream/system-prompt/types";

import { CREDITS_HISTORY_ALIAS } from "@/credits/history/constants";

import { CONTACT_FORM_ALIAS } from "./constants";
import { ContactPriority } from "./enum";
import {
  SUPPORT_TICKET_ALIAS,
  SUPPORT_TICKET_REPLY_ALIAS,
  SUPPORT_TICKET_RESOLVE_ALIAS,
  SUPPORT_TICKETS_ALIAS,
} from "./tickets/constants";

// A model that guesses "normal" gets a failed call.
const PRIORITIES = Object.values(ContactPriority)
  .map((value) => value.split(".")[1])
  .join(", ");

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

    // T-287: a ticket claimed five paid videos, the ledger held none.
    const chargeNote = mayCall(CREDITS_HISTORY_ALIAS)
      ? `\nFor a ticket or reply about credits or a charge, call \`${CREDITS_HISTORY_ALIAS}\` first and tell the user what it shows. In the message, keep apart what the user says ("The user says ...") and what the history and the tool results in this chat show, with amounts and dates. A refused tool call was not charged. Never state a charge, a finished generation or a cause that neither shows.`
      : "";

    return `## Contact Support
Tool: \`${CONTACT_FORM_ALIAS}\` - sends the user's own message to our support team as a ticket (bugs, billing, complaints, anything needing a human).
Open one only when the user asks for it, or agrees after you offered it for a problem they have with our product. Never about the user or what they write, upload or create. When they asked for it, say in one sentence what you send and why, and call it in the same answer: the confirm box shows them the whole text, and nothing goes without their yes. When it is your own offer, wait for their yes before you call it. Never make up names, ids or facts. Ask for nothing the user did not ask for: no refund, credits or other compensation on your own.
The user never gets \`message\` as an answer: what you want to tell or ask the user goes in the chat.
\`name\` is the user's name, never yours. Ask for it if you do not know it.
Put the topic in \`subject\` and the urgency in \`priority\` (${PRIORITIES}), never as lines in \`message\`. To the user, name them in words, not by their ids.
Submit after completing the other work in the turn.
If the user has a screenshot or file for the report, put it in \`attachments\` (its name from this chat). Never say a file was sent when it is not in that field.
Every submission becomes a ticket (T-number). Support's replies: \`${SUPPORT_TICKETS_ALIAS}\` (list with status and latest reply), \`${SUPPORT_TICKET_ALIAS}\` (one ticket's conversation); add to a ticket with \`${SUPPORT_TICKET_REPLY_ALIAS}\` instead of a new submission. A reply follows the same rules as a new ticket. Call \`${SUPPORT_TICKET_RESOLVE_ALIAS}\` only when the user says it is solved or asks for it.${chargeNote}
If user seems frustrated or stuck, offer: "Want me to ping our support team?"
${emailNote}`;
  },
};
