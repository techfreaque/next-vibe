/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, setSystemTime } from "bun:test";
import { JSDOM } from "jsdom";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ViewerTimeZoneProvider } from "next-vibe/unified-ui/hooks/viewer-time-zone";
import { act, type JSX } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { useFreeUseNotice } from "./use-notice";

const allowance = {
  scope: "slot" as const,
  remaining: 0,
  resetsAt: "2026-12-30T16:30:00.000Z",
};

function Notice(): JSX.Element {
  const { notice } = useFreeUseNotice(allowance, defaultLocale);
  return <p>{notice.when}</p>;
}

function Page({ renderedAt }: { renderedAt: number }): JSX.Element {
  return (
    <ViewerTimeZoneProvider timeZone="Europe/Vienna" renderedAt={renderedAt}>
      <Notice />
    </ViewerTimeZoneProvider>
  );
}

it("takes a countdown over from the server when a minute passed on the way, then goes on", async () => {
  const dom = new JSDOM("<!doctype html><body></body>");
  const { document } = dom.window;
  const names = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = names.map(
    (name): [string, PropertyDescriptor | undefined] => [
      name,
      Object.getOwnPropertyDescriptor(globalThis, name),
    ],
  );
  try {
    const renderedAt = new Date("2026-12-30T16:25:59.000Z");
    setSystemTime(renderedAt);
    const page = <Page renderedAt={renderedAt.getTime()} />;
    const container = document.createElement("div");
    container.innerHTML = renderToString(page);
    expect(container.textContent).toContain("in 5 minutes");

    setSystemTime(new Date("2026-12-30T16:26:01.000Z"));
    Object.assign(globalThis, {
      window: dom.window,
      document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    const mismatches: string[] = [];
    const root = await act(async () =>
      hydrateRoot(container, page, {
        onRecoverableError: (error) => mismatches.push(String(error)),
      }),
    );
    expect(mismatches).toEqual([]);
    expect(container.textContent).toContain("in 4 minutes");
    await act(async () => root.unmount());
  } finally {
    setSystemTime();
    for (const [name, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    }
    dom.window.close();
  }
});
