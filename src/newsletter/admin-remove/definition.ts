import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

import { scopedTranslation } from "./i18n";
import { removeSubscriptionFields } from "./widget";

const failure = {
  title: "title",
  description: "failed",
} as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["newsletter", "admin-remove"],
  aliases: ["newsletter-admin-remove"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "Subscriptions",
  icon: "bell-off",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  cli: { firstCliArgKey: "subscriptionId" },
  fields: removeSubscriptionFields,
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: { title: "title", description: "missing" },
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "complete" },
  examples: {
    requests: {
      default: {
        subscriptionId: "00000000-0000-4000-8000-000000000001",
        dryRun: true,
      },
    },
    responses: {
      default: { preview: true, wouldRemove: true, removed: false },
    },
  },
});

export type AdminRemoveInput = typeof POST.types.RequestOutput;
export type AdminRemoveOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
