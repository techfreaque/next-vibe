/** The two mails of a cloud order to our own team. */

import "server-only";

import { eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

import { CONTACT_NOTIFICATION_RECIPIENTS } from "@/contact/constants";
import { contactPartners } from "@/contacts/db";
import { renderInternalMail } from "@/messenger/internal-mail";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { sendViaPlatformMailer } from "@/messenger/system-mailbox/platform-send";

import type { CloudOrder } from "../db";
import { type CloudT, scopedTranslation } from "../i18n";
import { CLOUD_ORDER_ALIAS } from "../orders/constants";
import { instanceAddress } from "./address";

export function renderTeamMail(
  kind: "requested" | "paid",
  order: Pick<CloudOrder, "id" | "instanceName" | "paymentMethod">,
  partner: Pick<
    typeof contactPartners.$inferSelect,
    | "name"
    | "email"
    | "addressLine1"
    | "postalCode"
    | "city"
    | "country"
    | "vatNumber"
  >,
  locale: CountryLanguage,
): { subject: string; jsx: JSX.Element } {
  const t: CloudT = scopedTranslation.scopedT(locale).t;
  const subject = t(`mail.team.${kind}Subject`, { company: partner.name });
  const { jsx } = renderInternalMail({
    locale,
    headline: subject,
    figures: [
      {
        label: t("mail.team.address"),
        value: instanceAddress(order.instanceName),
      },
      { label: t("mail.team.company"), value: partner.name },
      {
        label: t("mail.team.place"),
        value: [
          partner.addressLine1,
          [partner.postalCode, partner.city].filter(Boolean).join(" "),
          partner.country,
        ]
          .filter(Boolean)
          .join(", "),
      },
      { label: t("mail.team.vatNumber"), value: partner.vatNumber ?? "" },
      { label: t("mail.team.email"), value: partner.email ?? "" },
      { label: t("mail.team.method"), value: t(order.paymentMethod) },
    ],
    action: {
      title: "",
      text: t(kind === "requested" ? "mail.team.confirm" : "mail.team.setUp"),
    },
    buttons: [
      {
        label: t("mail.team.button"),
        href: adminToolUrl(
          coreEnv.NEXT_PUBLIC_APP_URL,
          locale,
          CLOUD_ORDER_ALIAS,
          { orderId: order.id },
        ),
      },
    ],
  });
  return { subject, jsx };
}

export async function sendTeamMail(
  kind: "requested" | "paid",
  order: CloudOrder,
  logger: EndpointLogger,
): Promise<void> {
  const [partner] = await db
    .select()
    .from(contactPartners)
    .where(eq(contactPartners.id, order.partnerId));
  if (!partner) {
    logger.error("Cloud order without a contact", { orderId: order.id });
    return;
  }
  const locale = getInternalMailLocale();
  const { subject, jsx } = renderTeamMail(kind, order, partner, locale);
  await Promise.all(
    CONTACT_NOTIFICATION_RECIPIENTS.map(async (to) => {
      const sent = await sendViaPlatformMailer(
        { templateId: `cloud-team-${kind}`, to, subject, jsx },
        logger,
        locale,
      );
      if (!sent.ok) {
        logger.error("Mail about a cloud order was not sent", {
          orderId: order.id,
          detail: sent.detail,
        });
      }
    }),
  );
}
