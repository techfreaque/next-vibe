import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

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
 * autofill early. React does not notice and writes its own value over it at the
 * next update. Report such text once, like a change. An empty field never
 * reports: it must not replace a restored draft. Early edits of a textarea that
 * the server had filled stay lost: React resets those before any effect runs.
 */
export function useEarlyInput<T extends TextControl>(
  ref: RefObject<T | null>,
  report: (event: Event, element: T) => void,
): void {
  const early = useRef<string | null>(null);
  const checked = useRef(false);
  const reportRef = useRef(report);

  useLayoutEffect(() => {
    reportRef.current = report;
    if (!checked.current && ref.current) {
      checked.current = true;
      early.current = readEarlyInput(ref.current);
    }
  });

  // After the layout effects of the parents: a form or a draft is ready then.
  useEffect(() => {
    const element = ref.current;
    if (element && early.current !== null && element.value === early.current) {
      reportRef.current(new Event("input", { bubbles: true }), element);
    }
    early.current = null;
  }, [ref]);
}
