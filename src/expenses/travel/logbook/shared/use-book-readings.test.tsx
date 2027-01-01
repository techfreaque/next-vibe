/// <reference path="../../../../vibe/unified-ui/hooks/jsdom.d.ts" />

/**
 * What the boxes of the form hold, not only what the rule says: the form once
 * went on showing the newest reading after the rule had no answer any more.
 */

import { afterAll, afterEach, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

import { fitToDate, type OdometerReading } from "./odometer";
import type { DriveReadings } from "./use-book-readings";

const dom = new JSDOM("<!doctype html><body></body>", {
  url: "http://localhost:3000/",
});
const browserGlobals = {
  window: dom.window,
  document: dom.window.document,
  HTMLElement: dom.window.HTMLElement,
  IS_REACT_ACT_ENVIRONMENT: true,
};
const originals = Object.keys(browserGlobals).map((name) => ({
  name,
  descriptor: Object.getOwnPropertyDescriptor(globalThis, name),
}));
let close: (() => Promise<void>) | undefined;

beforeAll(() => {
  Object.assign(globalThis, browserGlobals);
});

afterEach(async () => {
  await close?.();
  close = undefined;
});

afterAll(() => {
  for (const { name, descriptor } of originals) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  dom.window.close();
});

const book: OdometerReading[] = [
  { id: "a", tripDate: "2026-12-24", odometerStart: 1000, odometerEnd: 1040 },
  { id: "b", tripDate: "2026-12-28", odometerStart: 1040, odometerEnd: 1085 },
];

async function openForm(defaultValues: DriveReadings = {}): Promise<{
  choose: (day: string, drives?: OdometerReading[]) => Promise<DriveReadings>;
  type: (name: keyof DriveReadings, value: number) => Promise<void>;
}> {
  const { createRoot } = await import("react-dom/client");
  const { useForm } = await import("react-hook-form");
  const { useBookReadings } = await import("./use-book-readings");
  const container = dom.window.document.createElement("div");
  const root = createRoot(container);
  const opened: { form?: UseFormReturn<FieldValues> } = {};

  function Page({
    day,
    drives,
  }: {
    day: string;
    drives: OdometerReading[];
  }): JSX.Element {
    const form = useForm<FieldValues>({ defaultValues });
    opened.form = form;
    form.register("odometerStart");
    form.register("odometerEnd");
    const fit = fitToDate(drives, { tripDate: day });
    useBookReadings(form, {
      odometerStart: fit.expectedStart,
      odometerEnd: fit.expectedEnd,
    });
    return <div />;
  }
  close = async (): Promise<void> => {
    await act(async () => root.unmount());
  };
  return {
    choose: async (day, drives = book) => {
      await act(async () => {
        root.render(<Page day={day} drives={drives} />);
      });
      return {
        odometerStart: opened.form?.getValues("odometerStart"),
        odometerEnd: opened.form?.getValues("odometerEnd"),
      };
    },
    type: async (name, value) => {
      await act(async () => {
        opened.form?.setValue(name, value, { shouldDirty: true });
      });
    },
  };
}

it("drops the newest reading when the day is before all other drives", async () => {
  const page = await openForm();
  expect(await page.choose("2027-01-01")).toEqual({
    odometerStart: 1085,
    odometerEnd: undefined,
  });
  expect(await page.choose("2026-12-22")).toEqual({
    odometerStart: undefined,
    odometerEnd: 1000,
  });
  expect(await page.choose("2026-12-26")).toEqual({
    odometerStart: 1040,
    odometerEnd: undefined,
  });
});

it("empties the boxes for a car without drives", async () => {
  const page = await openForm();
  await page.choose("2027-01-01");
  expect(await page.choose("2027-01-01", [])).toEqual({
    odometerStart: undefined,
    odometerEnd: undefined,
  });
});

it("keeps what the person typed and what the opener filled in", async () => {
  const page = await openForm();
  await page.choose("2027-01-01");
  await page.type("odometerStart", 1200);
  expect((await page.choose("2026-12-22")).odometerStart).toBe(1200);
  await close?.();

  const prefilled = { odometerStart: 1100, odometerEnd: 1150 };
  const missing = await openForm(prefilled);
  expect(await missing.choose("2026-12-22")).toEqual(prefilled);
});
