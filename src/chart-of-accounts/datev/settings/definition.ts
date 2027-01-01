import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { objectField } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { common, companyField, exampleCompany, output } from "../fields";
import { scopedTranslation } from "../i18n";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["chart-of-accounts", "datev", "settings"],
  aliases: ["datev-settings"],
  title: "settingsTitle",
  titleShort: "settingsTitle",
  description: "settingsDescription",
  icon: "settings",
  successTypes: { title: "saved", description: "saved" },
  options: { formOptions: { persistForm: false } },
  fields: objectField({
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      consultantNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "consultantNumber",
        schema: z.number().int().min(1001).max(9_999_999).optional(),
      }),
      clientNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "clientNumber",
        schema: z.number().int().min(1).max(99_999).optional(),
      }),
      accountLength: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "accountLength",
        description: "accountLengthHint",
        schema: z.number().int().min(4).max(8).optional(),
      }),
      /** The company's accounts and where they go; the rest stays as it is. */
      accounts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "accountsTitle",
        description: "accountsHint",
        schema: z
          .array(
            z.object({
              accountId: z.uuid(),
              datevAccount: z.string().trim().max(8),
            }),
          )
          .max(500)
          .optional(),
      }),
      saved: output("saved", z.boolean()),
    },
  }),
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        consultantNumber: 29_098,
        clientNumber: 55_003,
      },
    },
    responses: { default: { saved: true } },
  },
});

export type DatevSettingsRequestOutput = typeof POST.types.RequestOutput;
export default { POST } as const;
