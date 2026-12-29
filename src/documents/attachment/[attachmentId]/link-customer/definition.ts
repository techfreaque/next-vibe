import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { AttachmentRecordType } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  ATTACHMENT_EXAMPLE_IDS,
  attachmentAllowedRoles,
  attachmentErrorTypes,
  attachmentRecordPickers,
  companyIdField,
} from "../../shared/definition-shared";

const LinkCustomerWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LinkCustomerWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["documents", "attachment", "[attachmentId]", "link-customer"],
  aliases: ["attachment-link-customer"],
  title: "linkCustomer.title",
  titleShort: "linkCustomer.title",
  description: "linkCustomer.description",
  category: "documents",
  icon: "user",
  tags: ["tags.documents", "tags.attachments"],
  allowedRoles: attachmentAllowedRoles,
  ui: { kind: "action", recordOf: "attachment", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshAttachments } = await import("../../shared/cache");
        await refreshAttachments(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: LinkCustomerWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      attachmentId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.attachmentId.label",
        schema: z.uuid(),
      }),
      companyId: { ...companyIdField, hidden: true },
      recordId: attachmentRecordPickers[AttachmentRecordType.CONTACT],
      filename: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.filename",
        schema: z.string(),
      }),
      customerName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: AttachmentRecordType.CONTACT,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: attachmentErrorTypes,
  successTypes: {
    title: "linkCustomer.title",
    description: "linkCustomer.description",
  },
  examples: {
    urlPathParams: {
      default: { attachmentId: ATTACHMENT_EXAMPLE_IDS.attachment },
    },
    requests: {
      default: {
        companyId: ATTACHMENT_EXAMPLE_IDS.company,
        recordId: ATTACHMENT_EXAMPLE_IDS.record,
      },
    },
    responses: {
      default: {
        filename: "signed-order.pdf",
        customerName: "Example Customer",
      },
    },
  },
});

export type LinkCustomerRequest = typeof POST.types.RequestOutput;
export type LinkCustomerResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
