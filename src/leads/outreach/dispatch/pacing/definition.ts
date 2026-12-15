import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { outreachErrorTypes } from "../../errors";
import { ColdMode } from "../enum";
import { dispatchRoles, quantity } from "../fields";
import { scopedTranslation } from "../i18n";

const PacingWidget = lazyWidget(() => import("./widget"));

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["leads", "outreach", "dispatch", "pacing"],
  aliases: ["outreach-pacing"] as const,
  title: "pacing.title",
  titleShort: "pacing.titleShort",
  description: "pacing.description",
  category: "leads",
  subCategory: "outreach",
  icon: "clock",
  tags: ["tag"],
  allowedRoles: dispatchRoles,
  fields: customWidgetObject({
    render: PacingWidget,
    usage: { response: true } as const,
    children: {
      coldSent: quantity("fields.coldSent"),
      followupsSent: quantity("fields.followupsSent"),
      coldReserved: quantity("fields.coldReserved"),
      followupsReserved: quantity("fields.followupsReserved"),
      bounced: quantity("fields.bounced"),
      verified: quantity("fields.verified"),
      verifiedBounced: quantity("fields.verifiedBounced"),
      allSent: quantity("fields.allSent"),
      allBounced: quantity("fields.allBounced"),
      coldCap: quantity("fields.coldCap"),
      followupCap: quantity("fields.followupCap"),
      coldMode: responseField(scopedTranslation, {
        label: "fields.coldMode",
        type: WidgetType.TEXT,
        schema: z.enum(ColdMode),
      }),
      followupOpen: responseField(scopedTranslation, {
        label: "fields.followupOpen",
        type: WidgetType.TEXT,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: outreachErrorTypes,
  successTypes: { title: "success.title", description: "pacing.description" },
  examples: {
    responses: {
      default: {
        coldSent: 16,
        followupsSent: 8,
        coldReserved: 0,
        followupsReserved: 0,
        bounced: 0,
        verified: 30,
        verifiedBounced: 0,
        allSent: 32,
        allBounced: 0,
        coldCap: 300,
        followupCap: 150,
        coldMode: ColdMode.open,
        followupOpen: true,
      },
    },
  },
});

export type PacingResponse = typeof GET.types.ResponseOutput;

const definitions = { GET };
export default definitions;
