import { simpleParser } from "mailparser";
import { describe, expect, it } from "vitest";

import { htmlToPlainText, mailBodyText } from "./html-text";

const htmlOnlyAlternative = [
  "From: Sender <sender@example.net>",
  "To: ops@example.com",
  "Subject: HTML only",
  "MIME-Version: 1.0",
  'Content-Type: multipart/alternative; boundary="b1"',
  "",
  "--b1",
  "Content-Type: text/html; charset=utf-8",
  "",
  "<html><head><style>p{color:red}</style></head><body>",
  "<p>Hello&nbsp;team,</p><p>Price: 5&euro; &amp; more<br>Second line</p>",
  "<script>alert(1)</script><ul><li>One</li><li>Two</li></ul>",
  "</body></html>",
  "--b1--",
  "",
].join("\r\n");

const htmlInMixed = [
  "From: Sender <sender@example.net>",
  "To: ops@example.com",
  "Subject: HTML with attachment",
  "MIME-Version: 1.0",
  'Content-Type: multipart/mixed; boundary="m1"',
  "",
  "--m1",
  "Content-Type: text/html; charset=utf-8",
  "",
  "<div>Invoice &#8470; 12 is attached.</div>",
  "--m1",
  "Content-Type: application/octet-stream",
  'Content-Disposition: attachment; filename="a.bin"',
  "Content-Transfer-Encoding: base64",
  "",
  "AAEC",
  "--m1--",
  "",
].join("\r\n");

describe("mailBodyText", () => {
  it("reads an HTML-only multipart/alternative mail as plain text", async () => {
    const parsed = await simpleParser(Buffer.from(htmlOnlyAlternative));
    const text = mailBodyText(parsed);
    expect(text).toContain("Hello team,");
    expect(text).toContain("Price: 5€ & more\nSecond line");
    expect(text).toContain("- One\n- Two");
    expect(text).not.toContain("color:red");
    expect(text).not.toContain("alert(1)");
  });

  it("reads the HTML body of a mixed mail with an attachment", async () => {
    const parsed = await simpleParser(Buffer.from(htmlInMixed));
    expect(mailBodyText(parsed)).toBe("Invoice № 12 is attached.");
  });

  it("keeps the text part when there is one", () => {
    expect(mailBodyText({ text: "plain", html: "<p>html</p>" })).toBe("plain");
  });
});

describe("htmlToPlainText", () => {
  it("decodes entities after removing tags, so escaped markup stays text", () => {
    expect(htmlToPlainText("<b>a &lt;b&gt; tag</b>")).toBe("a <b> tag");
  });
});
