import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { JSX } from "react";

/**
 * Regression for prod React #185 (2026-11-30, thread pages): a subscriber
 * instance that is an ANCESTOR of the current owner instance of the same key
 * (ownership moved to a descendant after the first owner unmounted). The
 * owner's useEndpoint result is a fresh object on every render. When the
 * subscriber's snapshot followed every owner render, React's post-commit
 * snapshot check force-re-rendered the subscriber, which re-rendered the
 * owner, which produced yet another snapshot: an infinite synchronous loop.
 */

let renderCount = 0;
let readData = "first";
void mock.module("./use-endpoint-implementation", () => ({
  useEndpoint: (): { read: { data: string; isLoading: boolean } } => {
    renderCount++;
    // New object on every render with stable data, like React Query's
    // tracked result objects.
    return { read: { data: readData, isLoading: false } };
  },
}));
void mock.module("./query-key-builder", () => ({
  buildKey: (): string => "endpoint-test-key",
}));

const dom = new JSDOM("<!doctype html><html><body></body></html>");

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});

afterAll(() => {
  dom.window.close();
});

const user: JwtPayloadType = {
  isPublic: true,
  leadId: "fixture-lead",
  roles: [],
};

async function renderOwnershipMove(): Promise<{
  errors: string[];
  subscriberReads: () => string | null | undefined;
  rerender: (tick: number) => Promise<void>;
  unmount: () => Promise<void>;
}> {
  const { act, useState } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { useEndpointManaged } = await import("./use-endpoint-store");
  const { createEndpointLogger } = await import("next-vibe/logger/server");
  const { defaultLocale } = await import("next-vibe/core/i18n/core/config");
  const logger = createEndpointLogger(false, defaultLocale);
  const endpoints = {};

  function Use({
    withChild = false,
    tick = 0,
    testId,
  }: {
    withChild?: boolean;
    tick?: number;
    testId?: string;
  }): JSX.Element {
    const result = useEndpointManaged(endpoints, undefined, logger, user);
    // The descendant is created by this component's own render, so a forced
    // re-render of this subscriber re-renders the owner too.
    return (
      <div
        data-testid={testId}
        data-read={JSON.stringify(result.read ?? null)}
        data-tick={tick}
      >
        {withChild ? <Use /> : null}
      </div>
    );
  }

  let setPhase: (phase: number) => void = () => undefined;
  let setTick: (tick: number) => void = () => undefined;
  function App(): JSX.Element {
    const [phase, setP] = useState(0);
    const [tick, setT] = useState(0);
    setPhase = setP;
    setTick = setT;
    return (
      <>
        {/* First owner: mounted first, gone from phase 2. */}
        {phase < 2 ? <Use /> : null}
        {/* Mounted while the first owner is registered: a subscriber.
            Phase 3: its own child mounts and becomes the new owner. */}
        {phase >= 1 ? (
          <Use withChild={phase >= 3} tick={tick} testId="subscriber" />
        ) : null}
      </>
    );
  }

  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const errors: string[] = [];
  const run = async (fn: () => void): Promise<void> => {
    try {
      await act(async () => {
        fn();
      });
    } catch (error) {
      errors.push(String(error));
    }
  };
  await run(() => root.render(<App />));
  for (const phase of [1, 2, 3]) {
    await run(() => setPhase(phase));
  }
  return {
    errors,
    subscriberReads: () => {
      const raw = container
        .querySelector('[data-testid="subscriber"]')
        ?.getAttribute("data-read");
      if (!raw) {
        return undefined;
      }
      const parsed: { data?: string } | null = JSON.parse(raw);
      return parsed?.data ?? null;
    },
    rerender: (tick: number) => run(() => setTick(tick)),
    unmount: () => run(() => root.unmount()),
  };
}

describe("useEndpointManaged", () => {
  it("does not loop when a subscriber is an ancestor of the owner", async () => {
    readData = "first";
    const view = await renderOwnershipMove();
    renderCount = 0;
    for (let tick = 1; tick <= 3; tick++) {
      await view.rerender(tick);
    }
    await view.unmount();

    expect(view.errors).toEqual([]);
    // A few renders per tick, never the 50+ of an update-depth loop.
    expect(renderCount).toBeLessThan(30);
  });

  it("still delivers owner data changes to the ancestor subscriber", async () => {
    readData = "first";
    const view = await renderOwnershipMove();
    expect(view.subscriberReads()).toBe("first");

    readData = "second";
    await view.rerender(1);
    const afterChange = view.subscriberReads();
    await view.unmount();

    expect(view.errors).toEqual([]);
    expect(afterChange).toBe("second");
  });
});
