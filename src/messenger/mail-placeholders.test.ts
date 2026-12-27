/**
 * No mail may reach a customer with a "{{placeholder}}" in it.
 *
 * Two halves, because a sender can build its subject outside the template
 * (prod 2026-12-24: "Your {{credits}} credits are here!" went out 27 times
 * while the template's own render was right):
 *  1. every registered template and campaign mail is rendered in every locale;
 *  2. every literal `t("...", { ... })` call in a file that builds or sends
 *     mail passes each value its text needs, in every language.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { type NodePath, parseSync, traverse, types } from "@babel/core";
import { render } from "@react-email/render";
import { expect, spyOn, test } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTransport } from "nodemailer";
import { createElement } from "react";

import { creditPackSubject } from "@/credits/email";
import { getAllTemplateIds, getTemplate } from "@/generated/email";
import { emailRendererService } from "@/leads/campaigns/emails/services/renderer";

import { createTrackingContext } from "./providers/email/smtp-client/components/tracking_context.email";
import { EmailSendingRepository } from "./providers/email/smtp-client/email-sending/repository";
import { findUnfilledPlaceholders } from "./registry/placeholders";
import { getTemplateSubject, renderTemplateComponent } from "./registry/template";

const locales: CountryLanguage[] = [
  "en-US",
  "de-DE",
  "pl-PL",
  "fr-FR",
  "it-IT",
  "es-ES",
  "sk-SK",
  "hi-IN",
  "pt-BR",
  "id-ID",
];
const languages = locales.map((locale) => locale.slice(0, 2));
const recipientEmail = "recipient@example.invalid";

test.each(locales)("every mail is filled in %s", async (locale) => {
  const unfilled: string[] = [];
  const check = (id: string, text: string): void => {
    for (const name of findUnfilledPlaceholders(text)) {
      unfilled.push(`${id}: ${name}`);
    }
  };
  for (const id of getAllTemplateIds()) {
    const template = await getTemplate(id);
    assert(template, `Missing registered email template ${id}`);
    check(
      `${id} subject`,
      getTemplateSubject(template, locale, template.exampleProps),
    );
    check(
      `${id} body`,
      await render(
        renderTemplateComponent(template, {
          rawProps: template.exampleProps,
          locale,
          recipientEmail,
          tracking: createTrackingContext(locale, "test-lead"),
        }),
      ),
    );
  }
  for (const journey of emailRendererService.getAvailableJourneys()) {
    for (const stage of emailRendererService.getAvailableStages(journey)) {
      const mail = await emailRendererService.generatePreview(journey, stage, {
        locale,
        companyName: "Test Company",
        companyEmail: recipientEmail,
      });
      assert(mail, `Missing campaign mail ${journey}/${stage}`);
      check(`${journey}/${stage} subject`, mail.subject);
      check(`${journey}/${stage} body`, await render(mail.jsx));
    }
  }
  expect(unfilled).toEqual([]);
});

test("the credit pack subject carries the amount as the body writes it", () => {
  expect(creditPackSubject(5000, "en-US")).toContain("5,000");
  for (const locale of locales) {
    const subject = creditPackSubject(5000, locale);
    expect(findUnfilledPlaceholders(subject), locale).toEqual([]);
    expect(subject.replaceAll(/\D/gu, ""), locale).toContain("5000");
  }
});

test("a mail with an unfilled placeholder is reported and still sent", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const transport = createTransport({ host: "smtp.fixture.test" });
  const sendMail = spyOn(transport, "sendMail").mockImplementation(async () => ({
    messageId: "fixture-message-id",
    accepted: ["fixture@sample.example"],
    rejected: [],
    pending: [],
    response: "250 OK",
    envelope: { from: "sender@example.test", to: ["fixture@sample.example"] },
    envelopeTime: 0,
    messageTime: 0,
    messageSize: 0,
  }));
  const mail = {
    toEmail: "fixture@sample.example",
    toName: "Fixture",
    subject: "Your {{credits}} credits",
    templateId: "credits-credit-pack-user",
    locale: "de-DE",
    jsx: createElement("p", null, "Hey {{privateName}}"),
    accountOverride: {
      name: "test",
      fromName: null,
      fromEmail: "sender@example.test",
      transport,
    },
  } satisfies Parameters<typeof EmailSendingRepository.sendEmail>[0];
  try {
    await EmailSendingRepository.sendEmail(mail, logger, "de-DE");
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Email sent with an unfilled placeholder",
      expect.objectContaining({
        template: "credits-credit-pack-user",
        locale: "de-DE",
        inSubject: ["credits"],
        inBody: ["privateName"],
      }),
    );
    error.mockClear();
    await EmailSendingRepository.sendEmail(
      { ...mail, writtenText: true },
      logger,
      "de-DE",
    );
    expect(sendMail).toHaveBeenCalledTimes(2);
    expect(error).not.toHaveBeenCalledWith(
      "Email sent with an unfilled placeholder",
      expect.anything(),
    );
  } finally {
    error.mockRestore();
    sendMail.mockRestore();
    transport.close();
  }
});

// ---------------------------------------------------------------------------
// Literal t() calls
// ---------------------------------------------------------------------------

const root = resolve(import.meta.dir, "../..");
const source = join(root, "src");
const buildsMail =
  /\.sendEmail\(|sendViaPlatformMailer\(|EmailTemplateDefinition|components\/template\.email/u;

interface TranslationTree {
  readonly [key: string]: string | TranslationTree | readonly string[];
}
const loaded = new Map<string, (TranslationTree | undefined)[] | null>();

/** The translations of an i18n folder, one entry per language. */
async function loadTranslations(
  folder: string,
): Promise<(TranslationTree | undefined)[] | null> {
  const known = loaded.get(folder);
  if (known !== undefined) {
    return known;
  }
  const result = existsSync(join(folder, "en/index.ts"))
    ? await Promise.all(
        languages.map(async (language) => {
          const file = join(folder, language, "index.ts");
          if (!existsSync(file)) {
            return undefined;
          }
          const module: { translations?: TranslationTree } = await import(file);
          return module.translations;
        }),
      )
    : null;
  loaded.set(folder, result);
  return result;
}

