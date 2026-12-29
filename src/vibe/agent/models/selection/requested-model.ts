export interface ModelRetirement {
  model: string;
  successor: string;
}

export interface ModelRequest {
  name: string;
  pausedUntil?: number;
}

/** An explicit id remains the selection even when the runnable list is empty. */
export function resolveRequestedModel<T extends { id: string }>(
  requested: string | null | undefined,
  offered: readonly T[],
  catalog: Readonly<Record<string, ModelRequest>>,
):
  | { status: "automatic" }
  | { status: "ready"; model: T }
  | { status: "unavailable"; id: string; request: ModelRequest }
  | { status: "unknown"; id: string } {
  if (requested === null || requested === undefined) {
    return { status: "automatic" };
  }
  const model = offered.find(({ id }) => id === requested);
  if (model) {
    return { status: "ready", model };
  }
  const request = Object.hasOwn(catalog, requested)
    ? catalog[requested]
    : undefined;
  return request
    ? { status: "unavailable", id: requested, request }
    : { status: "unknown", id: requested };
}
