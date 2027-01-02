/**
 * The generated registries import every route handler and every definition.
 * In the production server each one is a server entry of its own, and every
 * other module gets this bridge to it: a plain import would put the whole
 * registry into the module graph of each page and API route.
 */
"use strict";

const path = require("node:path");

const generated = path.resolve(__dirname, "../../../generated");

/** Entry name: the registry file and what the bridge exports in its place. */
const registries = {
  "vibe-route-handlers": {
    file: path.join(generated, "routes/handlers.ts"),
    exports: "getRouteHandler, isRouteExcludedFromBuild",
  },
  "vibe-definitions": {
    file: path.join(generated, "endpoints/endpoint.ts"),
    exports: "getEndpoint",
  },
  "vibe-definitions-dev": {
    file: path.join(generated, "endpoints/endpoint-dev.ts"),
    exports: "getDevEndpoint as getEndpoint",
  },
};

/** Marks the import of the entry itself, which keeps the real registry. */
const ENTRY_QUERY = "?vibe-server-entry";

/**
 * @this {{ resourcePath: string; emitError: (error: Error) => void }}
 * @returns {string}
 */
function nextServerRegistryLoader() {
  const registry = Object.values(registries).find(
    ({ file }) => file === this.resourcePath,
  );
  if (!registry) {
    this.emitError(new Error(`No server entry for ${this.resourcePath}`));
    return "";
  }
  return `export { ${registry.exports} } from "../../vibe/core/route/next-server-registry";`;
}

module.exports = nextServerRegistryLoader;
module.exports.registries = registries;
module.exports.ENTRY_QUERY = ENTRY_QUERY;
