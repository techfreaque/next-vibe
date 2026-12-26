import { describe, expect, test } from "bun:test";

import { bodyOpensWithGreeting } from "./greeting";
import { scopedTranslation } from "./i18n";
import { ticketReplyMailboxMarkdown } from "./notifications";

describe("bodyOpensWithGreeting", () => {
  test("detects a salutation first line", () => {
    expect(bodyOpensWithGreeting("Hallo Flow,\n\nDanke dir.")).toBe(true);
    expect(bodyOpensWithGreeting("\n  Hi Flow,\nthanks")).toBe(true);
    expect(bodyOpensWithGreeting("Hola Ana,\n\nGracias")).toBe(true);
  });
  test("ignores bodies without one", () => {
    expect(bodyOpensWithGreeting("Der Fix ist live.")).toBe(false);
    expect(bodyOpensWithGreeting("Hallihallo is not a greeting we strip")).toBe(
      false,
    );
    expect(bodyOpensWithGreeting("")).toBe(false);
  });
});

describe("ticketReplyMailboxMarkdown", () => {
  const { t } = scopedTranslation.scopedT("de-DE");
  const base = {
    ticketNumber: 1,
    title: "x",
    name: "Flow",
    email: "a@example.com",
    leadId: null,
    linkLocale: "de-DE" as const,
  };
  test("one salutation when the body has its own", () => {
    const md = ticketReplyMailboxMarkdown({ ...base, body: "Hallo Flow,\n\nok" }, t);
    expect(md.match(/Hallo Flow/g)?.length).toBe(1);
  });
  test("template salutation when the body has none", () => {
    const md = ticketReplyMailboxMarkdown({ ...base, body: "ok" }, t);
    expect(md.startsWith("Hallo Flow,")).toBe(true);
  });
  test("names the ticket number, no raw placeholder", () => {
    const md = ticketReplyMailboxMarkdown({ ...base, body: "ok" }, t);
    expect(md).toContain("T-1 ");
    expect(md).not.toContain("{{");
  });
});
