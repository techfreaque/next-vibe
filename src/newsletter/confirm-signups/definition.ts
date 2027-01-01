/**
 * Confirms the newsletter for people who ticked it at signup, confirmed their
 * address with the code and never clicked the second mail. Sends nothing.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

import { scopedTranslation } from "./i18n";
import { confirmSignupsFields } from "./widget";

const failure = { title: "title", description: "failed" } as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["newsletter", "confirm-signups"],
  aliases: ["newsletter-confirm-signups"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "Subscriptions",
  icon: "user-check",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  timeoutMs: 0,
  fields: confirmSignupsFields,
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: failure,
    [EndpointErrorTypes.CONFLICT]: { title: "title", description: "otherRun" },
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "complete" },
  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        preview: true,
        run: null,
        found: 120,
        changed: 0,
        heldWave: 8,
        heldBanned: 1,
        heldSuppressed: 2,
        heldUndeliverable: 3,
        heldOtherAddress: 1,
      },
    },
  },
});

export type ConfirmSignupsInput = typeof POST.types.RequestOutput;
export type ConfirmSignupsOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
