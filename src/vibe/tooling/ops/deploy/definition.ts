import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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

import { opsErrorTypes } from "../fields";
import { scopedTranslation } from "../i18n";
import { OPS_DEPLOY_ALIAS } from "./constants";
import { releaseReportSchema } from "./schema";

const ReleaseWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "tooling", "ops", "deploy"],
  aliases: [OPS_DEPLOY_ALIAS],
  title: "release.title",
  titleShort: "release.title",
  description: "release.description",
  category: "devTools",
  subCategory: "serverManagement",
  tags: ["release.title"],
  icon: "activity",
  timeoutMs: 0,
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CLI_AUTH_BYPASS,
    UserRole.AI_TOOL_OFF,
    UserRole.WEB_OFF,
    UserRole.PRODUCTION_OFF,
  ],
  fields: customWidgetObject({
    render: ReleaseWidget,
    usage: { request: "data", response: true },
    children: {
      commit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "release.commit",
        description: "release.commitDescription",
        schema: z.string().trim().min(1).max(128).default("HEAD"),
      }),
      toolCommit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "release.toolCommit",
        description: "release.toolCommitDescription",
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      mode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "release.mode",
        description: "release.modeDescription",
        schema: z
          .enum([
            "verify",
            "check",
            "browserTests",
            "roll",
            "resume",
            "rollback",
          ])
          .default("verify"),
      }),
      takeover: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "release.takeover",
        description: "release.takeoverDescription",
        schema: z.boolean().default(false),
      }),
      duringMaintenance: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "release.duringMaintenance",
        description: "release.duringMaintenanceDescription",
        schema: z.string().trim().min(1).max(500).optional(),
      }),
      includes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "release.includes",
        description: "release.includesDescription",
        schema: z.string().trim().max(4000).optional(),
      }),
      excludes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "release.excludes",
        description: "release.excludesDescription",
        schema: z.string().trim().max(4000).optional(),
      }),
      newMigrations: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "release.newMigrations",
        description: "release.newMigrationsDescription",
        schema: z.coerce.number().int().min(0).default(0),
      }),
      report: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "release.title",
        schema: releaseReportSchema,
      }),
    },
  }),
  errorTypes: opsErrorTypes,
  successTypes: { title: "release.title", description: "release.description" },
  examples: {
    requests: {
      verify: {},
      check: { mode: "check", commit: "HEAD" },
      roll: { mode: "roll", includes: "a1b2c3d", newMigrations: 1 },
      rollback: { mode: "rollback" },
    },
    responses: {
      check: {
        report: {
          revision: "0123456789abcdef0123456789abcdef01234567",
          status: "checked",
        },
      },
    },
  },
});

export type ReleaseRequest = typeof POST.types.RequestOutput;
export type ReleaseResponse = typeof POST.types.ResponseOutput;
export default { POST };
