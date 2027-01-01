import { describe, expect, test } from "bun:test";

import { scopedTranslation } from "./i18n";
import { ticketReplyMailboxMarkdown } from "./notifications";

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
  test("a bare salutation gives way to the one with the name", () => {
    const md = ticketReplyMailboxMarkdown({ ...base, body: "Hallo,\n\nok" }, t);
    expect(md.startsWith("Hallo Flow,\n\nok")).toBe(true);
  });
  test("names the ticket number, no raw placeholder", () => {
    const md = ticketReplyMailboxMarkdown({ ...base, body: "ok" }, t);
    expect(md).toContain("T-1 ");
    expect(md).not.toContain("{{");
  });
});
