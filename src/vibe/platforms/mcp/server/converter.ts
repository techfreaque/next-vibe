import "server-only";

import { z } from "zod";

import { getPreferredToolName } from "../../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import {
  enrichJsonSchemaFromFields,
  zodSchemaToJsonSchema,
} from "../../../core/definition/endpoint-to-metadata";
import { FieldUsage } from "../../../core/definition/enums";
import { addFieldDescriptions } from "../../../core/definition/field-descriptions";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { UserPermissionRoleValue } from "../../../identity/roles/enum";
import { generateSchemaForUsage } from "../../../unified-ui/_shared/utils";
import { dropEnumValues } from "../../ai/tool-json-schema";
import { Platform } from "../../platforms";
import type { MCPTool } from "../types";

interface FieldMeta {
  fieldType?: string;
  children?: Record<string, FieldMeta>;
}

const FieldMetaSchema: z.ZodType<FieldMeta> = z.lazy(() =>
  z.object({
    fieldType: z.string().optional(),
    children: z.record(z.string(), FieldMetaSchema).optional(),
  }),
);

const McpInputSchemaValidator = z.custom<MCPTool["inputSchema"]>(
  (v) => v !== null && typeof v === "object" && !Array.isArray(v),
);

/**
 * Generate input schema from endpoint fields (descriptions are added to the
 * JSON Schema by addFieldDescriptions). Combines RequestData and
 * RequestUrlParams for MCP tools
 */
function generateInputSchema(
  endpoint: CreateApiEndpointAny,
  userRoles: readonly (typeof UserPermissionRoleValue)[],
  platform: Platform,
): z.ZodObject<Record<string, z.ZodTypeAny>> {
  if (!endpoint.fields) {
    return z.object({});
  }

  try {
    // Combine request data and URL params
    // The platform leaves out the fields hidden on it
    const requestDataSchema: z.ZodTypeAny = generateSchemaForUsage(
      endpoint.fields,
      FieldUsage.RequestData,
      userRoles,
      platform,
    );

    const urlPathParamsSchema: z.ZodTypeAny = generateSchemaForUsage(
      endpoint.fields,
      FieldUsage.RequestUrlParams,
      userRoles,
      platform,
    );

    const combinedShape: { [key: string]: z.ZodTypeAny } = {};

    if (requestDataSchema instanceof z.ZodObject) {
      Object.assign(combinedShape, requestDataSchema.shape);
    }

    if (urlPathParamsSchema instanceof z.ZodObject) {
      Object.assign(combinedShape, urlPathParamsSchema.shape);
    }

    if (Object.keys(combinedShape).length === 0) {
      return z.object({});
    }
    return z.object(combinedShape);
  } catch {
    return z.object({});
  }
}

/**
 * Convert endpoint to MCP tool format
 * Uses shared zodSchemaToJsonSchema for consistent schema conversion
 */
export function endpointToMCPTool(
  endpoint: CreateApiEndpointAny,
  locale: CountryLanguage,
  userRoles: readonly (typeof UserPermissionRoleValue)[],
  /** Model / voice ids no configured provider can serve: left out of enums. */
  unavailableModelIds: ReadonlySet<string>,
  /** Whose fields the schema shows: an API caller sees more than an agent. */
  platform: Platform = Platform.MCP,
): MCPTool {
  const toolName = getPreferredToolName(endpoint);

  // Translate description - use description or title
  const scoped = endpoint.scopedTranslation.scopedT(locale);
  const descriptionKey = endpoint.description || endpoint.title;
  const translatedDescription = descriptionKey ? scoped.t(descriptionKey) : "";

  // Append credit cost if > 0
  const creditSuffix =
    endpoint.credits && endpoint.credits > 0
      ? ` [Cost: ${endpoint.credits} credits]`
      : "";

  // Compact description - just the translated text, no verbose paths
  const description = (translatedDescription || toolName) + creditSuffix;

  // Generate Zod schema from endpoint fields
  const zodSchema = generateInputSchema(endpoint, userRoles, platform);

  // Convert to JSON Schema using shared utility
  // z.toJSONSchema handles transforms; field descriptions are added below
  const parsedSchema = McpInputSchemaValidator.safeParse(
    zodSchemaToJsonSchema(zodSchema),
  );
  const jsonSchema: MCPTool["inputSchema"] = parsedSchema.success
    ? parsedSchema.data
    : { type: "object", properties: {} };
  dropEnumValues(jsonSchema, unavailableModelIds);
  addFieldDescriptions(jsonSchema, endpoint.fields, (key) => scoped.t(key));

  // Enrich with fieldType metadata for accurate types (int vs number, uuid format, etc.)
  const topLevelFields: Record<string, { fieldType?: string }> = {};
  const parsedRootFields = FieldMetaSchema.safeParse(endpoint.fields);
  if (parsedRootFields.success && parsedRootFields.data.children) {
    for (const [key, field] of Object.entries(parsedRootFields.data.children)) {
      if (field.fieldType) {
        topLevelFields[key] = { fieldType: field.fieldType };
      }
    }
  }
  enrichJsonSchemaFromFields(jsonSchema, topLevelFields);

  return {
    name: toolName,
    description,
    inputSchema: jsonSchema,
  };
}
