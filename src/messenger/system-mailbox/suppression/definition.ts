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
  backButton,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { systemMailboxErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";

const SuppressionImportWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "system-mailbox", "suppression"],
  aliases: ["mail-suppression-import"] as const,
  title: "ops.suppression.title",
  titleShort: "ops.suppression.title",
  description: "ops.suppression.description",
  category: "messenger",
  subCategory: "Providers",
  icon: "shield",
  tags: ["tag"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_ASKS_FIRST,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  fields: customWidgetObject({
    render: SuppressionImportWidget,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),
      // The token field name redacts malformed values in framework diagnostics.
      ruleTokens: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "ops.suppression.digests",
        description: "ops.suppression.digestDescription",
        schema: z
          .array(
            z
              .string()
              .length(64)
              .regex(/^[0-9a-f]+$/),
          )
          .min(1)
          .max(4096),
      }),
      accepted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.suppression.accepted",
        schema: z.number().int().positive(),
      }),
      added: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.suppression.added",
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes: systemMailboxErrorTypes,
  successTypes: {
    title: "ops.suppression.done",
    description: "ops.suppression.doneDescription",
  },
  examples: {
    requests: {
      default: {
        ruleTokens: [
          "a379a6f6eeafb9a55e378c118034e2751e682fab9f2d30ab13d2125586ce1947",
        ],
      },
    },
    responses: { default: { accepted: 1, added: 1 } },
  },
});

export type SuppressionImportResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
