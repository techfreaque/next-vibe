import { z } from "zod";

import { createEndpoint } from "../../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "../../../core/definition/enums";
import { UserRole } from "../../../identity/roles/enum";
import { SETUP_STEPS } from "../../../identity/setup-state";
import { lazyWidget } from "../../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../../unified-ui/_shared/utils";
import { responseField } from "../../../unified-ui/_shared/utils-i18n";
import { scopedTranslation } from "./i18n";

const SetupWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SetupWidget })),
);

const unavailable = {
  title: "readOnly.title",
  description: "readOnly.body",
} as const;

export const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "env", "settings", "setup"],
  aliases: ["first-run-setup"],
  title: "welcome.title",
  titleShort: "welcome.start",
  description: "meta.description",
  icon: "settings",
  category: "devTools",
  subCategory: "settingsEnv",
  tags: ["welcome.start"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
  ] as const,
  fields: customWidgetObject({
    render: SetupWidget,
    usage: { response: true },
    children: {
      step: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "welcome.start",
        schema: z.enum(["installer", "welcome", ...SETUP_STEPS]),
      }),
      writable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      bootstrap: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z
          .object({ email: z.string(), password: z.string() })
          .nullable(),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z
          .object({
            email: z.string(),
            hasKeys: z.boolean(),
            claudeCode: z.boolean(),
          })
          .nullable(),
      }),
    },
  }),
  successTypes: { title: "welcome.start", description: "meta.description" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: unavailable,
    [EndpointErrorTypes.UNAUTHORIZED]: unavailable,
    [EndpointErrorTypes.FORBIDDEN]: unavailable,
    [EndpointErrorTypes.NOT_FOUND]: unavailable,
    [EndpointErrorTypes.NETWORK_ERROR]: unavailable,
    [EndpointErrorTypes.SERVER_ERROR]: unavailable,
    [EndpointErrorTypes.UNKNOWN_ERROR]: unavailable,
    [EndpointErrorTypes.UNSAVED_CHANGES]: unavailable,
    [EndpointErrorTypes.CONFLICT]: unavailable,
  },
  examples: {
    responses: {
      default: {
        step: "installer",
        writable: true,
        bootstrap: null,
        summary: null,
      },
    },
  },
});

export type SetupGetResponseOutput = typeof GET.types.ResponseOutput;

export default { GET };
