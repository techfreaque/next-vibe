/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, setSystemTime } from "bun:test";
import { JSDOM } from "jsdom";
import {
  useHydrationClock,
  ViewerTimeZoneProvider,
} from "next-vibe/unified-ui/hooks/viewer-time-zone";
import { act, type JSX } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { getTimeGroup } from "../../thread-time-group";

function Section(): JSX.Element {
  const clock = useHydrationClock();
  return (
    <span>
      {getTimeGroup("2027-01-01T20:00:00Z", clock.hydrating, clock.now)}
    </span>
  );
}

it("takes over a page from history with the sections the server wrote", async () => {
  const written = Date.parse("2027-01-01T23:00:00Z");
  const app = (
    <ViewerTimeZoneProvider
      timeZone="America/Los_Angeles"
      renderedAt={written}
    >
      <Section />
    </ViewerTimeZoneProvider>
  );
  const dom = new JSDOM("<!doctype html><body></body>");
  const globals = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = globals.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  const errors: string[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    setSystemTime(written);
    container.innerHTML = renderToString(app);
    expect(container.textContent).toBe("today");

    // The browser shows the stored HTML again the next evening.
    setSystemTime(written + 22 * 3_600_000);
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = hydrateRoot(container, app, {
        onRecoverableError: (error) => {
          errors.push(String(error));
        },
      });
    });
    expect(errors).toEqual([]);
    // Once alive, the page counts from the real time again.
    expect(container.textContent).toBe("lastWeek");
  } finally {
    await act(async () => root?.unmount());
    setSystemTime();
    for (const [key, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    dom.window.close();
  }
});
