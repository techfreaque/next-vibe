import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods } from "next-vibe/core/definition/enums";

import { budgetStatusMeta } from "../../shared/status-fields";

export default createEndpoint({
  ...budgetStatusMeta,
  path: ["finance", "budgets", "manage", "[id]", "archive"],
  method: Methods.POST,
  aliases: ["finance-budget-archive"],
  title: "widget.archiveBtn",
  titleShort: "widget.archiveBtn",
  icon: "archive",
  examples: {
    requests: {
      default: { companyId: "00000000-0000-4000-8000-000000000001" },
    },
    urlPathParams: { default: { id: "00000000-0000-4000-8000-000000000301" } },
    responses: { default: { status: "ARCHIVED" } },
  },
});
