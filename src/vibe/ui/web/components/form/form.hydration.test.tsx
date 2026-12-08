/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX, lazy, Suspense } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { useForm, useFormContext } from "react-hook-form";

import { Form } from "./form";

function PasswordField(): JSX.Element {
  // Real field widgets read the form through context.
  const { register } = useFormContext<{ password: string }>();
  return <input type="password" {...register("password")} />;
}

function SignupForm({
  Field,
}: {
  Field: React.ComponentType;
}): JSX.Element {
  const form = useForm<{ password: string }>({
    defaultValues: { password: "" },
  });
  // The owner re-creates the field elements on every render, like
  // EndpointRenderer does.
  return (
    <Form form={form}>
      <Suspense fallback={null}>
        <Field />
      </Suspense>
    </Form>
  );
}

// react-hook-form flips `isReady` in a layout effect right after hydration.
// As a sync update it re-renders the form owner, and React replaces lazy field
// widgets whose chunk is still loading with the empty fallback (the signup
// password field blanked ~300 ms on Next). patches/react-hook-form@7.91.0.patch
// makes it a transition, which keeps the server HTML until the chunk is in.
it("keeps a lazy field's server HTML while its chunk loads after hydration", async () => {
  const serverField = lazy(() => Promise.resolve({ default: PasswordField }));
  // Resolve the server lazy before rendering, as the SSR preload does.
  renderToString(
    <Suspense fallback={null}>
      {(() => {
        const Prime = serverField;
        return <Prime />;
      })()}
    </Suspense>,
  );
  await Promise.resolve();
  await Promise.resolve();
  const html = renderToString(<SignupForm Field={serverField} />);
  expect(html).toContain('type="password"');

  let releaseChunk: () => void = () => undefined;
  const chunk = new Promise<{ default: typeof PasswordField }>((resolve) => {
    releaseChunk = (): void => resolve({ default: PasswordField });
  });
  const clientField = lazy(() => chunk);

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
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = hydrateRoot(container, <SignupForm Field={clientField} />, {
        onRecoverableError: (error) => {
          recoverableErrors.push(String(error));
        },
      });
    });
    // Chunk still loading: the server input must still be on screen.
    expect(container.querySelector("input")).toBe(serverInput);

    await act(async () => {
      releaseChunk();
      await chunk;
    });
    expect(container.querySelector("input")).toBe(serverInput);
    expect(container.querySelector("form")?.hasAttribute("data-hydrated")).toBe(
      true,
    );
    expect(recoverableErrors).toEqual([]);
  } finally {
    await act(async () => {
      root?.unmount();
    });
    for (const [key, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
  }
});
