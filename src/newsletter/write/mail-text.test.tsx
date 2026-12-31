import { render } from "@react-email/render";
import { describe, expect, it } from "vitest";

import { renderWrittenNewsletter } from "@/leads/campaigns/emails/journeys/written-newsletter.email";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";

import { mailLinks, readNewsletterText, versionFor } from "./mail-text";

const link = "https://example.com/threads?q=Why%3F&model=uncensored-lm-v1.2";
const version = (heading: string, words: string): string => `=== ${heading} ===
**Subject:** ${words}

**Preview:** Preview of ${words}

Hi,

She said "no". [...] It starts at {{planPriceMin}} a month.

**Model A** (translated):

> [...] A quote with **bold** words.

I agree. [Ask it yourself](${link}).

Max

**[Come back](https://example.com/subscription/buy)**
`;
const body = ["en", "de"]
  .flatMap((language) =>
    ["active", "churned", "never"].map((group) =>
      version(`${language} ${group}`, `${language} ${group}`),
    ),
  )
  .join("\n");

describe("newsletter text", () => {
  it("gives each reader the text of their language and group, or none", () => {
    const text = readNewsletterText("Edition", body);
    expect(text.ok).toBe(true);
    const versions = text.ok ? text.versions : [];
    expect(versions).toHaveLength(6);
    const german = versionFor(versions, "de", "churned");
    expect(german).toMatchObject({
      subject: "de churned",
      preview: "Preview of de churned",
      hasOwnPreview: true,
    });
    expect(german?.text).toMatch(/starts at 8\s€ a month/);
    expect(versionFor(versions, "en", "never")?.text).toContain("at $8 a month");
    expect(versionFor(versions, "fr", "never")).toBeUndefined();
    expect(mailLinks(german?.text ?? "")).toEqual([
      link,
      "https://example.com/subscription/buy",
    ]);
  });

  it("refuses headings that would leave a reader without a text", () => {
    for (const broken of [
      version("en active", "x"),
      `${version("en", "x")}${version("en", "y")}`,
      `${version("en", "x")}${version("en active", "y")}`,
      version("xx", "x"),
      version("en everyone", "x"),
      `Lost words\n${version("en", "x")}`,
      "=== en ===\n",
      "=== en ===\nCosts {{noSuchPrice}}.",
    ]) {
      expect(readNewsletterText("Edition", broken).ok, broken).toBe(false);
    }
  });

  it("keeps a plain message as one text for everyone", () => {
    const text = readNewsletterText("January", "Hello.\nWe open at 9.\n\nBye");
    expect(text).toEqual({
      ok: true,
      versions: [
        {
          language: undefined,
          group: undefined,
          subject: "January",
          preview: "Hello. We open at 9. Bye",
          hasOwnPreview: false,
          text: "Hello.\nWe open at 9.\n\nBye",
        },
      ],
    });
  });

  it("renders quote, bold, links and one button, and no marks", async () => {
    const text = readNewsletterText("Edition", body);
    const shown = text.ok ? text.versions[0] : undefined;
    expect(shown).toBeDefined();
    if (!shown) {
      return;
    }
    const mail = renderWrittenNewsletter({
      version: shown,
      to: "reader@example.com",
      locale: "en-GLOBAL",
      tracking: createTrackingContext("en-GLOBAL"),
      unsubscribeUrl: "https://example.com/unsubscribe",
    });
    const html = await render(mail.jsx);
    expect(mail.subject).toBe("en active");
    expect(html).toContain("Preview of en active");
    expect(html).toMatch(/<blockquote[^>]*>.*A quote with <strong>bold<\/strong>/);
    expect(html).toContain("<strong>Model A</strong>");
    expect(html).toContain(link.replaceAll("&", "&amp;"));
    expect(html.match(/Come back/g)).toHaveLength(1);
    expect(html).not.toMatch(/\*\*|&gt; |\]\(|===|Subject:|\{\{/);
  });

  it("puts no locale into any link, tracked or not", async () => {
    const text = readNewsletterText("Edition", body);
    const shown = text.ok ? text.versions[3] : undefined;
    expect(shown?.language).toBe("de");
    if (!shown) {
      return;
    }
    for (const leadId of [undefined, "lead-1"]) {
      const mail = renderWrittenNewsletter({
        version: shown,
        to: "reader@example.com",
        locale: "de-DE",
        tracking: createTrackingContext("de-DE", leadId),
        unsubscribeUrl: "https://example.com/unsubscribe",
      });
      const links = [
        ...(await render(mail.jsx)).matchAll(/href="(https?:[^"]+)"/g),
      ].map(([, href]) => new URL((href ?? "").replaceAll("&amp;", "&")));
      expect(links.length).toBeGreaterThan(3);
      for (const link of links) {
        expect(link.pathname).not.toMatch(/^\/[a-z]{2}-[A-Z]/);
      }
      expect(links.filter(({ pathname }) => pathname === "/track")).toHaveLength(
        leadId ? links.length : 0,
      );
      expect(links.at(-1)?.searchParams.get("lang")).toBe("de-DE");
    }
  });
});
