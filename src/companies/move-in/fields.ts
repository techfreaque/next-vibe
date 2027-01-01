import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import { MOVE_IN_SOURCES, MOVE_IN_STATUSES, MoveInKindDB } from "./enum";
import { scopedTranslation } from "./i18n";

export const reportSchema = z.object({
  source: z.enum(MOVE_IN_SOURCES),
  rows: z.array(
    z.object({
      line: z.number().int(),
      name: z.string(),
      status: z.enum(MOVE_IN_STATUSES),
      /** Why a row is left out, in the reader's language. */
      message: z.string().nullable(),
    }),
  ),
  ignored: z.array(z.string()),
  ready: z.number().int(),
  created: z.number().int(),
  exists: z.number().int(),
  errors: z.number().int(),
});
export type MoveInReport = z.infer<typeof reportSchema>;

export const batchSchema = z.object({
  id: z.uuid(),
  kind: z.enum(MoveInKindDB),
  fileName: z.string(),
  count: z.number().int(),
  createdAt: z.string(),
  undone: z.boolean(),
});

export const common = {
  scopedTranslation,
  category: "companies",
  tags: ["title"] as ["title"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.file",
      description: "errors.file",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound",
      description: "errors.notFound",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict",
      description: "errors.conflict",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.file",
      description: "errors.file",
    },
  },
} as const;
