import {
  type ChangeEvent,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

import { claimEarlyFormText } from "../lib/form-submit-queue";

type TextControl = HTMLInputElement | HTMLTextAreaElement;

/** What a person or the browser put into the field before React started, or null. */
function readEarlyInput(element: TextControl): string | null {
  if (element.type === "file" || element.type === "hidden") {
    return null;
  }
  // An untouched field follows its default, which React has just set to its own
  // value. The browser cleans some values (colour, date): let it clean both.
  const untouched =
    element instanceof HTMLInputElement
      ? document.createElement("input")
      : document.createElement("textarea");
  if (untouched instanceof HTMLInputElement) {
    untouched.type = element.type;
  }
  untouched.defaultValue = element.defaultValue;
  return element.value === "" || element.value === untouched.value
    ? null
    : element.value;
}

/**
 * The server sends the field before React runs, so people type and browsers
 * autofill early. Report the live value or recover the edit that the head script
 * saw before React initialized the control. An untouched empty value stays out
 * of the form state so it cannot erase a restored draft.
 */
export function useEarlyInput<T extends TextControl>(
  ref: RefObject<T | null>,
  report: (event: Event | ChangeEvent<T>, element: T) => void,
): (event: ChangeEvent<T>) => void {
  const early = useRef<string | null>(null);
  const checked = useRef(false);
  const reportRef = useRef(report);

  useLayoutEffect(() => {
    reportRef.current = report;
    const element = ref.current;
    if (!checked.current && element) {
      checked.current = true;
      const captured = claimEarlyFormText(element);
      early.current = readEarlyInput(element) ?? captured ?? null;
    }
  });

  // After the layout effects of the parents: a form or a draft is ready then.
  useEffect(() => {
    const element = ref.current;
    const value = early.current;
    early.current = null;
    if (!element || value === null) {
      return;
    }
    if (element.value !== value) {
      element.value = value;
    }
    reportRef.current(new Event("input", { bubbles: true }), element);
  }, [ref]);

  return (event) => {
    early.current = null;
    report(event, event.currentTarget);
  };
}
