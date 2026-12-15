/**
 * POST /v1/embeddings - OpenAI-compatible text embeddings. Served at
 * /api/<locale>/v1/embeddings, authenticated by API key only. The handler
 * answers with the raw OpenAI body ({object:"list",data:[...],usage}); the
 * declared response is nominal.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import {
  V1_EMBEDDINGS_ALIAS,
  V1_MAX_EMBEDDING_INPUTS,
} from "../shared/constants";
import { V1_ERROR_TYPES } from "../shared/error-types";
import { V1_DEFAULT_EMBEDDING_MODEL_ID } from "./models";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["v1", "embeddings"],
  aliases: [V1_EMBEDDINGS_ALIAS] as const,
  title: "embeddings.post.title",
  titleShort: "embeddings.post.titleShort",
  description: "embeddings.post.description",
  icon: "layers",
  outlivesClient: true,
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.api"],
  // PUBLIC is allowed so the handler can answer unauthenticated calls with the
  // OpenAI 401 body; it authenticates by API key only (see api-keys/auth.ts).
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
    title: "embeddings.post.title",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true } as const,
    children: {
      model: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "embeddings.post.fields.model.label",
        description: "embeddings.post.fields.model.description",
        schema: z.string().min(1),
      }),
      input: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "embeddings.post.fields.input.label",
        description: "embeddings.post.fields.input.description",
        schema: z.union([
          z.string().min(1),
          z.array(z.string().min(1)).min(1).max(V1_MAX_EMBEDDING_INPUTS),
        ]),
      }),
      dimensions: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "embeddings.post.fields.dimensions.label",
        description: "embeddings.post.fields.dimensions.description",
        schema: z.number().int().positive().optional(),
      }),
      encoding_format: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "embeddings.post.fields.encodingFormat.label",
        description: "embeddings.post.fields.encodingFormat.description",
        schema: z.enum(["float", "base64"]).optional(),
      }),
      user: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "embeddings.post.fields.user.label",
        description: "embeddings.post.fields.user.description",
        schema: z.string().optional(),
      }),
      object: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "embeddings.post.response.object",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: V1_ERROR_TYPES,
  successTypes: {
    title: "embeddings.post.success.title",
    description: "embeddings.post.success.description",
  },
  examples: {
    requests: {
      default: {
        model: V1_DEFAULT_EMBEDDING_MODEL_ID,
        input: ["Uncensored models answer the question.", "No refusals."],
      },
    },
    responses: { default: { object: "list" } },
  },
});

const v1EmbeddingsEndpoints = { POST } as const;
export default v1EmbeddingsEndpoints;

export type V1EmbeddingsPostRequestOutput = typeof POST.types.RequestOutput;
