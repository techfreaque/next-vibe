import { expect, test } from "bun:test";
import { z } from "zod";

import { WidgetType } from "../../../../core/definition/enums";
import {
  isAdminAdvancedField,
  shouldKeepAdvancedFieldOpen,
} from "./advanced-field-schema";

test("only explicitly marked optional, editable body fields can be collapsed", () => {
  const optional = z.string().optional().meta({ adminAdvanced: true });
  const field = {
    type: WidgetType.FORM_FIELD,
    usage: { request: "data" },
    schema: optional,
  } satisfies Parameters<typeof isAdminAdvancedField>[0];

  expect(isAdminAdvancedField(field)).toBe(true);
  expect(isAdminAdvancedField({ ...field, schema: z.string().optional() })).toBe(false);
  expect(
    isAdminAdvancedField({
      ...field,
      schema: z.string().meta({ adminAdvanced: true }),
    }),
  ).toBe(false);
  expect(
    isAdminAdvancedField({
      ...field,
      schema: z.string().default("fallback").meta({ adminAdvanced: true }),
    }),
  ).toBe(false);
  expect(isAdminAdvancedField({ ...field, usage: { request: "urlPathParams" } })).toBe(false);
  expect(isAdminAdvancedField({ ...field, required: true })).toBe(false);
  expect(isAdminAdvancedField({ ...field, disabled: true })).toBe(false);
  expect(isAdminAdvancedField({ ...field, readonly: true })).toBe(false);
  expect(isAdminAdvancedField({ ...field, inline: true })).toBe(false);
});

test("cleared advanced fields can collapse and errors or populated values stay visible", () => {
  for (const value of [undefined, null, "", []]) {
    expect(shouldKeepAdvancedFieldOpen(value, false)).toBe(false);
    expect(shouldKeepAdvancedFieldOpen(value, true)).toBe(true);
  }
  for (const value of ["restored", 0, false, ["selected"]]) {
    expect(shouldKeepAdvancedFieldOpen(value, false)).toBe(true);
  }
});
