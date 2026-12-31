import type { Plugin } from "vite";

export function devDataScope(
  file: string,
  sourcePrefix: string,
): "browser-data" | "route-index" | undefined {
  const path = file.replaceAll("\\", "/").split("?")[0];
  if (!path?.startsWith(sourcePrefix)) {
    return undefined;
  }
  if (
    path.startsWith(`${sourcePrefix}generated/`) &&
    path.endsWith("/routes/api-route-index.ts")
  ) {
    return "route-index";
  }
  if (
    path.endsWith("/definition.ts") ||
    /\/(?:i18n|layout-i18n)\/.*\.tsx?$/.test(path)
  ) {
    return "browser-data";
  }
  return undefined;
}

export function scopedDevDataHmr(sourcePrefix: string): Plugin {
  return {
    name: "vibe-scoped-dev-data-hmr",
    apply: "serve",
    enforce: "pre",
    transform(code, id) {
      if (
        this.environment.config.consumer !== "client" ||
        devDataScope(id, sourcePrefix) !== "browser-data"
      ) {
        return undefined;
      }
      // Importers can retain endpoint objects and dictionaries computed at module
      // evaluation. Only a tab with this boundary registered needs a fresh page.
      return {
        code: `${code}\nif (import.meta.hot) { import.meta.hot.accept(() => window.location.reload()); }\n`,
        map: null,
      };
    },
    hotUpdate: {
      order: "pre",
      handler({ file, type }) {
        if (
          this.environment.config.consumer === "server" &&
          type === "update" &&
          devDataScope(file, sourcePrefix)
        ) {
          // Nitro can send an unscoped browser reload for server-only edits.
          // The builder's SSR eviction hook reads these modules from the graph.
          return [];
        }
        return undefined;
      },
    },
  };
}
