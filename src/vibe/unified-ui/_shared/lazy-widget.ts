/**
 * Helper for lazy-loading CLI widgets in endpoint definitions.
 *
 * Usage in definition.ts:
 *   const MyWidget = lazyWidget(() =>
 *     import("../../platforms/web/rebuild/widget").then((m) => ({ default: m.MyWidget })),
 *   );
 *
 * HMR (Vite dev): The `widget-hmr` Vite plugin injects `import.meta.hot.accept()`
 * into every widget.tsx. The accept handler calls `window.__vibeWidgetHmr` which
 * dispatches to HmrWrapper instances (lazy-widget-hmr.tsx), swapping the
 * React.lazy component and forcing a re-render via a state counter.
 *
 * SSR: This file has no hooks so it is safe to import from React Server
 * Components. The HMR subscription lives in lazy-widget-hmr.tsx ("use client").
 * Client Components render on both server (for SSR HTML) and client (hydration),
 * with hooks running only on the client — exactly what we want.
 *
 * Preloading: all registered factories are collected in `_lazyWidgetRegistry`.
 * Call preloadAllLazyWidgets() before SSR render and before hydrateRoot()
 * so every factory() is resolved and state.resolved is set — eliminating
 * Suspense boundaries during SSR and hydration flashes on the client.
 */

import React from "react";

import { HmrWrapper } from "./lazy-widget-hmr";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- dispatch-boundary
type AnyComponent = React.ComponentType<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- dispatch-boundary
export type CliComponent = AnyComponent & {
  cliWidget: true;
  preload: () => Promise<void>;
};

/** Code that did not arrive, e.g. without a connection. */
const _loadFailures = new WeakSet<Error>();

/** Whether a widget broke because its code did not arrive. */
export function isWidgetLoadFailure(error: Error): boolean {
  return _loadFailures.has(error);
}

/** Loads a widget module and remembers a failure as what it is. */
export async function loadWidgetModule<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof Error) {
      _loadFailures.add(error);
    }
    // oxlint-disable-next-line restricted/restricted-syntax -- the error boundary around the widget shows it
    throw error;
  }
}

interface WidgetModuleId {
  /** Added by the `widget-hmr` Vite plugin. */
  __vibeWidgetModuleId?: string;
}

interface LazyWidgetEntry {
  widget: CliComponent;
  /** Load through the factory of the definition's newest version. */
  renew: (factory: () => Promise<{ default: AnyComponent }>) => void;
}

/**
 * Names a widget across the versions of its definition: the import it makes,
 * without the version in the address. Another component for the same widget
 * would make an open page lose what was typed into it.
 */
function devWidgetName(
  factory: () => Promise<{ default: AnyComponent }>,
): string | null {
  return import.meta.env?.DEV && typeof window !== "undefined"
    ? factory.toString().replaceAll(/[?&]t=\d+/g, "")
    : null;
}

export type UpdateCallback = (newDefault: AnyComponent) => void;

declare global {
  var __vibeWidgetHmr:
    | ((moduleId: string, newModule: Record<string, AnyComponent>) => void)
    | undefined;
  var __vibeWidgetByFile: Map<string, Set<UpdateCallback>> | undefined;
  var __vibeLazyWidgets: Map<string, LazyWidgetEntry> | undefined;
}

export function ensureGlobals(): void {
  if (globalThis.__vibeWidgetByFile !== undefined) {
    return;
  }
  globalThis.__vibeWidgetByFile = new Map();
  globalThis.__vibeWidgetHmr = (moduleId, newModule): void => {
    const cbs = globalThis.__vibeWidgetByFile?.get(moduleId);
    if (!cbs) {
      return;
    }
    const Component =
      typeof newModule?.["default"] === "function"
        ? newModule["default"]
        : undefined;
    if (!Component) {
      return;
    }
    for (const cb of cbs) {
      cb(Component);
    }
  };
}

