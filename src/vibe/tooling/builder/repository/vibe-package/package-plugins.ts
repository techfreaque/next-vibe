/**
 * Package Build Plugins
 *
 * Bun plugins automatically injected when a BuildConfig has a `manifest` field.
 * These handle the standard concerns of building a standalone next-vibe package:
 *
 *  - scopedGeneratedPlugin     - redirects generated imports to scoped files
 *  - scopedEndpointsMetaPlugin - stubs endpoints-meta to only the manifest tools
 *  - createWidgetStubPlugin    - replaces widget.tsx with CLI overrides or no-ops
 *  - headlessPackagePlugin    - removes lazy widget and event delivery code
 *  - standalonePackagePlugin   - route handlers without database or storage
 *  - nativeStubPlugin          - stubs native-binary modules (ssh2, playwright, …)
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import type { BunPlugin } from "bun";

import type { PackageManifest } from "./types";

// ============================================================================
// Scoped generated redirect
// ============================================================================

/**
 * Redirects the full generated registries
 * (@/generated/endpoints/{endpoint,alias-map}[-dev] and
 * @/generated/routes/handlers[-dev]) to the scoped files written by the
 * preBuild step, so only the manifest's endpoints get bundled.
 */
function createScopedGeneratedPlugin(generatedDir: string): BunPlugin {
  return {
    // eslint-disable-next-line i18next/no-literal-string
    name: "scoped-generated-redirect",
    setup(build) {
      build.onResolve(
        {
          filter:
            /\/generated\/(endpoints\/(endpoint|alias-map)(-dev)?|routes\/handlers(-dev)?)$/,
        },
        (args) => {
          let file: string;
          if (/\/alias-map(-dev)?$/.test(args.path)) {
            file = "alias-map.ts";
          } else if (/\/handlers(-dev)?$/.test(args.path)) {
            file = "route-handlers.ts";
          } else {
            file = "endpoint.ts";
          }
          return { path: resolve(generatedDir, file) };
        },
      );
    },
  };
}

// ============================================================================
// Scoped endpoints-meta (stubs to only manifest tools)
// ============================================================================

function buildEndpointsMeta(manifest: PackageManifest): string {
  const entries = manifest.endpoints.map((toolName) => {
    // We can only emit a minimal stub here - the real fields come from the
    // generated endpoint registry. Keep enough for help to work.
    return `{ toolName: ${JSON.stringify(toolName)} }`;
  });
  // eslint-disable-next-line i18next/no-literal-string
  return `export const endpointsMeta = [${entries.join(", ")}];\n`;
}

/**
 * Stubs endpoints-meta to only the tools declared in the manifest,
 * so `vibe-check help` shows only the package's own tools.
 */
function createScopedEndpointsMetaPlugin(
  manifest: PackageManifest,
  generatedDir: string,
): BunPlugin {
  // Read the real scoped endpoints-meta if it was generated, otherwise fall back to stub
  const metaFile = resolve(generatedDir, "endpoints-meta.ts");
  return {
    // eslint-disable-next-line i18next/no-literal-string
    name: "scoped-endpoints-meta",
    setup(build) {
      build.onResolve(
        {
          filter:
            /\/generated\/endpoints\/meta\/(en|de|pl|fr|it|es|sk|hi|pt|id)$/,
        },
        () => ({
          // eslint-disable-next-line i18next/no-literal-string
          path: existsSync(metaFile) ? metaFile : "stub:endpoints-meta",
          // eslint-disable-next-line i18next/no-literal-string
          namespace: existsSync(metaFile) ? undefined : "scoped-meta",
        }),
      );
      build.onLoad({ filter: /.*/, namespace: "scoped-meta" }, () => ({
        contents: buildEndpointsMeta(manifest),
        // eslint-disable-next-line i18next/no-literal-string
        loader: "js",
      }));
    },
  };
}

// ============================================================================
// Widget stub
// ============================================================================

function extractNamedExports(filePath: string): string[] {
  try {
    const src = readFileSync(filePath, "utf-8");
    const names: string[] = [];
    for (const m of src.matchAll(
      /export\s+(?:const|let|var|function|class)\s+(\w+)/g,
    )) {
      if (m[1] && m[1] !== "default") {
        names.push(m[1]);
      }
    }
    for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
      if (m[1]) {
        for (const part of m[1].split(",")) {
          const token = part
            .trim()
            .split(/\s+as\s+/)
            .pop()
            ?.trim();
          if (token && token !== "default") {
            names.push(token);
          }
        }
      }
    }
    return [...new Set(names)];
  } catch {
    return [];
  }
}

/**
 * At Bun.build time, replaces widget.tsx files:
 *  - If the package uses CLI widgets and a sibling widget.cli.tsx exists → re-export from it
 *  - Otherwise → no-op stub (prevents React deps from bundling into CLI binary)
 */
