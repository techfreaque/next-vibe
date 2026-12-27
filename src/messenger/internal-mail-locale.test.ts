import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { parseSync, traverse, types } from "@babel/core";
import { render } from "@react-email/render";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cliEnv, cliEnvSchema } from "next-vibe/platforms/cli/env";

import {
  adminNewsletterUnsubscribeEmailTemplate,
  newsletterUnsubscribeEmailTemplate,
} from "@/newsletter/unsubscribe/email";
import { scopedTranslation } from "@/newsletter/unsubscribe/i18n";

import { getInternalMailLocale } from "./internal-mail-locale";
import { createTrackingContext } from "./providers/email/smtp-client/components/tracking_context.email";

describe("internal mail locale", () => {
  test("the shared env schema rejects invalid locales", () => {
    expect(
      cliEnvSchema.safeParse({ VIBE_CLI_LOCALE: "invalid-locale" }).success,
    ).toBe(false);
  });

  test("one unsubscribe gives the reader and operator their own languages", async () => {
    const savedLocale = cliEnv.VIBE_CLI_LOCALE;
    cliEnv.VIBE_CLI_LOCALE = "de-DE";
    try {
      const requestData = { email: "reader@example.com" };
      const locale = "en-US";
      const logger = createEndpointLogger(false, locale);
      const { t } = scopedTranslation.scopedT(locale);
      const params: Parameters<
        typeof newsletterUnsubscribeEmailTemplate.render
      >[0] = {
        requestData,
        responseData: { success: true, message: t("response.success") },
        urlPathParams: undefined,
        locale,
        logger,
        t,
        user: {
          isPublic: true as const,
          leadId: "reader",
          roles: [UserPermissionRole.PUBLIC],
        },
        tracking: createTrackingContext(locale),
      };
      const customer = await newsletterUnsubscribeEmailTemplate.render(params);
      const internal =
        await adminNewsletterUnsubscribeEmailTemplate.render(params);
      if (
        !customer.success ||
        !internal.success ||
        "skip" in customer.data ||
        "skip" in internal.data
      ) {
        expect(customer.success && !("skip" in customer.data)).toBe(true);
        expect(internal.success && !("skip" in internal.data)).toBe(true);
        return;
      }
      expect(customer.data.toEmail).toBe(requestData.email);
      expect(customer.data.mailLocale).toBeUndefined();
      expect(customer.data.subject).toBe(t("email.unsubscribe.subject"));
      expect(await render(customer.data.jsx)).toContain('lang="en"');
      expect(internal.data.mailLocale).toBe(getInternalMailLocale());
      expect(internal.data.subject).toBe(
        scopedTranslation
          .scopedT("de-DE")
          .t("email.unsubscribe.admin_unsubscribe_notification.subject"),
      );
      const internalHtml = await render(internal.data.jsx);
      expect(internalHtml).toContain('lang="de"');
      expect(internalHtml).toContain("/de-DE/tools?q=newsletter");
      expect(internalHtml).toContain("Englisch");
    } finally {
      cliEnv.VIBE_CLI_LOCALE = savedLocale;
    }
  });
});

/** Template recipients that resolve to an operator inbox by construction. */
const internalRecipient =
  /\b(?:conversionMailRecipients|CONTACT_NOTIFICATION_RECIPIENTS|VIBE_ADMIN_USER_EMAIL|THEA_MAIL_REPORT_TO|getSupportEmail)\b|["'](?:hi|thea)@unbottled\.ai["']/;

test("templates with an operator recipient use the shared locale selector", () => {
  const violations: string[] = [];
  for (const file of new Bun.Glob("src/**/{email,emails}.tsx").scanSync()) {
    const source = readFileSync(file, "utf8");
    // Parse only candidates. Other templates can still mail customers who
    // happen to have an operator address on their personal account.
    if (!internalRecipient.test(source)) {
      continue;
    }
    const ast = parseSync(source, {
      filename: file,
      configFile: false,
      babelrc: false,
      parserOpts: { plugins: ["typescript", "jsx"] },
    });
    if (!ast) {
      continue;
    }
    traverse(ast, {
      ObjectProperty(path) {
        const { key, value } = path.node;
        if (!types.isIdentifier(key, { name: "toEmail" })) {
          return;
        }
        const recipient = types.isIdentifier(value)
          ? (path.scope.getBinding(value.name)?.path.node ?? value)
          : value;
        const expression = source.slice(
          recipient.start ?? 0,
          recipient.end ?? 0,
        );
        const render = path.getFunctionParent();
        if (!render || !internalRecipient.test(expression)) {
          return;
        }
        const implementation = source.slice(
          render.node.start ?? 0,
          render.node.end ?? 0,
        );
        if (!/\bgetInternalMailLocale\s*\(/.test(implementation)) {
          violations.push(`${file}:${path.node.loc?.start.line}`);
        }
      },
    });
  }
  expect(violations).toEqual([]);
});
