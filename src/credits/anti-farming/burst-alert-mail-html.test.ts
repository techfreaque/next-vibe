import { describe, expect, it } from "bun:test";

import { renderBurstAlertEmailHtml } from "./burst-alert-mail-html";

describe("renderBurstAlertEmailHtml", () => {
  it("renders a valid HTML document with escaped subject preview and pre-wrapped body", () => {
    const html = renderBurstAlertEmailHtml({
      subject: 'Alert <critical> & "urgent"',
      body: "Line 1: a < b && c > d\nLine 2: 'quoted'",
    });

    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Alert &lt;critical&gt; &amp; &quot;urgent&quot;");
    expect(html).toContain(
      "Line 1: a &lt; b &amp;&amp; c &gt; d\nLine 2: &#39;quoted&#39;",
    );
    expect(html).not.toContain("<critical>");
    expect(html).toContain("white-space:pre-wrap");
  });
});
