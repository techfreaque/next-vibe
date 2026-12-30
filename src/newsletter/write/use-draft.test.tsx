/// <reference path="../../vibe/unified-ui/hooks/jsdom.d.ts" />

import { afterAll, afterEach, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { WidgetContextProvider } from "next-vibe/unified-ui/_shared/WidgetContextProvider";
import {
  NavigationStackProvider,
  useNavigationStack,
} from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { act, type JSX } from "react";
import { useForm } from "react-hook-form";

import definition, { type NewsletterTestInput } from "./definition";
import { scopedTranslation } from "./i18n";
import { useNewsletterDraft } from "./use-draft";

const dom = new JSDOM("<!doctype html><body></body>", {
  url: "http://localhost:3000/",
});
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [],
};
const company = "00000000-0000-4000-8000-000000000003";
const otherCompany = "00000000-0000-4000-8000-000000000004";
const key = `newsletter-draft:${user.id}:${company}`;
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  error: () => undefined,
  info: () => undefined,
  vibe: () => undefined,
  warn: () => undefined,
};
const { t } = scopedTranslation.scopedT("en-US");
const browserGlobals = {
  window: dom.window,
  document: dom.window.document,
  navigator: dom.window.navigator,
  HTMLElement: dom.window.HTMLElement,
  sessionStorage: dom.window.sessionStorage,
  IS_REACT_ACT_ENVIRONMENT: true,
};
const originalGlobals = Object.keys(browserGlobals).map((name) => ({
  name,
  descriptor: Object.getOwnPropertyDescriptor(globalThis, name),
}));

let close: (() => Promise<void>) | undefined;

beforeAll(() => {
  Object.assign(globalThis, browserGlobals);
});

afterEach(async () => {
  await close?.();
  close = undefined;
  dom.window.sessionStorage.clear();
});

afterAll(() => {
  for (const { name, descriptor } of originalGlobals) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  dom.window.close();
});

async function openDraft(prefilledSubject = "") {
  const { createRoot } = await import("react-dom/client");
  const container = dom.window.document.createElement("div");
  const root = createRoot(container);
  let draft: ReturnType<typeof useNewsletterDraft> | undefined;
  let form: ReturnType<typeof useForm<NewsletterTestInput>> | undefined;

  function Draft({ companyId }: { companyId: string }): null {
    draft = useNewsletterDraft(companyId);
    return null;
  }

  function Page({ companyId }: { companyId: string }): JSX.Element {
    const navigation = useNavigationStack();
    form = useForm<NewsletterTestInput>({
      defaultValues: { subject: prefilledSubject, body: "", companyId },
    });
    return (
      <WidgetContextProvider<typeof definition.POST>
        context={{
          locale: "en-US",
          isInteractive: true,
          user,
          logger,
          platform: Platform.NEXT_PAGE,
          endpointFields: definition.POST.fields,
          disabled: false,
          response: undefined,
          navigation,
          endpoint: definition.POST,
          t,
          form,
        }}
      >
        <Draft companyId={companyId} />
      </WidgetContextProvider>
    );
  }

  async function show(companyId: string): Promise<void> {
    await act(async () => {
      root.render(
        <NavigationStackProvider>
          <Page key={companyId} companyId={companyId} />
        </NavigationStackProvider>,
      );
    });
  }

  close = async (): Promise<void> => act(async () => root.unmount());
  await show(company);
  return {
    form: () => form,
    draft: () => draft,
    show,
    reload: async () => {
      await act(async () => root.render(null));
      await show(company);
    },
  };
}

it("restores each completed step, selection and exact draft text after reload", async () => {
  const page = await openDraft();
  const subject = "Winter opening";
  const body = "Saturday from 10.\n\nSee you soon! ";
  expect(page.draft()?.ready).toBe(true);
  await act(async () => {
    page.form()?.setValue("subject", subject);
    page.form()?.setValue("body", body);
    page.draft()?.setStep("preview");
  });

  await page.reload();
  expect(page.draft()?.step).toBe("preview");
  expect(page.form()?.getValues("subject")).toBe(subject);
  expect(page.form()?.getValues("body")).toBe(body);

  await act(async () => {
    page.draft()?.setStep("recipients");
    page.draft()?.setAudienceChoice("individual");
    page.draft()?.setPickedEmails(new Set(["reader@example.com"]));
  });
  await page.reload();
  expect(page.draft()?.step).toBe("recipients");
  expect(page.draft()?.audienceChoice).toBe("individual");
  expect([...(page.draft()?.pickedEmails ?? [])]).toEqual(["reader@example.com"]);

  const selection = { subject, body, count: 1 };
  let editionId: string | undefined;
  await act(async () => {
    page.draft()?.setStep("send");
    editionId = page.draft()?.getEditionId(selection);
    page.form()?.reset({ companyId: company });
  });
  expect(page.form()?.getValues("body")).toBe(body);

  await page.reload();
  expect(page.draft()?.step).toBe("send");
  expect(page.draft()?.getEditionId(selection)).toBe(editionId);
  expect(page.form()?.getValues("body")).toBe(body);
  expect(page.draft()?.draftSaved).toBe(true);

  await page.show(otherCompany);
  expect(page.form()?.getValues("subject")).toBe("");
  expect(page.draft()?.step).toBe("write");

  await page.show(company);
  expect(page.draft()?.step).toBe("send");
  await act(async () => {
    page.draft()?.clearDraft();
    page.form()?.reset({ subject: "", body: "", companyId: company });
  });
  await page.reload();
  expect(page.draft()?.step).toBe("write");
  expect(page.draft()?.draftSaved).toBe(false);
  expect(page.form()?.getValues("body")).toBe("");
  expect(dom.window.sessionStorage.getItem(key)).toBeNull();
});

it("restores a legacy partial draft without advancing past the editor", async () => {
  dom.window.sessionStorage.setItem(key, JSON.stringify({
    subject: "Winter opening",
    body: "",
  }));
  const page = await openDraft("Subject provided by the endpoint");
  expect(page.form()?.getValues("subject")).toBe("Winter opening");
  expect(page.draft()?.step).toBe("write");
  expect(page.draft()?.draftSaved).toBe(true);
  await act(async () => page.draft()?.setStep("send"));
  await page.reload();
  expect(page.draft()?.step).toBe("write");
});
