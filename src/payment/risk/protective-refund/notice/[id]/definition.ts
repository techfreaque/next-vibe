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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { NoticeProblem, NoticeProblemDB } from "../enum";
import { scopedTranslation } from "../i18n";
import { noticeErrorTypes } from "./shared/errors";

const NoticeWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RefundNoticeRecordWidget })),
);
const exampleCaseId = "00000000-0000-4000-8000-000000000001";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "risk", "protective-refund", "notice", "[id]"],
  aliases: ["payment-refund-notice"],
  title: "settle.caseId",
  titleShort: "settle.caseId",
  description: "list.description",
  category: "payments",
  icon: "mail",
  tags: ["list.title"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  admin: { role: "destination" },
  ui: { kind: "record", recordOf: "refund-notice", scope: "platform" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: NoticeWidget,
    usage: { request: "urlPathParams", response: true },
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "settle.caseId",
        schema: z.uuid(),
        hidden: true,
      }),
      caseId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settle.caseId",
        schema: z.uuid(),
      }),
      reason: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.reason",
        schema: z.enum(NoticeProblemDB),
      }),
      since: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.since",
        fieldType: FieldDataType.DATE,
        schema: z.iso.datetime(),
      }),
    },
  }),
  errorTypes: noticeErrorTypes,
  successTypes: { title: "settle.caseId", description: "list.description" },
  examples: {
    urlPathParams: { default: { id: exampleCaseId } },
    responses: {
      default: {
        caseId: exampleCaseId,
        reason: NoticeProblem.BOUNCED,
        since: "2026-01-02T10:00:00.000Z",
      },
    },
  },
});

export default { GET };
