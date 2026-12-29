import { expect, it, mock } from "bun:test";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { LoggerContext } from "next-vibe/logger/context";
import { createEndpointLogger } from "next-vibe/logger/server";
import { renderToStaticMarkup } from "react-dom/server";

import definitions from "./definition";

let response: { tree?: string; totalFiles?: number; totalDirs?: number } = {};

it("renders a chat tool card before the tree arrives and then shows its mounts", async () => {
  const context = {
    ...(await import("next-vibe/unified-ui/_shared/use-widget-context")),
  };

  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    ...context,
    useWidgetValue: (): typeof response => response,
    useWidgetTranslation:
      () =>
      (key: string): string =>
        key,
    useWidgetDisabled: (): boolean => true,
    useWidgetNavigation: (): { canGoBack: boolean } => ({ canGoBack: false }),
    useWidgetLocale: (): CountryLanguage => defaultLocale,
  }));

  const { CortexTreeWidget } = await import("./widget");
  const logger = createEndpointLogger(false, defaultLocale);
  const render = (): string =>
    renderToStaticMarkup(
      <LoggerContext.Provider value={logger}>
        <CortexTreeWidget field={definitions.GET.fields} />
      </LoggerContext.Provider>,
    );
  expect(render()).not.toContain("<pre");
  response = { tree: "/documents/example", totalFiles: 1, totalDirs: 1 };
  expect(render()).toContain("/documents/example");
  expect(render()).toContain(">Documents</span>");
  expect(render().match(/<button\b[^>]*type="button"/g)).toHaveLength(3);
  response = { tree: "", totalFiles: 0, totalDirs: 0 };
  expect(render()).toContain("<pre");
});
