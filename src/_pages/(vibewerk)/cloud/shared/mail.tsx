/** The three mails of a cloud order to the customer. */

import "server-only";

import { Body } from "@react-email/body";
import { Button } from "@react-email/button";
import { Container } from "@react-email/container";
import { Head } from "@react-email/head";
import { Html } from "@react-email/html";
import { Preview } from "@react-email/preview";
import { Section } from "@react-email/section";
import { Text } from "@react-email/text";
import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { htmlLang } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import type { JSX } from "react";

import { CampaignType } from "@/messenger/accounts/enum";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { prices } from "../../offer";
import { site } from "../../site";
import type { CloudOrder } from "../db";
import { scopedTranslation } from "../i18n";
import { instanceAddress, instanceUrl } from "./address";

export type CustomerMail =
  | { kind: "requested" | "paid" }
  | { kind: "ready"; domain: string; nextInvoiceDate: string };

const FONT =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const paragraph = { fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" };

/** The look of the site: neutral, one accent colour. */
function CustomerMailView({
  locale,
  heading,
  greeting,
  paragraphs,
  button,
  after = [],
}: {
  locale: CountryLanguage;
  heading: string;
  greeting: JSX.Element;
  paragraphs: readonly string[];
  button?: { label: string; href: string; address: string };
  after?: readonly string[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Html lang={htmlLang(locale)}>
      <Head />
      <Preview>{heading}</Preview>
      <Body
        style={{
          margin: 0,
          padding: "24px 12px",
          backgroundColor: "#f2f2f0",
          color: "#191b1c",
          fontFamily: FONT,
        }}
      >
        <Container
          style={{
            maxWidth: "600px",
            padding: "28px 24px",
            backgroundColor: "#ffffff",
            border: "1px solid #dcddda",
            borderRadius: "8px",
          }}
        >
          <Text
            style={{
              margin: "0 0 24px",
              fontSize: "18px",
              fontWeight: 700,
              color: "#0b5563",
            }}
          >
            {site.name}
          </Text>
          <Text style={paragraph}>{greeting}</Text>
          {paragraphs.map((text) => (
            <Text key={text} style={paragraph}>
              {text}
            </Text>
          ))}
          {button && (
            <Section style={{ margin: "0 0 24px" }}>
              <Text style={{ ...paragraph, fontWeight: 700 }}>
                {button.address}
              </Text>
              <Button
                href={button.href}
                style={{
                  backgroundColor: "#0b5563",
                  borderRadius: "6px",
                  color: "#ffffff",
                  fontSize: "16px",
                  fontWeight: 600,
                  padding: "12px 24px",
                  textDecoration: "none",
                }}
              >
                {button.label}
              </Button>
            </Section>
          )}
          {after.map((text) => (
            <Text key={text} style={paragraph}>
              {text}
            </Text>
          ))}
          <Text style={{ ...paragraph, margin: 0, whiteSpace: "pre-line" }}>
            {t("mail.regards", site)}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export function renderCustomerMail(
  mail: CustomerMail,
  order: Pick<CloudOrder, "instanceName" | "locale">,
  customerName: string,
): { subject: string; jsx: JSX.Element } {
  const { locale } = order;
  const { t } = scopedTranslation.scopedT(locale);
  const greeting = (
    <MailGreeting locale={locale} tone="hello" name={customerName} />
  );
  if (mail.kind === "ready") {
    const subject = t("mail.ready.subject", { address: mail.domain });
    const jsx = (
      <CustomerMailView
        locale={locale}
        heading={subject}
        greeting={greeting}
        paragraphs={[t("mail.ready.text")]}
        button={{
          label: t("mail.ready.button"),
          href: instanceUrl(mail.domain),
          address: mail.domain,
        }}
        after={[
          t("mail.ready.accounts", { domain: site.domain }),
          t("mail.ready.hours", { hours: prices.setupHours }),
          t("mail.ready.billing", {
            date: formatDocDate(mail.nextInvoiceDate, locale),
          }),
        ]}
      />
    );
    return { subject, jsx };
  }
  const address = instanceAddress(order.instanceName);
  const subject = t(`mail.${mail.kind}.subject`, { address });
  const jsx = (
    <CustomerMailView
      locale={locale}
      heading={subject}
      greeting={greeting}
      paragraphs={
        mail.kind === "paid"
          ? [
              t("mail.paid.text", { address }),
              t("mail.paid.next"),
              t("mail.paid.question"),
            ]
          : [t("mail.requested.text")]
      }
    />
  );
  return { subject, jsx };
}

/**
 * To the confirmed address of the account that ordered, never to an address
 * typed into the order. False when nothing was sent.
 */
export async function sendCustomerMail(
  mail: CustomerMail,
  order: CloudOrder,
  logger: EndpointLogger,
): Promise<boolean> {
  const [customer] = await db
    .select({ name: users.privateName, email: users.email })
    .from(users)
    .where(eq(users.id, order.userId));
  if (!customer) {
    logger.error("Cloud order without an account", { orderId: order.id });
    return false;
  }
  const { subject, jsx } = renderCustomerMail(mail, order, customer.name);
  const sent = await EmailSendingRepository.sendEmail(
    {
      jsx,
      subject,
      toEmail: customer.email,
      toName: customer.name,
      senderName: site.name,
      locale: order.locale,
      templateId: `cloud-order-${mail.kind}`,
      campaignType: CampaignType.SYSTEM,
    },
    logger,
    order.locale,
  );
  if (!sent.success) {
    logger.error("Cloud order mail was not sent", {
      orderId: order.id,
      kind: mail.kind,
      reason: sent.message,
    });
  }
  return sent.success;
}
