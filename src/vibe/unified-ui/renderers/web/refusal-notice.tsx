"use client";

import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { FormAlert } from "next-vibe/ui/components/form/form-alert";
import { type JSX, useEffect, useRef, useState } from "react";

import type {
  ErrorResponseType,
  ResponseType,
} from "../../../core/route/response.schema";
import type { WidgetData } from "../../../core/utils/json";
import type { RefusalLines } from "../../_shared/refusal-line";

/** Time a widget's own error line or a toast has to appear first. */
const OWN_MESSAGE_MS = 150;

function isShown(element: Element | null): boolean {
  return element !== null && element.getClientRects().length > 0;
}

/** The notice in the browser page; null in the terminal and the native app. */
function pageElement(own: DivRefObject | null): Element | null {
  return typeof Element !== "undefined" && own instanceof Element ? own : null;
}

function formOf(own: Element): Element | null {
  return own.closest("form") ?? own.parentElement;
}

/** Texts of the alerts a form shows, without the notice itself. */
export function shownAlerts(own: Element): Set<string> {
  const texts = new Set<string>();
  for (const alert of formOf(own)?.querySelectorAll('[role="alert"]') ?? []) {
    const text = alert.textContent?.trim();
    if (text && !own.contains(alert) && isShown(alert)) {
      texts.add(text);
    }
  }
  return texts;
}

/**
 * Whether the person can already read this refusal: its text anywhere on the
 * page (an error line, a toast), or an alert the form has only shown since the
 * save was sent, in other words. `own` is the notice below and does not count.
 */
export function isRefusalShown(
  message: string,
  own: Element,
  alertsBefore: ReadonlySet<string>,
): boolean {
  for (const text of shownAlerts(own)) {
    if (!alertsBefore.has(text)) {
      return true;
    }
  }
  const page = own.ownerDocument;
  const texts = page.createTreeWalker(page.body, 4 /* SHOW_TEXT */);
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    if (
      node.textContent?.includes(message) &&
      !own.contains(node) &&
      isShown(node.parentElement)
    ) {
      return true;
    }
  }
  return false;
}

/**
 * The form's own line can stand above what a phone shows: the save button is
 * at the end, so the person saw nothing happen. Brings that line into view.
 */
export function showRefusalLine(message: string, own: Element): void {
  const line = [
    ...(formOf(own)?.querySelectorAll('[role="alert"]') ?? []),
  ].find((alert) => isShown(alert) && alert.textContent?.includes(message));
  if (!line) {
    return;
  }
  const { top, bottom } = line.getBoundingClientRect();
  const height = own.ownerDocument.defaultView?.innerHeight ?? bottom;
  if (top < 0 || bottom > height) {
    line.scrollIntoView({ block: "center" });
  }
}

/**
 * A refusal that stands at a field is read there: brings the first such field
 * into view and puts the cursor into it. False when no field is marked.
 */
export function showWrongField(own: Element): boolean {
  const field = [
    ...(formOf(own)?.querySelectorAll('[aria-invalid="true"]') ?? []),
  ].find(isShown);
  if (!field) {
    return false;
  }
  // With its label, and the message that stands below it.
  // Instant: the page's smooth scroll stops when the focus moves.
  (field.closest("[data-field]") ?? field).scrollIntoView({
    block: "center",
    behavior: "instant",
  });
  if (field instanceof HTMLElement) {
    field.focus({ preventScroll: true });
  }
  return true;
}

/**
 * Says why a save was refused when the form's widget has no place for it.
 * About a hundred widgets have a save button and no error line: the button
 * went back to normal and the person was told nothing (12-27).
 */
export function RefusalNotice({
  response,
  isSubmitting,
  lines,
}: {
  response: ResponseType<WidgetData> | undefined;
  isSubmitting: boolean | undefined;
  lines: RefusalLines;
}): JSX.Element {
  const ref = useRef<DivRefObject>(null);
  const [shown, setShown] = useState<ErrorResponseType | null>(null);
  const alertsBefore = useRef<ReadonlySet<string>>(new Set());
  const refusal = response?.success === false ? response : null;

  useEffect(() => {
    const own = isSubmitting ? pageElement(ref.current) : null;
    if (own) {
      alertsBefore.current = shownAlerts(own);
    }
  }, [isSubmitting]);

  useEffect(() => {
    if (!refusal) {
      return undefined;
    }
    const timer = globalThis.setTimeout(() => {
      const own = pageElement(ref.current);
      const told = own
        ? isRefusalShown(refusal.message, own, alertsBefore.current)
        : lines.any();
      const atField = own !== null && showWrongField(own);
      if (!told) {
        setShown(refusal);
      } else if (own && !atField) {
        showRefusalLine(refusal.message, own);
      }
    }, OWN_MESSAGE_MS);
    return (): void => {
      globalThis.clearTimeout(timer);
    };
  }, [refusal, lines]);

  const visible = refusal !== null && shown === refusal;
  useEffect(() => {
    if (!visible || !refusal) {
      return undefined;
    }
    const own = pageElement(ref.current);
    if (!own) {
      const removeIfTold = (): void => {
        if (lines.any()) {
          setShown(null);
        }
      };
      const stop = lines.subscribe(removeIfTold);
      removeIfTold();
      return stop;
    }
    if (!showWrongField(own)) {
      // The wrapper has no box of its own, so that it adds no gap
      own.firstElementChild?.scrollIntoView({ block: "nearest" });
    }
    // A toast or error line that came later says it too: never twice
    const others = new MutationObserver(() => {
      if (isRefusalShown(refusal.message, own, alertsBefore.current)) {
        setShown(null);
      }
    });
    others.observe(own.ownerDocument.body, { childList: true, subtree: true });
    return (): void => {
      others.disconnect();
    };
  }, [visible, refusal, lines]);

  return (
    <Div ref={ref} className="contents">
      {visible && (
        <FormAlert
          alert={{
            variant: "destructive",
            message: { message: refusal.message },
          }}
        />
      )}
    </Div>
  );
}
