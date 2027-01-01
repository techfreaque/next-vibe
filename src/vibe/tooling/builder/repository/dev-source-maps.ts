/**
 * Keeps the source maps that Vite writes into every module small.
 *
 * Two thirds of what a page loaded in development were maps: each carries the
 * whole source again, and the largest belong to libraries. A debugger gets the
 * map of every script when it opens a tab, so each call of an agent's browser
 * tool moved up to 60 MB and kept the browser busy for all tabs. Our own files
 * keep their line numbers, libraries have no map.
 */

import type { Plugin, TransformResult } from "vite";

const LIBRARY = /\/node_modules\/|\/deps\//;

export function withSmallSourceMap(
  url: string,
  result: TransformResult,
): TransformResult {
  const { map } = result;
  // The body differs from the one Vite counted, and so does a cached copy.
  const etag = result.etag?.replace(/"$/, '-s"');
  // Without a map Vite would write one that carries the source again.
  if (LIBRARY.test(url) || !map || !("version" in map)) {
    return { ...result, etag, map: { mappings: "" } };
  }
  const json = JSON.stringify({ ...map, sourcesContent: undefined });
  return {
    ...result,
    etag,
    map: {
      ...map,
      sourcesContent: [],
      toString: () => json,
      toUrl: () =>
        `data:application/json;base64,${Buffer.from(json).toString("base64")}`,
    },
  };
}

export function devSourceMaps(): Plugin {
  return {
    name: "vibe-dev-source-maps",
    apply: "serve",
    configureServer(server): void {
      const { client } = server.environments;
      const transformRequest = client.transformRequest.bind(client);
      client.transformRequest = async (
        url,
      ): ReturnType<typeof transformRequest> => {
        const result = await transformRequest(url);
        return result && withSmallSourceMap(url, result);
      };
    },
  };
}
