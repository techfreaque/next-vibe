import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { parseSync, traverse, types } from "@babel/core";
import { render } from "@react-email/render";
import {
  CountryLanguageValues,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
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
      const customerHtml = await render(customer.data.jsx);
      expect(customerHtml).toContain('lang="en"');
      expect(customerHtml).not.toContain("/tools/");
      expect(internal.data.mailLocale).toBe(getInternalMailLocale());
      expect(internal.data.subject).toBe(
        scopedTranslation
          .scopedT("de-DE")
          .t("email.unsubscribe.admin_unsubscribe_notification.subject"),
      );
      const internalHtml = await render(internal.data.jsx);
      expect(internalHtml).toContain('lang="de-DE"');
      expect(internalHtml).toContain("/tools/newsletter-unsubscribes?lang=de-DE");
      expect(internalHtml).toContain("Englisch");
    } finally {
      cliEnv.VIBE_CLI_LOCALE = savedLocale;
    }
  });
});

/** Recipients that resolve to an operator inbox by construction. */
const internalRecipient =
  /\b(?:conversionMailRecipients|CONTACT_NOTIFICATION_RECIPIENTS|VIBE_ADMIN_USER_EMAIL|THEA_MAIL_REPORT_TO|getSupportEmail|API_UNLOCK_(?:PERSON_)?REVIEW_RECIPIENT|CREDIT_GRANT_ALERT_RECIPIENTS|CANCELLATION_ALERT_RECIPIENTS)\b|["'](?:hi|thea)@unbottled\.ai["']/;

test("templates with an operator recipient use the shared locale selector", () => {
  const violations: string[] = [];
  for (const file of new Bun.Glob("src/**/*.{ts,tsx}").scanSync()) {
    if (file.startsWith("src/generated/") || /\.test\.tsx?$/.test(file)) {
      continue;
    }
    const source = readFileSync(file, "utf8");
    // Parse only candidates. Other templates can still mail customers who
    // happen to have an operator address on their personal account.
    if (
      !source.includes("EmailTemplateDefinition") ||
      !internalRecipient.test(source)
    ) {
      continue;
    }
    const ast = parseSync(source, {
      filename: file,
      configFile: false,
      babelrc: false,
      parserOpts: {
        plugins: file.endsWith(".tsx") ? ["typescript", "jsx"] : ["typescript"],
      },
    });
    if (!ast) {
      continue;
    }
    const selectorCalls: number[] = [];
    traverse(ast, {
      CallExpression(path) {
        const { callee, start } = path.node;
        if (
          !types.isIdentifier(callee, { name: "getInternalMailLocale" }) ||
          start == null
        ) {
          return;
        }
        const declaration = path.scope.getBinding(callee.name)?.path.parentPath;
        if (
          declaration?.isImportDeclaration() &&
          declaration.node.source.value.endsWith("/internal-mail-locale")
        ) {
          selectorCalls.push(start);
        }
      },
    });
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
        // A registered render owns locale selection. A transport helper can
        // take a locale already selected by its caller in the same file.
        const ownsRendering =
          /\/(?:email|emails)\.tsx$/.test(file) ||
          (render.isObjectMethod() &&
            types.isIdentifier(render.node.key, { name: "render" }));
        const usesSelector = ownsRendering
          ? selectorCalls.some(
              (start) =>
                start >= (render.node.start ?? 0) &&
                start < (render.node.end ?? 0),
            )
          : selectorCalls.length > 0;
        if (!usesSelector) {
          violations.push(`${file}:${path.node.loc?.start.line}`);
        }
      },
    });
  }
  expect(violations).toEqual([]);
});

test("standalone operator senders select the shared locale before delivery", () => {
  const senders = [
    "api-keys/unlock/review-mail.ts",
    "credits/admin-add/grant-audit.ts",
    "credits/public-cap/alert/repository.ts",
    "finance/margin-guard/repository.ts",
    "finance/repository.ts",
    "payment/repository.ts",
    "payment/risk/facts.ts",
    "payment/risk/issuer-flag.ts",
    "payment/risk/review-alert.ts",
    "subscription/cancellation.ts",
    "subscription/duplicate-membership.ts",
  ];
  for (const sender of senders) {
    expect(readFileSync(`src/${sender}`, "utf8")).toMatch(
      /\bgetInternalMailLocale\s*\(/,
    );
  }
});

test("host mail accepts exactly the same locales and default as the app", () => {
  const { stdout, exitCode } = Bun.spawnSync([
    "python3",
    "-B",
    "-c",
    [
      "import json, os, runpy",
      "mail = runpy.run_path('ha/failover/ha-mail.py')",
      "os.environ.pop('VIBE_CLI_LOCALE', None)",
      "print(json.dumps([mail['get_internal_mail_locale']({}), sorted(f'{lang}-{country}' for lang in mail['LANGUAGES'] for country in mail['COUNTRIES'])], separators=(',', ':')))",
    ].join("\n"),
  ]);
  expect(exitCode).toBe(0);
  expect(stdout.toString().trim()).toBe(
    JSON.stringify([
      defaultLocale,
      Object.values(CountryLanguageValues).toSorted(),
    ]),
  );
});
