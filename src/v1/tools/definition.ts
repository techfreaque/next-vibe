/**
 * GET /v1/tools lists the media tools and ai-run with their input schemas,
 * POST /v1/tools runs one. Served at /api/<locale>/v1/tools. The list is open;
 * a call needs an API key and is charged to its account. The handler answers
 * with the raw body; the declared response is nominal.
 */

import { AI_RUN_ALIAS } from "next-vibe/agent/ai-stream/run/constants";
import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { V1_TOOL_CALL_ALIAS, V1_TOOLS_ALIAS } from "../shared/constants";
import { V1_ERROR_TYPES } from "../shared/error-types";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["v1", "tools"],
  aliases: [V1_TOOLS_ALIAS] as const,
  title: "tools.get.title",
  titleShort: "tools.get.titleShort",
  description: "tools.get.description",
  icon: "list",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.api"],
  // PUBLIC is allowed so the handler can answer unauthenticated calls with the
  // OpenAI error body; it authenticates by API key only (see api-keys/auth.ts).
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.CLI_OFF,
    UserRole.AI_TOOL_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "tools.get.title",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { response: true } as const,
    children: {
      object: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "tools.get.response.object",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: V1_ERROR_TYPES,
  successTypes: {
    title: "tools.get.success.title",
    description: "tools.get.success.description",
  },
  examples: { responses: { default: { object: "list" } } },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["v1", "tools"],
  aliases: [V1_TOOL_CALL_ALIAS] as const,
  title: "tools.post.title",
  titleShort: "tools.post.titleShort",
  description: "tools.post.description",
  icon: "wrench",
  timeoutMs: 0,
  outlivesClient: true,
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.api"],
  // PUBLIC is allowed so the handler can answer unauthenticated calls with the
  // OpenAI error body; it authenticates by API key only (see api-keys/auth.ts).
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.CLI_OFF,
    UserRole.AI_TOOL_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "tools.post.title",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true } as const,
    children: {
      tool: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "tools.post.fields.tool.label",
        description: "tools.post.fields.tool.description",
        schema: z.string().min(1),
      }),
      input: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "tools.post.fields.input.label",
        description: "tools.post.fields.input.description",
        schema: z.record(z.string(), WidgetDataSchema).default({}),
      }),
      max_credits: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "tools.post.fields.maxCredits.label",
        description: "tools.post.fields.maxCredits.description",
        schema: z.number().nonnegative().optional(),
      }),
      object: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "tools.post.response.object",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: V1_ERROR_TYPES,
  successTypes: {
    title: "tools.post.success.title",
    description: "tools.post.success.description",
  },
  examples: {
    requests: {
      default: {
        tool: IMAGE_GEN_ALIAS,
        input: { prompt: "A red kite over a wheat field" },
        max_credits: 10,
      },
      agent: {
        tool: AI_RUN_ALIAS,
        input: { prompt: "Name three uses of a paper clip." },
      },
    },
    responses: {
      default: { object: "tool.result" },
      agent: { object: "tool.result" },
    },
  },
});

const v1ToolsEndpoints = { GET, POST } as const;
export default v1ToolsEndpoints;

export type V1ToolCallRequestOutput = typeof POST.types.RequestOutput;
