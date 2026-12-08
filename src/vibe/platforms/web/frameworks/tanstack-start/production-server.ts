import type { Register } from "@tanstack/react-router";
import {
  createServerEntry,
  createStartHandler,
  defaultRenderHandler,
  defaultStreamHandler,
  type RequestHandler,
} from "@tanstack/react-start/server";

import {
  handleImageOptimizerRequest,
  isImageOptimizerRequest,
} from "./image-optimizer";
import { compressResponse } from "./response-compression";

const startFetch: RequestHandler<Register> = createStartHandler((context) =>
  // Start discards the HEAD response body. Render it without a stream so
  // Bun never has to cancel React's direct stream during SSR cleanup.
  context.request.method === "HEAD"
    ? defaultRenderHandler(context)
    : defaultStreamHandler(context),
);

// next/image URLs (`/_next/image`) get resized like on the Next build.
// Rendered responses are gzipped like Next's `compress`; static files come
// precompressed from Nitro.
const fetch: RequestHandler<Register> = async (request, options) =>
  isImageOptimizerRequest(request)
    ? handleImageOptimizerRequest(request)
    : compressResponse(request, await startFetch(request, options));

export default createServerEntry<Register>({ fetch });
