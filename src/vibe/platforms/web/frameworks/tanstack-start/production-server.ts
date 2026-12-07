import type { Register } from "@tanstack/react-router";
import {
  createServerEntry,
  createStartHandler,
  defaultRenderHandler,
  defaultStreamHandler,
  type RequestHandler,
} from "@tanstack/react-start/server";

const fetch: RequestHandler<Register> = createStartHandler((context) =>
  // Start discards the HEAD response body. Render it without a stream so
  // Bun never has to cancel React's direct stream during SSR cleanup.
  context.request.method === "HEAD"
    ? defaultRenderHandler(context)
    : defaultStreamHandler(context),
);

export default createServerEntry<Register>({ fetch });