function createWidgetStubPlugin(headless: boolean): BunPlugin {
  const cliExtensions = headless ? [] : [".cli.ts", ".cli.tsx"];
  return {
    // eslint-disable-next-line i18next/no-literal-string
    name: "widget-stub",
    setup(build) {
      build.onLoad({ filter: /\/widget\.tsx$/ }, ({ path }) => {
        const dir = dirname(path);

        for (const ext of cliExtensions) {
          const candidate = resolve(dir, `widget${ext}`);
          if (existsSync(candidate)) {
            return {
              // eslint-disable-next-line i18next/no-literal-string
              contents: `export * from "${candidate}";`,
              // eslint-disable-next-line i18next/no-literal-string
              loader: "ts",
            };
          }
        }

        return {
          contents: [
            // eslint-disable-next-line i18next/no-literal-string
            "const noop = () => null;",
            // eslint-disable-next-line i18next/no-literal-string
            "const handler = { get: (_t, prop) => prop === 'cliWidget' ? false : noop };",
            // eslint-disable-next-line i18next/no-literal-string
            "const stub = new Proxy(noop, handler);",
            // eslint-disable-next-line i18next/no-literal-string
            "export default stub;",
            ...extractNamedExports(path).map(
              // eslint-disable-next-line i18next/no-literal-string
              (name) => `export const ${name} = stub;`,
            ),
          ].join("\n"),
          // eslint-disable-next-line i18next/no-literal-string
          loader: "ts",
        };
      });
    },
  };
}

// ============================================================================
// Native-module stub
// ============================================================================

const NATIVE_STUBS = [
  "ssh2",
  "cpu-features",
  "playwright",
  "playwright-core",
  "chromium-bidi",
];

/**
 * Stubs modules with native binaries so they compile away safely.
 * The checker never executes SSH or browser code, but those modules are
 * imported transitively and would cause runtime failures if bundled.
 */
const nativeStubPlugin: BunPlugin = {
  // eslint-disable-next-line i18next/no-literal-string
  name: "native-stub",
  setup(build) {
    for (const pkg of NATIVE_STUBS) {
      build.onResolve(
        { filter: new RegExp(`^${pkg.replace("/", "/")}($|/)`) },
        // eslint-disable-next-line i18next/no-literal-string
        () => ({ path: `stub:${pkg}`, namespace: "native-stub" }),
      );
    }
    build.onLoad({ filter: /.*/, namespace: "native-stub" }, () => ({
      // eslint-disable-next-line i18next/no-literal-string
      contents: "export default {}; export const Client = function(){};",
      // eslint-disable-next-line i18next/no-literal-string
      loader: "js",
    }));
  },
};

/**
 * Keep endpoint schemas and repositories in packages that render their own
 * output. These packages neither mount React widgets nor publish app events.
 */
const headlessPackagePlugin: BunPlugin = {
  // eslint-disable-next-line i18next/no-literal-string
  name: "headless-package",
  setup(build) {
    const stubs = {
      "lazy-widget": "export const lazyWidget = () => () => null;",
      emitter: `export const createEndpointEmitter = () => () => ({
        delivered: false, relayed: false, dropped: true,
      });`,
    };
    const namespace = "headless-package";
    build.onResolve(
      {
        filter: /\/(unified-ui\/_shared\/lazy-widget|realtime\/core\/emitter)$/,
      },
      ({ path }) => ({ path: path.split("/").at(-1) ?? path, namespace }),
    );
    build.onLoad({ filter: /.*/, namespace }, ({ path }) => ({
      contents: path === "lazy-widget" ? stubs["lazy-widget"] : stubs.emitter,
      loader: "js",
    }));

    // Node-target builds otherwise pick the UMD entry, whose factory hides
    // relative require calls from the bundler.
    build.onResolve({ filter: /^jsonc-parser$/ }, () => ({
      path: Bun.resolveSync("jsonc-parser/lib/esm/main.js", import.meta.dir),
    }));
  },
};

/**
 * A tool that runs on the person's own machine needs none of the app around
 * it. Its route file gets the standalone handler; the database and the file
 * storage it may use inside the app say that they are absent, which the tools
 * already handle (a screenshot then comes back inline).
 */
const standalonePackagePlugin: BunPlugin = {
  // eslint-disable-next-line i18next/no-literal-string
  name: "standalone-package",
  setup(build) {
    const namespace = "standalone-package";
    build.onResolve({ filter: /\/core\/route\/multi$/ }, () => ({
      path: resolve(import.meta.dir, "../../../../core/route/standalone.ts"),
    }));
    build.onResolve(
      {
        filter: /^next-vibe\/(database|agent\/chat\/(db|storage\/index))$/,
      },
      ({ path }) => ({ path, namespace }),
    );
    build.onLoad({ filter: /.*/, namespace }, () => ({
      contents: [
        "const absent = () => {",
        '  throw new Error("This package runs without a database and file storage");',
        "};",
        "export const db = { select: absent, insert: absent, update: absent, delete: absent };",
        "export const chatThreads = {};",
        "export const getStorageAdapter = () => ({ uploadFile: async () => absent() });",
      ].join("\n"),
      loader: "js",
    }));
  },
};

// ============================================================================
// Convenience factory
// ============================================================================

/**
 * Returns all standard package plugins for a given manifest + generated dir.
 * Pass these into a filesToCompile entry's bunOptions.plugins.
 */
export function createPackagePlugins(
  manifest: PackageManifest,
  generatedDir: string,
): BunPlugin[] {
  return [
    createScopedGeneratedPlugin(generatedDir),
    createScopedEndpointsMetaPlugin(manifest, generatedDir),
    createWidgetStubPlugin(manifest.headless ?? false),
    ...(manifest.headless ? [headlessPackagePlugin] : []),
    ...(manifest.standalone ? [standalonePackagePlugin] : []),
    nativeStubPlugin,
  ];
}
