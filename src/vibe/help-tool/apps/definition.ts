import { z } from "zod";

import { iconSchema } from "../../core/definition/common.schema";
import { createEndpoint } from "../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "../../core/definition/enums";
import { installationModuleIds } from "../../core/installation-modules/catalog";
import modulesEndpoints from "../../core/installation-modules/definition";
import { UserRole } from "../../identity/roles/enum";
import { lazyWidget } from "../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../unified-ui/_shared/utils";
import { responseField } from "../../unified-ui/_shared/utils-i18n";
import { APPS_ALIAS } from "./constants";
import { appCardGroups, appStates } from "./enum";
import { scopedTranslation } from "./i18n";

const AppsWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AppsWidget })),
);

const moduleId = z.enum(installationModuleIds);

const appCardSchema = z.object({
  /** Key of the app, or `module-<id>` for a module without an app. */
  key: z.string(),
  name: z.string(),
  line: z.string(),
  icon: iconSchema,
  group: z.enum(appCardGroups),
  state: z.enum(appStates),
  /** Address after the locale. A module without an app has none. */
  path: z.string().optional(),
  /** What its menus list. */
  pages: z.array(z.string()),
  /** What an administrator can switch off for everyone. */
  module: moduleId.optional(),
});

export type AppCard = z.infer<typeof appCardSchema>;

const failed = { title: "unavailable", description: "error" } as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "help-tool", "apps"],
  aliases: [APPS_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  icon: "grid-3x3",
  category: "accountSettings",
  tags: ["title"],
  ui: { kind: "dashboard", scope: "self" },
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
  ],
  fields: customWidgetObject({
    render: AppsWidget,
    usage: { response: true },
    children: {
      apps: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.array(appCardSchema),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      /** Only for administrators. */
      modules: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: modulesEndpoints.GET.responseSchema.optional(),
      }),
    },
  }),
  successTypes: { title: "title", description: "description" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: failed,
    [EndpointErrorTypes.NETWORK_ERROR]: failed,
    [EndpointErrorTypes.UNAUTHORIZED]: failed,
    [EndpointErrorTypes.FORBIDDEN]: failed,
    [EndpointErrorTypes.NOT_FOUND]: failed,
    [EndpointErrorTypes.SERVER_ERROR]: failed,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failed,
    [EndpointErrorTypes.CONFLICT]: failed,
  },
  examples: {
    responses: {
      default: {
        apps: [
          {
            key: "projects",
            name: "Projects",
            line: "Plan projects and track time.",
            icon: "briefcase",
            group: "operations",
            state: "mine",
            path: "/tools/projects?app=projects",
            pages: ["Projects", "Tasks", "Timesheets"],
            module: "projects",
          },
        ],
      },
    },
  },
});

const appsEndpoints = { GET } as const;
export default appsEndpoints;

export type AppsResponse = typeof GET.types.ResponseOutput;
