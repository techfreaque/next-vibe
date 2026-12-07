import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";

/** Preload the lazy widget before showing its endpoint. */
export async function preloadEndpointWidget(
  endpoint: CreateApiEndpointAny,
): Promise<void> {
  const render =
    "render" in endpoint.fields ? endpoint.fields.render : undefined;
  if (
    typeof render === "function" &&
    "cliWidget" in render &&
    "preload" in render &&
    typeof render.preload === "function" &&
    "resolved" in render &&
    render.resolved === null
  ) {
    await render.preload();
  }
}