// Weak registry of live lazyWidget instances. Populated at module-eval time
// (factory references only — no imports fired). Call preloadAllLazyWidgets()
// to fire all live ones.
//
// WeakRef + WeakMap is critical for Vite dev SSR: this module is a leaf
// utility that scoped HMR reloads of widget.tsx / definition.ts / i18n files
// never invalidate. A strong array retained every prior HMR generation's
// `state.resolved` widget component and its entire transitive SSR module graph
// (+25-30 MB per scoped reload, growing to ~20 GB over an agent session).
// Live definition modules strongly reference their exported widget components,
// so live entries stay reachable while invalidated generations are collected
// as soon as Vite evicts their definition module.
const _lazyWidgetRefs = new Set<WeakRef<CliComponent>>();
const _lazyWidgetPreloaders = new WeakMap<CliComponent, () => Promise<void>>();
const _lazyWidgetFinalizer =
  typeof FinalizationRegistry !== "undefined"
    ? new FinalizationRegistry<WeakRef<CliComponent>>((ref) => {
        _lazyWidgetRefs.delete(ref);
      })
    : null;

/** Current count of registered lazyWidget refs (for tests/diagnostics). */
export function getLazyWidgetRegistrySize(): number {
  let live = 0;
  for (const ref of _lazyWidgetRefs) {
    if (ref.deref()) {
      live++;
    } else {
      _lazyWidgetRefs.delete(ref);
    }
  }
  return live;
}

// Bounded-concurrency pool for SERVER-side widget factory imports. Widget
// modules pull in large cyclic graphs, and racing HUNDREDS of such imports at
// once on a cold Vite SSR module runner used to deadlock or fail (boot-window
// 500s with "[SSR onError]" at ResolvedWidget) — preloadAllLazyWidgets() fires
// every factory at the same time. The original fix was a strict single-flight
// queue (concurrency 1), which is safe but serializes every import: on the
// reload AFTER an edit the whole evicted widget graph re-imports one at a time,
// turning a ~0.2s warm render into 25-30s. A small concurrency limit keeps the
// thundering-herd protection (never hundreds at once) while re-importing the
// evicted closure in parallel batches, which is where almost all of that time
// goes. Client-side imports are plain chunk fetches with no shared runner —
// they stay fully concurrent (not routed through this pool).
function resolveServerWidgetImportConcurrency(): number {
  const raw = Number(process.env["VIBE_SSR_WIDGET_IMPORT_CONCURRENCY"]);
  return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 8;
}
const _serverWidgetImportConcurrency = resolveServerWidgetImportConcurrency();
let _serverWidgetImportActive = 0;
const _serverWidgetImportWaiters: Array<() => void> = [];

function acquireServerWidgetImportSlot(): Promise<void> {
  if (_serverWidgetImportActive < _serverWidgetImportConcurrency) {
    _serverWidgetImportActive += 1;
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    _serverWidgetImportWaiters.push(resolve);
  });
}

function releaseServerWidgetImportSlot(): void {
  const next = _serverWidgetImportWaiters.shift();
  if (next) {
    // Hand the slot straight to the next waiter (active count stays the same).
    next();
    return;
  }
  _serverWidgetImportActive -= 1;
}

async function enqueueServerWidgetImport(
  run: () => Promise<AnyComponent>,
): Promise<AnyComponent> {
  await acquireServerWidgetImportSlot();
  try {
    return await run();
  } finally {
    releaseServerWidgetImportSlot();
  }
}

/**
 * Fires every registered lazyWidget factory in parallel and awaits resolution.
 * Call this before SSR render (server side) and before hydrateRoot() (client)
 * so all custom widgets are fully resolved — no Suspense, no hydration flash.
 *
 * Never call it from a drizzle-kit context: plain Node cannot load a .tsx.
 */
