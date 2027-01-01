import {
  type EnvironmentModuleNode,
  type HotPayload,
  type InferCustomEventPayload,
  parseSync,
  type Plugin,
} from "vite";

import { Methods } from "../../../core/definition/enums";
import {
  describeReload,
  modulePath,
  SCOPED_ERROR_EVENT,
  SCOPED_RELOAD_EVENT,
} from "./dev-reload-scope";
import {
  TAB_RELOAD_EVENT,
  type TabReload,
  tabReloadSchema,
} from "./dev-tab-reload";

/** All a definition.ts replaces in an open page: its endpoints. */
const ENDPOINT_EXPORTS = JSON.stringify([
  "default",
  // An import of the whole module, which is how the registry loads it.
  "*",
  ...Object.values(Methods),
]);

/** Endpoint definitions, which a page keeps after it was given one. */
function isDefinition(file: string, sourcePrefix: string): boolean {
  const path = file.replaceAll("\\", "/").split("?")[0];
  return (
    path !== undefined &&
    path.startsWith(sourcePrefix) &&
    path.endsWith("/definition.ts")
  );
}

/** Appended, so that it cannot land inside the code of the file. */
export function withDefinitionUpdate(
  code: string,
  path: string,
): string | undefined {
  // A half-written file shows its own error, not one about the added line.
  if (parseSync(path, code).errors.length > 0) {
    return undefined;
  }
  // The address of the running module, so this is never a second copy.
  return `${code}\nif (import.meta.hot) { import.meta.hot.acceptExports(${ENDPOINT_EXPORTS}); void import(/* @vite-ignore */ import.meta.url).then((module) => globalThis.__vibeDefinitionLoaded?.(${JSON.stringify(path)}, module)); }\n`;
}

interface ScopedHmrOptions {
  sourcePrefix: string;
  /** Called for every tab that reloaded, whatever the reason. */
  onTabReload?: (reload: TabReload) => void;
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
    // A definition replaces its endpoints itself. Its other exports are only
    // swapped in the modules that import them.
    config: () => ({ experimental: { hmrPartialAccept: true } }),
    configureServer(server) {
      const client = server.environments.client;
      const send = client.hot.send.bind(client.hot);
      const modulesOf = (file: string): EnvironmentModuleNode[] => [
        ...(client.moduleGraph.getModulesByFile(file) ?? []),
      ];

      const reload = (files: string[], answersUpdate: boolean): void => {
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
        const { scope, updates } = describeReload(
          changed,
          timestamp,
          answersUpdate && changed.every((mod) => mod.isSelfAccepting),
        );
        // Tailwind registers the files it scans without an id. No tab can
        // request those, they only matter for the stylesheet's update.
        if (scope.changed.length > 0 && changed.some((mod) => mod.id)) {
          send({ type: "custom", event: SCOPED_RELOAD_EVENT, data: scope });
        }
        if (updates.length > 0) {
          send({ type: "update", updates });
        }
      };

      reloadTabs = (files): void => reload(files, false);

      client.hot.on(TAB_RELOAD_EVENT, (payload): void => {
        const reported = tabReloadSchema.safeParse(payload);
        if (reported.success) {
          options.onTabReload?.(reported.data);
        }
      });

      const scopedSend = (payload: HotPayload): void => {
        if (payload.type === "full-reload" && payload.triggeredBy) {
          reload([payload.triggeredBy.replaceAll("\\", "/")], true);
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
      const path = id.slice(options.sourcePrefix.length).split("?")[0] ?? id;
      const withUpdate = withDefinitionUpdate(code, path);
      return withUpdate === undefined
        ? undefined
        : { code: withUpdate, map: null };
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
