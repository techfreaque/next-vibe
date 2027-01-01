import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

import { scopedTranslation } from "./i18n";
import { scrubStoredFields } from "./widget";

const failure = { title: "title", description: "failed" } as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["leads", "tracking", "scrub-stored"],
  aliases: ["scrub-stored-logs"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "devTools",
  subCategory: "tasksMonitoring",
  icon: "shield",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  timeoutMs: 0,
  fields: scrubStoredFields,
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: failure,
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "complete" },
  examples: {
    requests: {
      default: { part: "errorRows", dryRun: true, scanLimit: 20_000 },
    },
    responses: {
      default: {
        preview: true,
        checked: 20_000,
        typedValues: 274,
        links: 12,
        changed: 0,
        changedMeanwhile: 0,
        failed: 0,
        stopped: null,
        nextCursor: "error_logs:00000000-0000-4000-8000-000000000001",
      },
    },
  },
});

export type ScrubStoredInput = typeof POST.types.RequestOutput;
export type ScrubStoredOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
