/**
 * Recover a Studio generation whose provider job finished after we gave up.
 * Admin only. The recovered file is stored like a live completion, the
 * generation turns completed in the owner's Studio history and it is free.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const RecoverMediaJobWidget = lazyWidget(() => import("./widget"));

const error = (
  name:
    | "unauthorized"
    | "forbidden"
    | "server"
    | "unknown"
    | "validation"
    | "notFound"
    | "conflict"
    | "network"
    | "unsaved",
): {
  title: typeof scopedTranslation.ScopedTranslationKey;
  description: typeof scopedTranslation.ScopedTranslationKey;
} => ({
  title: `errors.${name}.title`,
  description: `errors.${name}.description`,
});

export const recoverAttemptStateSchema = z.enum([
  "ready",
  "running",
  "failed",
  "noRetriever",
]);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "media-studio", "recover-job"],
  aliases: ["recover-media-job"],
  title: "title",
  titleShort: "action",
  description: "description",
  icon: "refresh-cw",
  category: "ai",
  subCategory: "Generation",
  tags: ["tags.studio"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_ASKS_FIRST,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  cli: { firstCliArgKey: "generationId" },
  fields: customWidgetObject({
    render: RecoverMediaJobWidget,
    usage: { request: "data", response: true },
    children: {
      generationId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.generationId.label",
        description: "fields.generationId.description",
        schema: z.uuid(),
      }),
      recovered: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.recovered.label",
        schema: z.boolean(),
      }),
      url: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.url.label",
        schema: z.string().nullable(),
      }),
      bytes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bytes.label",
        schema: z.number().int().nonnegative().nullable(),
      }),
      attempts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.attempts.label",
        schema: z.array(
          z.object({
            provider: z.string(),
            state: recoverAttemptStateSchema,
            detail: z.string().nullable(),
          }),
        ),
      }),
      generationIdEcho: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.generationId.label",
        schema: z.uuid(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: error("unauthorized"),
    [EndpointErrorTypes.FORBIDDEN]: error("forbidden"),
    [EndpointErrorTypes.SERVER_ERROR]: error("server"),
    [EndpointErrorTypes.UNKNOWN_ERROR]: error("unknown"),
    [EndpointErrorTypes.VALIDATION_FAILED]: error("validation"),
    [EndpointErrorTypes.NOT_FOUND]: error("notFound"),
    [EndpointErrorTypes.CONFLICT]: error("conflict"),
    [EndpointErrorTypes.NETWORK_ERROR]: error("network"),
    [EndpointErrorTypes.UNSAVED_CHANGES]: error("unsaved"),
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    requests: {
      default: { generationId: "82481f04-b3fb-4b25-af1a-475612d2b0f8" },
    },
    responses: {
      default: {
        generationIdEcho: "82481f04-b3fb-4b25-af1a-475612d2b0f8",
        recovered: true,
        url: "/api/en-US/vibe/agent/chat/files/example.mp4",
        bytes: 25809819,
        attempts: [{ provider: "venice-ai", state: "ready", detail: null }],
      },
    },
  },
});

export type RecoverMediaJobRequest = typeof POST.types.RequestOutput;
export type RecoverMediaJobResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
