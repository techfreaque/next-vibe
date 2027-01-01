/// <reference path="../hooks/jsdom.d.ts" />

import { expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import { createRoot } from "react-dom/client";
import {
  Controller,
  type ControllerProps,
  FormProvider,
  useForm,
  type UseFormReturn,
} from "react-hook-form";

import { useEmptiedField } from "./use-emptied-field";

interface Period {
  from?: string;
  to?: string;
}

let form: UseFormReturn<Period>;

function Field(props: ControllerProps<Period, keyof Period>): JSX.Element {
  return <Controller {...props} render={useEmptiedField(props)} />;
}

function Page(): JSX.Element {
  form = useForm<Period>({ defaultValues: { from: "2027-01-01" } });
  return (
    <FormProvider {...form}>
      <Field
        control={form.control}
        name="from"
        render={({ field }) => <output id="from">{field.value}</output>}
      />
      <Field
        control={form.control}
        name="to"
        defaultValue="2027-12-31"
        render={({ field }) => <output id="to">{field.value}</output>}
      />
      <Controller
        control={form.control}
        name="from"
        render={({ field }) => <output id="plain">{field.value}</output>}
      />
    </FormProvider>
  );
}

it("shows a prefilled field as empty once code empties it", async () => {
  const dom = new JSDOM('<div id="root"></div>');
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
  };
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const text = (id: string): string | null | undefined =>
    dom.window.document.getElementById(id)?.textContent;
  const root = createRoot(dom.window.document.getElementById("root")!);
  try {
    await act(async () => root.render(<Page />));
    expect([text("from"), text("to")]).toEqual(["2027-01-01", "2027-12-31"]);

    await act(async () => form.setValue("from", undefined));
    expect(form.getValues("from")).toBeUndefined();
    expect(text("from")).toBe("");
    // The reason for the hook. Fails when the library does this itself.
    expect(text("plain")).toBe("2027-01-01");

    await act(async () => form.setValue("from", "2027-02-01"));
    expect(text("from")).toBe("2027-02-01");
  } finally {
    await act(async () => root.unmount());
    Object.assign(globalThis, previous, { IS_REACT_ACT_ENVIRONMENT: false });
  }
});
