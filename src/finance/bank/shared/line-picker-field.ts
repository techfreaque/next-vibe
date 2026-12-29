import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { z } from "zod";

export const bankLinePickerField = {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.line",
  schema: z.uuid(),
  listEndpoint: async () => (await import("../list/definition")).default.GET,
  labelField: "name",
} as const;
