"use client";

import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import {
  getCurrentPathname,
  getCurrentSearch,
  getHistoryNavState,
} from "next-vibe/ui/lib/location";
import { useContext, useEffect } from "react";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { WidgetData } from "../../core/utils/json";
import { AddressStateContext } from "../_shared/address-state-context";
import { useToolPageNested } from "../templates/control-panel/context";
import { navigationField } from "./navigation-data";
import { encodeNavigationParams } from "./navigation-url-state";

/**
 * The address with the chosen request fields in it, or undefined when a value
 * does not belong there (too long, or named like a secret).
 */
export function withRequestParams(
  search: URLSearchParams,
  endpoint: CreateApiEndpointAny,
  chosen: Record<string, WidgetData>,
): URLSearchParams | undefined {
  const encoded = encodeNavigationParams(endpoint, { data: chosen });
  if (!encoded) {
    return undefined;
  }
  const next = new URLSearchParams(search);
  for (const key of Object.keys(chosen)) {
    for (const suffix of ["", "[]", ":bool"]) {
      next.delete(`arg.${key}${suffix}`);
    }
  }
  for (const [key, value] of Object.entries(encoded)) {
    next.set(`arg.${key}`, value);
  }
  return next;
}

/** The part of a read form this needs. */
interface WatchedForm {
  watch: (
    onChange: (
      values: Record<string, WidgetData>,
      change: { name?: string },
    ) => void,
  ) => { unsubscribe: () => void };
  getFieldState: (name: string) => { isDirty: boolean };
  getValues: () => Record<string, WidgetData>;
}

/**
 * Keeps what a person picks on a report or a list with its own layout in the
 * address, so Back, reload and a shared link show the same. Other lists do this
 * in `useResourceRead`.
 */
export function useRequestInAddress(
  endpoint: CreateApiEndpointAny | undefined,
  form: WatchedForm | undefined,
  enabled: boolean,
): void {
  const nested = useToolPageNested();
  const active = useContext(AddressStateContext) && !nested && enabled;
  const { replaceState } = useSilentHistory();
  useEffect(() => {
    if (!active || !endpoint || !form) {
      return undefined;
    }
    const pathname = getCurrentPathname();
    const sync = (
      values: Record<string, WidgetData>,
      name: string | undefined,
    ): void => {
      if (
        !name ||
        !navigationField(endpoint.requestSchema, name) ||
        getCurrentPathname() !== pathname
      ) {
        return;
      }
      const previous = new URLSearchParams(getCurrentSearch());
      const next = withRequestParams(previous, endpoint, {
        [name]: values[name],
      })?.toString();
      if (next !== undefined && next !== previous.toString()) {
        replaceState(
          `${pathname}${next ? `?${next}` : ""}`,
          getHistoryNavState() ?? "",
        );
      }
    };
    // The widget's own effects run first and may have changed a field already.
    const current = form.getValues();
    for (const name of Object.keys(current)) {
      if (form.getFieldState(name).isDirty) {
        sync(current, name);
      }
    }
    // From here on every change counts: a widget that sets a choice itself
    // does not mark the field as touched.
    const subscription = form.watch((values, { name }) => sync(values, name));
    return (): void => subscription.unsubscribe();
  }, [active, endpoint, form, replaceState]);
}
