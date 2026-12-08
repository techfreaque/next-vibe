/// <reference path="../hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import {
  act,
  type ComponentType,
  type JSX,
  lazy,
  type ReactNode,
  Suspense,
  useLayoutEffect,
  useState,
} from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { lazyWidget } from "./lazy-widget";
import { HydrationHold } from "./lazy-widget-hmr";

interface FieldProps {
  round: number;
}

function PasswordField({ round }: FieldProps): JSX.Element {
  return <input type="password" data-round={round} />;
}

function Page({
  Widget,
}: {
  Widget: ComponentType<FieldProps>;
}): JSX.Element {
  // A layout-effect state update right after hydration is a sync update: it
  // re-renders the widget's parent with new props, like EndpointsPage does
  // once its stores and the form's `data-hydrated` flag settle.
  const [round, setRound] = useState(0);
  useLayoutEffect(() => {
    setRound(1);
  }, []);
  return (
    <main>
      <Widget round={round} />
    </main>
  );
}

type Chunk = Promise<{ default: typeof PasswordField }>;

/**
 * Server-renders with the widget's module already loaded, then hydrates with
 * a client widget whose chunk stays in flight until released.
 */
async function hydrateWhileChunkLoads(
  root: (page: ReactNode) => ReactNode,
  serverWidget: ComponentType<FieldProps>,
  makeClientWidget: (chunk: Chunk) => ComponentType<FieldProps>,
): Promise<{ keptServerInput: boolean; finalRound: string | null }> {
  const html = renderToString(root(<Page Widget={serverWidget} />));
  expect(html).toContain('type="password"');

  let releaseChunk: () => void = () => undefined;
  const chunk: Chunk = new Promise((resolve) => {
    releaseChunk = (): void => resolve({ default: PasswordField });
  });
  const clientWidget = makeClientWidget(chunk);

  const dom = new JSDOM("<!doctype html><body></body>");
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  container.innerHTML = html;
  const serverInput = container.querySelector("input");

  const keys = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"] as const;
  const previous = keys.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  const recoverableErrors: string[] = [];
  let reactRoot: ReturnType<typeof hydrateRoot> | undefined;
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      reactRoot = hydrateRoot(container, root(<Page Widget={clientWidget} />), {
        onRecoverableError: (error) => {
          recoverableErrors.push(String(error));
        },
      });
    });
    const keptServerInput = container.querySelector("input") === serverInput;
    await act(async () => {
      releaseChunk();
      await chunk;
    });
    expect(recoverableErrors).toEqual([]);
    return {
      keptServerInput,
      finalRound:
        container.querySelector("input")?.getAttribute("data-round") ?? null,
    };
  } finally {
    await act(async () => {
      reactRoot?.unmount();
    });
    for (const [key, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
  }
}

async function preloadedLazyWidget(): Promise<ComponentType<FieldProps>> {
  const widget = lazyWidget(async () => ({ default: PasswordField }));
  await widget.preload();
  return widget;
}

/** The shape WidgetRenderer's `w()` renders for a built-in widget. */
function builtinWidget(
  Field: ComponentType<FieldProps>,
  load: (() => Promise<ComponentType<FieldProps>>) | null,
): ComponentType<FieldProps> {
  return function BuiltinWidget({ round }: FieldProps): JSX.Element {
    return (
      <>
        <HydrationHold load={load} />
        <Suspense fallback={null}>
          <Field round={round} />
        </Suspense>
      </>
    );
  };
}

const asIs = (page: ReactNode): ReactNode => page;
// Routes and layouts wrap pages in Suspense: React commits that boundary in
// its own hydration pass, and its effects then update the widget's parent.
const inBoundary = (page: ReactNode): ReactNode => (
  <Suspense fallback={null}>{page}</Suspense>
);

for (const [label, root] of [
  ["the page is the hydration root", asIs],
  ["the page sits in an enclosing boundary", inBoundary],
] as const) {
  it(`lazyWidget keeps its server HTML while its chunk loads when ${label}`, async () => {
    const result = await hydrateWhileChunkLoads(
      root,
      await preloadedLazyWidget(),
      (chunk) => lazyWidget(() => chunk),
    );
    expect(result.keptServerInput).toBe(true);
    expect(result.finalRound).toBe("1");
  });

  it(`a built-in React.lazy widget keeps its server HTML while its chunk loads when ${label}`, async () => {
    const result = await hydrateWhileChunkLoads(
      root,
      builtinWidget(PasswordField, null),
      (chunk) => {
        let pending: Promise<ComponentType<FieldProps>> | null = null;
        return builtinWidget(
          lazy(() => chunk),
          () => {
            pending ??= chunk.then((mod) => mod.default);
            return pending;
          },
        );
      },
    );
    expect(result.keptServerInput).toBe(true);
    expect(result.finalRound).toBe("1");
  });
}
