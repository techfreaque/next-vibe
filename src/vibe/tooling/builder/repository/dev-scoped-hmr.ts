import type {
  EnvironmentModuleNode,
  HotPayload,
  InferCustomEventPayload,
  Plugin,
} from "vite";

import {
  describeReload,
  modulePath,
  SCOPED_ERROR_EVENT,
  SCOPED_RELOAD_EVENT,
  unacceptedChain,
} from "./dev-reload-scope";

/** Endpoint definitions, which a page keeps after it was given one. */
function isDefinition(file: string, sourcePrefix: string): boolean {
  const path = file.replaceAll("\\", "/").split("?")[0];
  return (
    path !== undefined &&
    path.startsWith(sourcePrefix) &&
    path.endsWith("/definition.ts")
  );
}

interface ScopedHmrOptions {
  sourcePrefix: string;
  /** Called for each reload that only reaches the tabs running the change. */
  onReload?: (files: string[], unacceptedChain: string[]) => void;
}

export interface ScopedHmr {
  plugin: Plugin;
  /** One message for many changed files. */
  reloadTabs: (files: string[]) => void;
}

/**
 * Keep a change inside the tabs that loaded the changed code.
 *
 * Every sender in the dev server (Vite, Nitro, React Refresh) uses the one
 * browser channel, so this is where a message to all tabs becomes a question
 * each tab answers for itself (dev-tab-updates.ts). Messages that name no file
 * concern the whole server and pass through.
 */
export function scopedDevHmr(options: ScopedHmrOptions): ScopedHmr {
  // For a new file Vite updates the modules that failed to import it.
  const createdFor = new Map<string, EnvironmentModuleNode[]>();
  let reloadTabs: ScopedHmr["reloadTabs"] | undefined;

  const plugin: Plugin = {
    name: "vibe-scoped-dev-hmr",
    apply: "serve",
    enforce: "pre",
    configureServer(server) {
      const client = server.environments.client;
      const send = client.hot.send.bind(client.hot);
      const modulesOf = (file: string): EnvironmentModuleNode[] => [
        ...(client.moduleGraph.getModulesByFile(file) ?? []),
      ];

      const reload = (files: string[]): void => {
        const changed = files.flatMap((file) => {
          const created = createdFor.get(file) ?? [];
          createdFor.delete(file);
          return [...modulesOf(file), ...created];
        });
        if (changed.length === 0) {
          return;
        }
        const timestamp = Date.now();
        const invalidated = new Set<EnvironmentModuleNode>();
        for (const mod of changed) {
          client.moduleGraph.invalidateModule(
            mod,
            invalidated,
            timestamp,
            true,
          );
        }
        const { scope, updates } = describeReload(changed, timestamp);
        // Tailwind registers the files it scans without an id. No tab can
        // request those, they only matter for the stylesheet's update.
        if (scope.changed.length > 0 && changed.some((mod) => mod.id)) {
          options.onReload?.(files, unacceptedChain(scope));
          send({ type: "custom", event: SCOPED_RELOAD_EVENT, data: scope });
        }
        if (updates.length > 0) {
          send({ type: "update", updates });
        }
      };

      reloadTabs = reload;

      const scopedSend = (payload: HotPayload): void => {
        if (payload.type === "full-reload" && payload.triggeredBy) {
          reload([payload.triggeredBy.replaceAll("\\", "/")]);
          return;
        }
        if (payload.type === "error" && payload.err.id) {
          const paths = modulesOf(modulePath(payload.err.id)).map((mod) =>
            modulePath(mod.url),
          );
          if (paths.length > 0) {
            send({
              type: "custom",
              event: SCOPED_ERROR_EVENT,
              data: { paths, err: payload.err },
            });
            return;
          }
        }
        send(payload);
      };
      client.hot.send = (
        payload: HotPayload | string,
        data?: InferCustomEventPayload<string>,
      ): void => {
        if (typeof payload === "string") {
          send(payload, data);
        } else {
          scopedSend(payload);
        }
      };
    },
    transform(code, id) {
      if (
        this.environment.config.consumer !== "client" ||
        !isDefinition(id, options.sourcePrefix)
      ) {
        return undefined;
      }
      // An open page keeps the endpoint object it was given, so no importer
      // can take over an update. The tab knows whether it uses this one.
      const self = JSON.stringify(id);
      return {
        code: `${code}\nimport * as __vibeDefinition from ${self};\nif (import.meta.hot) { import.meta.hot.accept(() => (globalThis.__vibeDefinitionChanged ?? (() => location.reload()))(__vibeDefinition)); }\n`,
        map: null,
      };
    },
    hotUpdate(update) {
      if (
        this.environment.config.consumer === "client" &&
        update.type === "create" &&
        update.modules.length > 0
      ) {
        createdFor.set(update.file, update.modules);
      }
    },
  };
  return { plugin, reloadTabs: (files) => reloadTabs?.(files) };
}
