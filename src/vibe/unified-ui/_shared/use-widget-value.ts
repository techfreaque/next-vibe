/**
 * useWidgetValue / useWidgetSelector
 * Granular Zustand selectors for widget endpoint response data.
 * Fully type-safe - ResponseOutput is inferred from the endpoint type, no casts needed.
 */

"use client";

import { useShallow } from "zustand/react/shallow";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { ReactWidgetContext } from "./react-types";
import { useWidgetContextStore } from "./use-widget-context";
import type { WidgetContextStore } from "./widget-context-store";

type ResponseOutput<TEndpoint extends CreateApiEndpointAny> =
  TEndpoint["types"]["ResponseOutput"];

function selectData<TEndpoint extends CreateApiEndpointAny>(
  state: WidgetContextStore<TEndpoint, ReactWidgetContext<TEndpoint>>,
): ResponseOutput<TEndpoint> | undefined {
  const response = state.context.response;
  return response?.success ? response.data : undefined;
}

/**
 * Subscribe to the full response data of this widget's endpoint.
 * Re-renders ONLY when the response changes (Zustand shallow equality).
 *
 *   const data = useWidgetValue<typeof definition.GET>();
 *   //    ^? ResponseOutput | undefined  (fully typed, no cast needed)
 *
 * For granular field subscriptions use useWidgetSelector instead.
 */
export function useWidgetValue<TEndpoint extends CreateApiEndpointAny>():
  | ResponseOutput<TEndpoint>
  | undefined {
  const store = useWidgetContextStore<TEndpoint>();
  return store(
    useShallow(
      (state: WidgetContextStore<TEndpoint, ReactWidgetContext<TEndpoint>>) =>
        selectData(state),
    ),
  );
}

/** A selector may build a new object: the same response keeps its result. */
function rememberLast<TEndpoint extends CreateApiEndpointAny, TSelected>(
  selector: (data: ResponseOutput<TEndpoint> | undefined) => TSelected,
): (
  state: WidgetContextStore<TEndpoint, ReactWidgetContext<TEndpoint>>,
) => TSelected {
  let last:
    | { data: ResponseOutput<TEndpoint> | undefined; value: TSelected }
    | undefined;
  return (state) => {
    const data = selectData(state);
    if (!last || last.data !== data) {
      last = { data, value: selector(data) };
    }
    return last.value;
  };
}

/**
 * Subscribe to a specific slice of the response data.
 * Re-renders when the selected slice changes (reference equality).
 * TSelected is inferred from the selector's return type - no second type param needed.
 *
 *   const total = useWidgetSelector<typeof definition.GET>()(d => d?.total ?? 0);
 *   //    ^? number  (inferred from selector)
 *
 *   const messages = useWidgetSelector<typeof definition.GET>()(d => d?.messages ?? []);
 *   //    ^? Message[]  (inferred from selector)
 *
 * The two-call syntax `useWidgetSelector<TEndpoint>()(selector)` is required because
 * TypeScript does not support partial type argument inference - you cannot specify
 * TEndpoint and have TSelected inferred from the selector in a single call.
 * The extra `()` costs nothing at runtime.
 */
export function useWidgetSelector<TEndpoint extends CreateApiEndpointAny>(): <
  TSelected,
>(
  selector: (data: ResponseOutput<TEndpoint> | undefined) => TSelected,
) => TSelected {
  const store = useWidgetContextStore<TEndpoint>();
  // A hook of its own: the store compares what was selected, not the response.
  return function useSelected<TSelected>(
    selector: (data: ResponseOutput<TEndpoint> | undefined) => TSelected,
  ): TSelected {
    return store(rememberLast(selector));
  };
}

/**
 * Subscribe to a single item inside a nested array in the response data.
 * Re-renders only when that item changes: in a list, one changed row must not
 * render all the others.
 *
 * Use this to avoid prop-drilling in list renderers.
 *
 *   const message = useWidgetItem<typeof definition.GET>()(
 *     (d) => d?.messages,   // pick the array from response
 *     (item) => item.id,    // key extractor (must return string | number)
 *     messageId,            // the key to find
 *   );
 *   //  ^? ChatMessage | undefined  (inferred from array element type)
 *
 * The three-call syntax `useWidgetItem<TEndpoint>()(arraySelector, keyFn, id)` mirrors
 * useWidgetSelector - TEndpoint must be explicit, TItem is inferred from the array selector.
 */
export function useWidgetItem<TEndpoint extends CreateApiEndpointAny>(): <
  TItem,
>(
  arraySelector: (
    data: ResponseOutput<TEndpoint> | undefined,
  ) => TItem[] | null | undefined,
  keyFn: (item: TItem) => string | number,
  id: string | number,
) => TItem | undefined {
  const store = useWidgetContextStore<TEndpoint>();
  // A hook of its own: the store compares the item, not the whole response.
  return function useItem<TItem>(
    arraySelector: (
      data: ResponseOutput<TEndpoint> | undefined,
    ) => TItem[] | null | undefined,
    keyFn: (item: TItem) => string | number,
    id: string | number,
  ): TItem | undefined {
    return store(
      (state: WidgetContextStore<TEndpoint, ReactWidgetContext<TEndpoint>>) =>
        arraySelector(selectData(state))?.find((item) => keyFn(item) === id),
    );
  };
}
