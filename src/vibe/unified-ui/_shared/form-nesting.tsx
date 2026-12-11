"use client";

import { createContext, type JSX, type ReactNode, useContext } from "react";

/** Registers a slot host node with the form that owns it; returns the cleanup. */
export type FormSlotRegistry = (host: HTMLElement) => () => void;

/**
 * The nearest form's slot registry. A `SlotPortal` declared inside a form
 * renders its content (e.g. the form's submit button, moved into a /tools
 * control panel) into a host outside the form's DOM; registering the host
 * lets the form find that button again, e.g. for Enter in a field.
 */
const FormSlotContext = createContext<FormSlotRegistry | null>(null);

export function useFormSlotRegistry(): FormSlotRegistry | null {
  return useContext(FormSlotContext);
}

export function FormSlotProvider({
  register,
  children,
}: {
  register: FormSlotRegistry;
  children: ReactNode;
}): JSX.Element {
  return (
    <FormSlotContext.Provider value={register}>
      {children}
    </FormSlotContext.Provider>
  );
}

/**
 * True below a rendered `<form>` (or a nested form boundary) in the DOM.
 *
 * HTML forbids a `<form>` inside a `<form>`: the server HTML parser drops the
 * inner tag and hydration fails (record pages embed the files panel, its own
 * endpoint form, inside the record's form). The web `Form` reads this and
 * renders a nested form as a `<div role="form">` that submits itself.
 */
const FormNestingContext = createContext(false);

export function useInsideForm(): boolean {
  return useContext(FormNestingContext);
}

export function FormNestingProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <FormNestingContext.Provider value={true}>
      {children}
    </FormNestingContext.Provider>
  );
}

/**
 * Portals (dialogs, sheets, popovers) leave the DOM of the form they are
 * declared in, so a form inside them is a real top-level `<form>` again.
 */
export function FormBoundaryReset({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <FormNestingContext.Provider value={false}>
      <FormSlotContext.Provider value={null}>
        {children}
      </FormSlotContext.Provider>
    </FormNestingContext.Provider>
  );
}
