import { z } from "zod";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { FieldUsage } from "../../core/definition/enums";
import type { filterUserPermissionRoles } from "../../identity/roles/enum";
import { generateSchemaForUsage } from "../../unified-ui/_shared/utils";
import { Platform } from "../platforms";

/**
 * Generate Zod input schema from endpoint fields
 * Combines RequestData and RequestUrlParams for AI tools
 * @param userRoles - Caller roles for field-level visibility enforcement
 */
export function generateInputSchema(
  endpoint: CreateApiEndpointAny,
  userRoles: ReturnType<typeof filterUserPermissionRoles>,
): z.ZodObject<Record<string, z.ZodTypeAny>> {
  if (!endpoint.fields) {
    return z.object({});
  }

  try {
    // Combine request data and URL params
    // Pass Platform.AI so fields with hiddenForPlatforms including AI are excluded
    const requestDataSchema: z.ZodType = generateSchemaForUsage(
      endpoint.fields,
      FieldUsage.RequestData,
      userRoles,
      Platform.AI,
    );

    const urlPathParamsSchema: z.ZodType = generateSchemaForUsage(
      endpoint.fields,
      FieldUsage.RequestUrlParams,
      userRoles,
      Platform.AI,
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
