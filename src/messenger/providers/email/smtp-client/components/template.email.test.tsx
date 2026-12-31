import { render } from "@react-email/render";
import { afterAll, beforeEach, describe, expect, it, mock } from "bun:test";
import * as store from "next-vibe/core/installation-modules/store.server";

import { scopedTranslation } from "../i18n";
import { EmailTemplate } from "./template.email";
import { createTrackingContext } from "./tracking_context.email";

const real = { ...store };
let websiteOn = true;
void mock.module("next-vibe/core/installation-modules/store.server", () => ({
  ...real,
  isWebsiteOn: async () => websiteOn,
}));
afterAll(() => {
  void mock.module(
    "next-vibe/core/installation-modules/store.server",
    () => real,
  );
});

const { t } = scopedTranslation.scopedT("de-DE");
const slogan = t("components.email.tagline");
const feedback = t("components.email.footer.feedbackLink");

function mail(): Promise<string> {
  return render(
    <EmailTemplate
      title="Titel"
      previewText="Vorschau"
      locale="de-DE"
      tracking={createTrackingContext("de-DE", undefined, undefined)}
      recipientEmail="jana@example.com"
    >
      Inhalt
    </EmailTemplate>,
  );
}

describe("the frame of a mail", () => {
  beforeEach(() => {
    websiteOn = true;
  });

  it("carries the slogan and asks for feedback", async () => {
    const html = await mail();
    expect(html).toContain(slogan);
    expect(html).toContain(feedback);
    expect(html).toContain("Inhalt");
  });

  it("stays neutral on an installation without a website", async () => {
    websiteOn = false;
    const html = await mail();
    expect(html).toContain("Inhalt");
    expect(html).not.toContain(slogan);
    expect(html).not.toContain(feedback);
  });
});
