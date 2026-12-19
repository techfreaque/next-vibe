/**
 * A local stand-in for a public https media link, for tool tests.
 *
 * Media tools open only `https://` links. The server here speaks plain HTTP
 * on 127.0.0.1 (private targets are allowed under NODE_ENV=test), and the
 * global fetch is wrapped so `https://127.0.0.1:<port>/...` reaches it. No
 * outside calls; `stop()` restores fetch and closes the server.
 */

export interface PublicMediaServer {
  /** The https link the tool is given for `path`. */
  url: (path: string) => string;
  /** Paths requested so far (robots.txt included). */
  requested: string[];
  stop: () => void;
}

export function servePublicMedia(
  files: Record<string, { bytes: Buffer; contentType: string }>,
): PublicMediaServer {
  const requested: string[] = [];
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname;
      requested.push(path);
      const file = files[path];
      if (!file) {
        return new Response(null, { status: 404 });
      }
      return new Response(new Uint8Array(file.bytes), {
        headers: {
          "content-type": file.contentType,
          "content-length": String(file.bytes.length),
        },
      });
    },
  });
  const origin = `127.0.0.1:${String(server.port)}`;
  const originalFetch = globalThis.fetch;
  const wrapped = (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    const href =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (href.startsWith(`https://${origin}/`)) {
      // oxlint-disable-next-line restricted/no-raw-fetch -- external API: the local fixture server standing in for a public host
      return originalFetch(href.replace("https://", "http://"), init);
    }
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API: passthrough for every other request in the test
    return originalFetch(input, init);
  };
  globalThis.fetch = Object.assign(wrapped, {
    preconnect: originalFetch.preconnect,
  });
  return {
    url: (path) => `https://${origin}${path}`,
    requested,
    stop: () => {
      globalThis.fetch = originalFetch;
      void server.stop(true);
    },
  };
}