export async function preloadAllLazyWidgets(
  allowStaleFactories = import.meta.env?.DEV,
): Promise<void> {
  const preloads: Array<Promise<void>> = [];
  for (const ref of _lazyWidgetRefs) {
    const widget = ref.deref();
    if (!widget) {
      _lazyWidgetRefs.delete(ref);
      continue;
    }
    const preload = _lazyWidgetPreloaders.get(widget);
    if (preload) {
      preloads.push(preload());
    }
  }
  // HMR can leave a previous definition's factory in the registry after the
  // source file moves. Only the widget actually being rendered is required.
  if (allowStaleFactories) {
    await Promise.allSettled(preloads);
    return;
  }
  await Promise.all(preloads);
}

export function lazyWidget(
  initialFactory: () => Promise<{ default: AnyComponent }>,
): CliComponent {
  const devName = devWidgetName(initialFactory);
  const known = devName
    ? globalThis.__vibeLazyWidgets?.get(devName)
    : undefined;
  if (known) {
    known.renew(initialFactory);
    return known.widget;
  }
  let factory = initialFactory;
  const state: {
    resolved: AnyComponent | null;
    modulePromise: Promise<AnyComponent> | null;
  } = {
    resolved: null,
    modulePromise: null,
  };

  // An edit while the widget is not on the screen must show when it is again.
  function keepNewest(component: AnyComponent & WidgetModuleId): void {
    const moduleId = component.__vibeWidgetModuleId;
    if (!moduleId) {
      return;
    }
    ensureGlobals();
    const updates = globalThis.__vibeWidgetByFile;
    const callbacks = updates?.get(moduleId) ?? new Set();
    updates?.set(moduleId, callbacks);
    callbacks.add(renewComponent);
  }
  const renewComponent: UpdateCallback = (component) => {
    state.resolved = component;
  };

  function getOrCreateModulePromise(): Promise<AnyComponent> {
    if (state.modulePromise === null) {
      const load = async (): Promise<AnyComponent> => {
        const mod = await loadWidgetModule(factory);
        state.resolved = mod.default;
        if (devName) {
          keepNewest(mod.default);
        }
        return mod.default;
      };
      const pending =
        typeof window === "undefined"
          ? enqueueServerWidgetImport(load)
          : load();
      state.modulePromise = pending;
      // Keep the failure on this attempt. A later navigation or warmup can
      // retry after the development resolver has received the updated module.
      void pending.catch(() => {
        if (state.modulePromise === pending) {
          state.modulePromise = null;
        }
      });
    }
    return state.modulePromise;
  }

  const preloadEntry = async (): Promise<void> => {
    await getOrCreateModulePromise();
  };

  /**
   * Renders the widget via HmrWrapper ("use client").
   *
   * HmrWrapper is a Client Component: it renders on the server for SSR HTML
   * (no hooks run), then hydrates on the client (hooks run, HMR subscribed).
   * This gives us full SSR + streaming + HMR with no hooks in this file.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- dispatch-boundary: widget props vary per endpoint
  function HmrWidget(props: any): React.ReactElement {
    return React.createElement(HmrWrapper, {
      widgetProps: props,
      state,
      factory,
      getModulePromise: getOrCreateModulePromise,
    });
  }

  const widget = Object.assign(HmrWidget, {
    cliWidget: true as const,
    preload: async (): Promise<void> => {
      const result = await factory();
      state.resolved = result.default;
    },
  }) as CliComponent;

  // Register this widget weakly in the preload registry — no import triggered,
  // and no strong retention once its owning definition module is evicted.
  const ref = new WeakRef(widget);
  _lazyWidgetPreloaders.set(widget, preloadEntry);
  _lazyWidgetRefs.add(ref);
  _lazyWidgetFinalizer?.register(widget, ref);

  if (devName) {
    globalThis.__vibeLazyWidgets ??= new Map();
    globalThis.__vibeLazyWidgets.set(devName, {
      widget,
      renew: (next): void => {
        if (next.toString() !== factory.toString()) {
          state.resolved = null;
          state.modulePromise = null;
        }
        factory = next;
      },
    });
  }

  return widget;
}
