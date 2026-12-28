import { describe, expect, it } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Form } from "next-vibe/ui/components/form/form";
import { WidgetContextProvider } from "next-vibe/unified-ui/_shared/WidgetContextProvider";
import {
  NavigationStackProvider,
  useNavigationStack,
} from "next-vibe/unified-ui/hooks/use-navigation-stack";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";

import definitions, {
  type ChatImportPostRequestOutput,
  type ChatImportPostResponseOutput,
} from "./definition";
import { ChatImportSource } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  ChatImportContainer,
  formatFileSize,
  shouldShowImportResult,
} from "./widget";

const ALL_LOCALES: readonly CountryLanguage[] = [
  "en-US",
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
  "id-ID",
  "pt-BR",
];

const TEST_USER: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER],
};

function HarnessInner({
  response,
  responseOnly,
}: {
  response: ResponseType<ChatImportPostResponseOutput> | undefined;
  responseOnly?: boolean;
}): JSX.Element {
  const form = useForm<ChatImportPostRequestOutput>({
    defaultValues: { conversations: "" },
  });
  const navigation = useNavigationStack();
  const { t } = scopedTranslation.scopedT("en-US");
  const logger = createEndpointLogger(false, "en-US");

  return (
    <WidgetContextProvider<typeof definitions.POST>
      context={{
        locale: "en-US",
        isInteractive: true,
        user: TEST_USER,
        logger,
        platform: Platform.NEXT_PAGE,
        endpointFields: definitions.POST.fields,
        disabled: false,
        response,
        responseOnly,
        navigation,
        endpoint: definitions.POST,
        t,
        form,
      }}
    >
      <Form form={form}>
        <ChatImportContainer field={definitions.POST.fields} />
      </Form>
    </WidgetContextProvider>
  );
}

function renderImportWidget(
  response: ResponseType<ChatImportPostResponseOutput> | undefined,
  responseOnly = false,
): string {
  return renderToStaticMarkup(
    <NavigationStackProvider>
      <HarnessInner response={response} responseOnly={responseOnly} />
    </NavigationStackProvider>,
  );
}

describe("ChatImportContainer widget", () => {
  it("renders a styled file dropzone instead of a visible native file input", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const html = renderImportWidget(undefined);

    expect(html).toContain('type="file"');
    // Visually hidden but focusable: a blocked submit focuses it and finds
    // its inline error through aria-describedby.
    expect(html).toMatch(/<input[^>]*type="file"[^>]*class="[^"]*sr-only/);
    expect(html).toMatch(/<input[^>]*type="file"[^>]*name="conversations"/);
    expect(html).toContain('accept=".json,.zip,application/json,application/zip"');
    expect(html).toContain(t("post.picker.prompt"));
    expect(html).toContain(t("post.picker.choose"));
    expect(html).not.toContain(t("post.result.importAnother"));
  });

  it("shows result stats, folder link, and Import another file action after an import", () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const firstResult: ChatImportPostResponseOutput = {
      source: ChatImportSource.CLAUDE,
      imported: 3,
      duplicates: 1,
      messages: 18,
      failed: 0,
      remaining: 0,
      folderId: "6b1f9c2e-4d3a-5e8b-9c7d-1a2b3c4d5e6f",
      folderUrl: "/en-US/threads/private/6b1f9c2e-4d3a-5e8b-9c7d-1a2b3c4d5e6f",
    };
    const firstResponse: ResponseType<ChatImportPostResponseOutput> = {
      success: true,
      data: firstResult,
    };

    const html = renderImportWidget(firstResponse);
    expect(html).toContain(t("post.result.openFolder"));
    expect(html).toContain(t("post.result.importAnother"));
    expect(html).toContain(firstResult.folderUrl);

    // Response-only (CLI/MCP) keeps the result visible and hides interactive reset button.
    const responseOnlyHtml = renderImportWidget(firstResponse, true);
    expect(responseOnlyHtml).toContain(t("post.result.openFolder"));
    expect(responseOnlyHtml).not.toContain(t("post.result.importAnother"));
  });

  it("re-opens the form on dismiss and shows a second result even with identical fields", () => {
    const firstResult: ChatImportPostResponseOutput = {
      source: ChatImportSource.CLAUDE,
      imported: 0,
      duplicates: 1,
      messages: 0,
      failed: 0,
      remaining: 0,
      folderId: "6b1f9c2e-4d3a-5e8b-9c7d-1a2b3c4d5e6f",
      folderUrl: "/en-US/threads/private/6b1f9c2e-4d3a-5e8b-9c7d-1a2b3c4d5e6f",
    };
    const firstResponse: ResponseType<ChatImportPostResponseOutput> = {
      success: true,
      data: firstResult,
    };
    const secondResponse: ResponseType<ChatImportPostResponseOutput> = {
      success: true,
      data: { ...firstResult },
    };

    expect(
      shouldShowImportResult(firstResult, firstResponse, undefined, false),
    ).toBe(true);
    expect(
      shouldShowImportResult(firstResult, firstResponse, firstResponse, false),
    ).toBe(false);
    expect(
      shouldShowImportResult(
        secondResponse.data,
        secondResponse,
        firstResponse,
        false,
      ),
    ).toBe(true);
    expect(
      shouldShowImportResult(firstResult, firstResponse, firstResponse, true),
    ).toBe(true);
    expect(
      shouldShowImportResult(undefined, undefined, undefined, false),
    ).toBe(false);

    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.0 MB");
  });

  it("provides native non-empty translations without em dashes in all ten locales", () => {
    const requiredKeys = [
      "post.picker.prompt",
      "post.picker.choose",
      "post.picker.change",
      "post.picker.clear",
      "post.result.importAnother",
    ] as const;

    for (const locale of ALL_LOCALES) {
      const { t } = scopedTranslation.scopedT(locale);
      for (const key of requiredKeys) {
        const value = t(key);
        expect(value, `${locale} ${key}`).toBeTruthy();
        expect(value, `${locale} ${key}`).not.toBe(key);
        expect(value, `${locale} ${key}`).not.toContain("—");
      }
    }
  });
});