function textAt(tree: TranslationTree | undefined, key: string): string | null {
  let value: TranslationTree[string] | undefined = tree;
  for (const part of key.split(".")) {
    if (
      value === undefined ||
      typeof value === "string" ||
      Array.isArray(value)
    ) {
      return null;
    }
    value = new Map(Object.entries(value)).get(part);
  }
  return typeof value === "string" ? value : null;
}

/** i18n folders a file can translate from: its imports, then its parents'. */
function translationFolders(file: string, specifiers: string[]): string[] {
  const folders = specifiers
    .filter((specifier) => specifier.includes("i18n"))
    .flatMap((specifier) => {
      if (specifier.startsWith(".")) {
        return [resolve(dirname(file), specifier)];
      }
      if (specifier.startsWith("@/")) {
        return [join(source, specifier.slice(2))];
      }
      return specifier.startsWith("next-vibe/")
        ? [join(source, "vibe", specifier.slice("next-vibe/".length))]
        : [];
    });
  for (
    let folder = dirname(file);
    folder.startsWith(source);
    folder = dirname(folder)
  ) {
    folders.push(join(folder, "i18n"));
  }
  return folders;
}

interface TranslationCall {
  key: string;
  line: number;
  passed: Set<string>;
}

/** `t("key", { ... })` calls whose values are all written out in the call. */
function readTranslationCalls(file: string): {
  calls: TranslationCall[];
  specifiers: string[];
} {
  const calls: TranslationCall[] = [];
  const specifiers: string[] = [];
  const ast = parseSync(readFileSync(file, "utf8"), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: {
      plugins: file.endsWith("x") ? ["typescript", "jsx"] : ["typescript"],
    },
  });
  assert(ast, `Cannot parse ${file}`);
  traverse(ast, {
    ImportDeclaration(path: NodePath<types.ImportDeclaration>) {
      specifiers.push(path.node.source.value);
    },
    CallExpression(path: NodePath<types.CallExpression>) {
      const { callee, arguments: args, loc } = path.node;
      const [first, values] = args;
      if (types.isImport(callee) && types.isStringLiteral(first)) {
        specifiers.push(first.value);
      }
      if (!types.isIdentifier(callee) || !/^t$|T$/u.test(callee.name)) {
        return;
      }
      const passed = new Set<string>();
      if (values) {
        if (!types.isObjectExpression(values)) {
          return;
        }
        for (const property of values.properties) {
          if (types.isSpreadElement(property)) {
            return;
          }
          if (types.isIdentifier(property.key)) {
            passed.add(property.key.name);
          } else if (types.isStringLiteral(property.key)) {
            passed.add(property.key.value);
          }
        }
      }
      const keys = types.isConditionalExpression(first)
        ? [first.consequent, first.alternate]
        : [first];
      for (const key of keys) {
        if (types.isStringLiteral(key)) {
          calls.push({ key: key.value, line: loc?.start.line ?? 0, passed });
        }
      }
    },
  });
  return { calls, specifiers };
}

test("every translation call in mail code passes the values its text needs", async () => {
  const missing: string[] = [];
  let checked = 0;
  for (const name of new Bun.Glob("**/*.{ts,tsx}").scanSync(source)) {
    const file = join(source, name);
    if (
      /\.test\.|(?:^|\/)i18n\/|^generated\/|^app\//u.test(name) ||
      !buildsMail.test(readFileSync(file, "utf8"))
    ) {
      continue;
    }
    const { calls, specifiers } = readTranslationCalls(file);
    const folders = translationFolders(file, specifiers);
    for (const call of calls) {
      for (const folder of folders) {
        const trees = await loadTranslations(folder);
        if (!trees || textAt(trees[0], call.key) === null) {
          continue;
        }
        checked += 1;
        for (const [index, tree] of trees.entries()) {
          const needed = findUnfilledPlaceholders(textAt(tree, call.key) ?? "");
          for (const value of needed) {
            if (!call.passed.has(value)) {
              missing.push(
                `${relative(root, file)}:${call.line} ${call.key} [${languages[index]}] needs ${value}`,
              );
            }
          }
        }
        break;
      }
    }
  }
  expect(missing).toEqual([]);
  expect(checked).toBeGreaterThan(300);
}, 60_000);
