"use client";

import { useCallback, useRef, useState } from "react";

import { useWidgetContext } from "../_shared/use-widget-context";

export interface UseSubmitThenReturn {
  /**
   * Submits the widget's endpoint form and runs `then` only after the server
   * accepted it. Resolves to whether the form was saved. A call while one is
   * still running does nothing and resolves to `undefined`.
   */
  submitThen: (
    then: () => void | Promise<void>,
  ) => Promise<boolean | undefined>;
  /** True from the click until the second step is done. */
  isRunning: boolean;
}

/**
 * For every "Save and ..." button in a widget. `form.handleSubmit(callback)`
 * only validates and runs the callback; it never sends the endpoint form.
 */
export function useSubmitThen(): UseSubmitThenReturn {
  const { submitAndWait } = useWidgetContext();
  const running = useRef(false);
  const [isRunning, setIsRunning] = useState(false);

  const submitThen = useCallback(
    async (
      then: () => void | Promise<void>,
    ): Promise<boolean | undefined> => {
      if (!submitAndWait || running.current) {
        return undefined;
      }
      running.current = true;
      setIsRunning(true);
      try {
        const saved = await submitAndWait();
        if (saved) {
          await then();
        }
        return saved;
      } finally {
        running.current = false;
        setIsRunning(false);
      }
    },
    [submitAndWait],
  );

  return { submitThen, isRunning };
}
