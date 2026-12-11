/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { useForm } from "react-hook-form";

import { FormBoundaryReset } from "../../../../unified-ui/_shared/form-nesting";
import { Form } from "./form";

function Page({
  onOuter,
  onInner,
}: {
  onOuter: () => void;
  onInner: () => void;
}): JSX.Element {
  const outer = useForm<{ name: string }>({ defaultValues: { name: "" } });
  const inner = useForm<{ search: string }>({ defaultValues: { search: "" } });
  return (
    <Form form={outer} onSubmit={onOuter}>
      <input name="name" />
      <button type="submit" id="outer-save">
        save
      </button>
      <Form form={inner} onSubmit={onInner}>
        <input name="search" id="inner-search" />
        <button type="submit" id="inner-upload">
          upload
        </button>
        <button type="button" id="inner-plain">
          plain
        </button>
      </Form>
    </Form>
  );
}

// A record page embeds the files panel (its own endpoint form) inside the
// record's form. A <form> inside a <form> is dropped by the HTML parser and
// broke hydration; the inner one renders as <div role="form"> and its submit
// buttons still submit the inner form only (Enter is checked in the browser:
// jsdom does not route synthetic keydown to React here).
it("renders a nested form without a nested <form> and keeps each submit", async () => {
  const noop = (): void => undefined;
  const html = renderToString(<Page onOuter={noop} onInner={noop} />);
  expect(html.match(/<form/g)?.length).toBe(1);
  expect(html).toContain('role="form"');
  // Dialogs and popovers portal out of the outer form's DOM (they wrap their
  // content in FormBoundaryReset): a form there is a real <form> again.
  expect(
    renderToString(
      <Form>
        <FormBoundaryReset>
          <Form>
            <span />
          </Form>
        </FormBoundaryReset>
      </Form>,
    ),
  ).not.toContain('role="form"');

  const dom = new JSDOM("<!doctype html><body></body>");
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  container.innerHTML = html;

  const keys = [
    "window",
    "document",
    "Element",
    "HTMLButtonElement",
    "HTMLInputElement",
    "IS_REACT_ACT_ENVIRONMENT",
  ] as const;
  const previous = keys.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  const calls: string[] = [];
  const recoverableErrors: string[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      Element: dom.window.Element,
      HTMLButtonElement: dom.window.HTMLButtonElement,
      HTMLInputElement: dom.window.HTMLInputElement,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = hydrateRoot(
        container,
        <Page
          onOuter={() => calls.push("outer")}
          onInner={() => calls.push("inner")}
        />,
        {
          onRecoverableError: (error) => {
            recoverableErrors.push(String(error));
          },
        },
      );
    });
    expect(recoverableErrors).toEqual([]);

    const click = async (id: string): Promise<void> => {
      await act(async () => {
        dom.window.document.getElementById(id)?.click();
      });
    };
    await click("inner-upload");
    expect(calls).toEqual(["inner"]);
    await click("inner-plain");
    expect(calls).toEqual(["inner"]);
    await click("outer-save");
    expect(calls).toEqual(["inner", "outer"]);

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
