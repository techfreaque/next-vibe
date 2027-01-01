import { Body } from "@react-email/body";
import { Container } from "@react-email/container";
import { Html } from "@react-email/html";
import { Preview } from "@react-email/preview";
import { Section } from "@react-email/section";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JSX, ReactNode } from "react";

import { contactClientRepository } from "@/contact/repository-client";
import { TICKET_IMPACT_MAX_CREDITS } from "@/contact/tickets/enum";
import { configScopedTranslation } from "@/env/i18n";

import { EMAIL_LOGO_SRC } from "../email-logo";
import { scopedTranslation } from "../i18n";
import { EmailLogo } from "./email-image.email";
import { EmailLegalIdentity, EmailOptOutLine } from "./legal_identity.email";
import { TrackedLink } from "./tracked_link.email";
import { TrackedPixel } from "./tracked_pixel.email";
import type { TrackingContext } from "./tracking_context.email";
import { EmailWebsiteOnly } from "./website_only.email";

const emailFontFamily =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/** Evaluated at send time — kept outside the component body so render stays pure. */
function getCurrentYear(): number {
  return new Date().getFullYear();
}

interface EmailTemplateProps {
  title: string;
  previewText: string;
  children: ReactNode;
  locale: CountryLanguage;
  tracking: TrackingContext;
  recipientEmail: string;
  showFeedback?: boolean;
  /** Address of the footer's feedback link. Default: the public support address. */
  feedbackEmail?: string;
  /**
   * Optional mail (journeys, check-ins, billing notices): the opt-out line
   * plus sender identification (operator, address, imprint). Omit for pure
   * transactional mail (confirmations, receipts). `unsubscribeUrl` null shows
   * the notice without an opt-out link.
   */
  optOut?: {
    unsubscribeUrl: string | null;
    text?: string;
    linkText?: string;
  };
}

export function EmailTemplate({
  title,
  previewText,
  children,
  locale,
  tracking,
  optOut,
  showFeedback = true,
  feedbackEmail,
}: EmailTemplateProps): JSX.Element {
  const currentYear = getCurrentYear();
  const { t: globalT } = configScopedTranslation.scopedT(locale);
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <Html lang={locale.split("-")[0]}>
      <Preview>{previewText}</Preview>
      <Body
        style={{
          backgroundColor: "#f8fafc",
          fontFamily: emailFontFamily,
          margin: "0",
          padding: "0",
        }}
      >
        <Container
          style={{
            padding: "0",
            width: "100%",
            maxWidth: "600px",
            margin: "0 auto",
          }}
        >
          {/* Header with logo and app name */}
          <Section
            style={{
              backgroundColor: "#f8fafc", // Light gray-blue background
              borderTopLeftRadius: "8px",
              borderTopRightRadius: "8px",
              padding: "32px 24px",
              textAlign: "left",
              backgroundImage:
                "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
              borderBottom: "3px solid #3b82f6",
            }}
          >
            <table role="presentation" cellPadding={0} cellSpacing={0}>
              <tbody>
                <tr>
                  {EMAIL_LOGO_SRC !== undefined && (
                    <td style={{ verticalAlign: "middle" }}>
                      <EmailLogo alt="" />
                    </td>
                  )}
                  <td
                    style={{
                      verticalAlign: "middle",
                      paddingLeft: EMAIL_LOGO_SRC === undefined ? 0 : "6px",
                    }}
                  >
                    <strong
                      style={{
                        fontFamily: emailFontFamily,
                        fontSize: "16px",
                        fontWeight: 700,
                        color: "#111827",
                        lineHeight: "16px",
                        letterSpacing: "-0.025em",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {globalT("appName")}
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
            <EmailWebsiteOnly>
              <div
                style={{
                  paddingTop: "12px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#64748b",
                  textAlign: "left",
                  fontStyle: "italic",
                }}
              >
                {t("components.email.tagline")}
              </div>
            </EmailWebsiteOnly>
          </Section>

          {/* Main content section */}
          <Section
            style={{
              backgroundColor: "#ffffff",
              padding: "32px 24px",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
              borderLeft: "1px solid #e5e7eb",
              borderRight: "1px solid #e5e7eb",
            }}
          >
            {/* Title */}
            <div
              style={{
                fontSize: "24px",
                fontWeight: "700",
                textAlign: "center",
                color: "#111827",
                margin: "0 0 8px",
              }}
            >
              {title}
            </div>

            {/* Decorative line under title */}
            <div
              style={{
                width: "80px",
                height: "4px",
                backgroundColor: "#3b82f6",
                margin: "0 auto 24px",
                borderRadius: "2px",
              }}
            />

            {/* Main content */}
            <div
              style={{
                padding: "8px 0",
              }}
            >
              {children}
            </div>
          </Section>

          {/* Footer */}
          <Section
            style={{
              backgroundColor: "#f8fafc",
              borderBottomLeftRadius: "8px",
              borderBottomRightRadius: "8px",
              padding: "28px 24px 20px",
              textAlign: "center",
              borderTop: "1px solid #e5e7eb",
            }}
          >
            {showFeedback && (
              <EmailWebsiteOnly>
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "#374151",
                    margin: "0 0 4px 0",
                  }}
                >
                  {t("components.email.footer.feedbackHook", {
                    appName: globalT("appName"),
                  })}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    lineHeight: "1.5",
                    margin: "0 0 12px 0",
                  }}
                >
                  {t("components.email.footer.feedbackBody", {
                    credits: TICKET_IMPACT_MAX_CREDITS.toLocaleString(locale),
                  })}
                </div>
                <TrackedLink
                  href={`mailto:${feedbackEmail ?? contactClientRepository.getSupportEmail(locale)}`}
                  tracking={tracking}
                  style={{
                    color: "#2563eb",
                    textDecoration: "none",
                    fontWeight: "500",
                    fontSize: "13px",
                    display: "inline-block",
                    marginBottom: "24px",
                  }}
                >
                  {t("components.email.footer.feedbackLink")}
                </TrackedLink>
              </EmailWebsiteOnly>
            )}

            {/* Divider */}
            <div
              style={{
                borderTop: "1px solid #e5e7eb",
                margin: "0 0 16px 0",
              }}
            />

            {/* Legal row */}
            <div
              style={{
                fontSize: "12px",
                color: "#9ca3af",
                textAlign: "center",
                lineHeight: "1.8",
              }}
            >
              <TrackedLink
                href={tracking.baseUrl || envClient.NEXT_PUBLIC_APP_URL}
                tracking={tracking}
                style={{ color: "#9ca3af", textDecoration: "none" }}
              >
                {globalT("appName")}
              </TrackedLink>
              {t("components.email.footer.footerSeparator")}
              <TrackedLink
                href={`mailto:${contactClientRepository.getSupportEmail(locale)}`}
                tracking={tracking}
                style={{ color: "#9ca3af", textDecoration: "none" }}
              >
                {t("components.email.footer.needHelp")}
              </TrackedLink>
              <br />
              {t("components.email.footer.copyright", {
                currentYear,
                appName: globalT("appName"),
              })}
            </div>

            {optOut && (
              <div style={{ marginTop: "16px", textAlign: "center" }}>
                <EmailOptOutLine
                  locale={locale}
                  tracking={tracking}
                  unsubscribeUrl={optOut.unsubscribeUrl}
                  text={optOut.text}
                  linkText={optOut.linkText}
                />
                <EmailLegalIdentity locale={locale} tracking={tracking} />
              </div>
            )}
          </Section>
        </Container>

        {/* Tracking pixel at the end of email */}
        <TrackedPixel />
      </Body>
    </Html>
  );
}
