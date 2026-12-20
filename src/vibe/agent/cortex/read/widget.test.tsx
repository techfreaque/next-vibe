import { expect, it, mock } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import definitions from "./definition";

let response:
  | {
      responsePath?: string;
      content?: string;
      size?: number;
      truncated?: boolean;
      readonly?: boolean;
      nodeType?: string;
      updatedAt?: string;
    }
  | undefined = {};

it("renders without throwing when responsePath is missing and shows the file when present", async () => {
  const context = {
    ...(await import("next-vibe/unified-ui/_shared/use-widget-context")),
  };

  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    ...context,
    useWidgetValue: () => response,
    useWidgetTranslation: () => (key: string) => key,
    useWidgetDisabled: () => true,
    useWidgetNavigation: () => ({ canGoBack: false, push: () => undefined }),
    useWidgetResponse: () => undefined,
    useWidgetLogger: () => ({
      warn: () => undefined,
      error: () => undefined,
      info: () => undefined,
      debug: () => undefined,
    }),
    useWidgetLocale: () => "en-US",
    useWidgetUser: () => ({
      id: "test-user",
      isPublic: false,
      roles: [],
    }),
  }));

  const { CortexReadWidget } = await import("./widget");
  const render = (): string =>
    renderToStaticMarkup(<CortexReadWidget field={definitions.GET.fields} />);

  // Regression for prod 5T6USjpp73FbFiJs: an empty/wrapped response without
  // responsePath must not throw TypeError on responsePath.startsWith.
  response = {};
  expect(() => render()).not.toThrow();

  response = {
    responsePath: "/memories/notes.md",
    content: "Hello cortex",
    size: 12,
    truncated: false,
    readonly: false,
    nodeType: "file",
    updatedAt: "2026-12-20T14:00:00.000Z",
  };
  const html = render();
  expect(html).toContain("/memories/notes.md");
  expect(html).toContain("Hello cortex");
});
