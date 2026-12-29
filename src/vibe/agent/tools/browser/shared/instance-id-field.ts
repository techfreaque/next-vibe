/**
 * Shared instanceId request field for browser tools.
 *
 * Tabs belong to the agent that opened them (see `tabs.ts`), so nobody needs
 * this field to stay clear of other agents. It names an extra session inside
 * one agent, for example one per sub-agent that shares its parent's process.
 */

import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { Platform } from "next-vibe/platforms/platforms";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

export const browserInstanceIdField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "shared.instanceId.label",
  description: "shared.instanceId.description",
  placeholder: "shared.instanceId.placeholder",
  columns: 12,
  schema: z
    .string()
    .optional()
    .describe(
      "Browser session ID. Each unique ID gets its own isolated tab. Leave empty to use the default session.",
    ),
  hiddenForPlatforms: [
    Platform.REMOTE_SKILL,
    Platform.TRPC,
    Platform.NEXT_PAGE,
    Platform.CRON,
    Platform.ELECTRON,
    Platform.FRAME,
  ],
});
