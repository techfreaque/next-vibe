import { expect, test } from "bun:test";
import { LoggerProvider } from "next-vibe/ui/hooks/logger-provider";
import { renderToStaticMarkup } from "react-dom/server";

import { appTileTone } from "./app-tones";
import type { ToolsApp } from "./apps";
import { ToolsAppLauncher } from "./launcher";

function app(key: string, group: ToolsApp["group"]): ToolsApp {
  return {
    key,
    label: key,
    icon: "wallet",
    defaultRoute: key,
    defaultScope: "company",
    group,
    sections: [],
    routes: new Set(),
    menuRoutes: new Set(),
    borrowedCategories: new Set(),
  };
}

test("the start page shows open tasks, then coloured apps, then the quiet links", () => {
  const apps = [app("bank", "money"), app("sales", "customers")];
  const html = renderToStaticMarkup(
    <LoggerProvider locale="en-US">
    <ToolsAppLauncher
      locale="en-US"
      apps={apps}
      visibleApps={apps}
      hrefOf={({ key }) => `/en-US/tools/${key}`}
      onOpen={() => undefined}
      onSaveApps={() => Promise.resolve(true)}
      attention={<p>open-tasks</p>}
      setup={<p>first-day</p>}
    />
    </LoggerProvider>,
  );
  for (const { key } of apps) {
    expect(html).toContain(appTileTone(key));
  }
  const order = [
    "open-tasks",
    'data-tools-app="bank"',
    'data-tools-app="sales"',
    "first-day",
    "Choose your apps",
  ].map((text) => html.indexOf(text));
  expect(order).not.toContain(-1);
  expect(order).toEqual(order.toSorted((left, right) => left - right));
  expect(html).toMatch(/<h1[^>]*class="[^"]*sr-only/u);
});
