import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import type { TextWidgetConfig } from "next-vibe/unified-ui/widgets/display-only/text/types";
import type { BooleanFieldWidgetConfig } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/types";
import type { TextFieldWidgetConfig } from "next-vibe/unified-ui/widgets/form-fields/text-field/types";
import { z } from "zod";

import { WaveOutcome } from "./enum";
import { type DispatchKey, scopedTranslation } from "./i18n";

export const dispatchRoles = [
  UserRole.ADMIN,
  UserRole.WEB_OFF,
  UserRole.AI_TOOL_OFF,
  UserRole.MCP_OFF,
] as const;

type RequestUsage = { request: "data"; response?: never };
type ResponseUsage = { request?: never; response: true };

export function quantity(
  label: DispatchKey,
): TextWidgetConfig<DispatchKey, z.ZodNumber, ResponseUsage, "primitive"> {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema: z.number().int().min(0),
  });
}

export function previewToggle(
  label: DispatchKey,
): BooleanFieldWidgetConfig<
  DispatchKey,
  z.ZodDefault<z.ZodBoolean>,
  RequestUsage
> {
  return requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label,
    schema: z.boolean().default(false),
  });
}

export function optionalText(label: DispatchKey): TextFieldWidgetConfig<
  DispatchKey,
  z.ZodOptional<z.ZodString>,
  RequestUsage
> & {
  fieldType: FieldDataType.TEXT;
} {
  return requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label,
    schema: z.string().trim().min(1).max(4000).optional(),
  });
}

export const waveFields = {
  source: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.source",
    schema: z.string().trim().min(1).max(160),
  }),
  skip: optionalText("fields.skip"),
  execute: previewToggle("fields.execute"),
  result: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "fields.result",
    schema: z.enum(WaveOutcome),
  }),
  queued: quantity("fields.queued"),
  ready: quantity("fields.ready"),
  skipped: quantity("fields.skipped"),
  sent: quantity("fields.sent"),
  held: quantity("fields.held"),
  deferred: quantity("fields.deferred"),
  sentCopyFailures: quantity("fields.sentCopyFailures"),
  crmFailures: quantity("fields.crmFailures"),
};

export const waveExample = {
  result: WaveOutcome.complete,
  queued: 3,
  ready: 2,
  skipped: 1,
  sent: 0,
  held: 0,
  deferred: 0,
  sentCopyFailures: 0,
  crmFailures: 0,
};
