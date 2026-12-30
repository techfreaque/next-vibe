import { constants } from "node:buffer";

import type { NextConfig } from "next";
import type {
  BuildTraceContext,
  TraceEntryPointsPlugin,
} from "next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js";

const traceBudget = Math.floor(constants.MAX_STRING_LENGTH * 0.6);

function traceContextLength(context: BuildTraceContext): number {
  const { chunksTrace } = context;
  if (!chunksTrace) {
    return JSON.stringify(context).length;
  }
  const { entryNameFilesMap, ...chunks } = chunksTrace;
  let length = JSON.stringify({
    ...context,
    chunksTrace: { ...chunks, entryNameFilesMap: {} },
  }).length;
  let separatorLength = 0;
  for (const [entry, files] of Object.entries(entryNameFilesMap)) {
    length += separatorLength + JSON.stringify(entry).length + 1;
    length += Math.max(0, files.length - 1) + 2;
    for (const file of files) {
      length += JSON.stringify(file).length;
    }
    separatorLength = 1;
  }
  return length;
}

interface TraceCompilation {
  entrypoints: ReadonlyMap<string, { name: string }>;
  outputOptions: { path?: string };
  emitAsset(name: string, source: { source(): string | Buffer }): void;
}

type BuildPlugin = { constructor: { name: string } };

function isTracePlugin(
  plugin: BuildPlugin,
): plugin is BuildPlugin & TraceEntryPointsPlugin {
  return (
    plugin.constructor.name === "TraceEntryPointsPlugin" &&
    "buildTraceContext" in plugin &&
    "createTraceAssets" in plugin &&
    typeof plugin.createTraceAssets === "function"
  );
}

export function restrictImageRouteTracing(
  plugins: readonly BuildPlugin[],
  config: Pick<NextConfig, "output" | "adapterPath">,
): void {
  if (config.output || config.adapterPath) {
    // oxlint-disable-next-line restricted/no-throw -- Next's synchronous configuration hook has no error return.
    throw new Error(
      "Docker route tracing requires next start with a complete runtime tree and no build adapter.",
    );
  }
  const plugin = plugins.find(isTracePlugin);
  if (!plugin) {
    // oxlint-disable-next-line restricted/no-throw -- Next's synchronous configuration hook has no error return.
    throw new Error(
      "Cannot enforce the Docker webpack trace budget before compilation because Next changed its trace plugin.",
    );
  }

  const createTraceAssets = plugin.createTraceAssets.bind(plugin);
  plugin.createTraceAssets = async (
    compilation: TraceCompilation,
    span: Parameters<TraceEntryPointsPlugin["createTraceAssets"]>[1],
  ): Promise<void> => {
    // Both Dockerfiles copy the complete server tree and discard NFT manifests.
    // Next still reads the proxy trace when it renames proxy.js to middleware.js.
    const entrypoints = new Map(
      [...compilation.entrypoints].filter(
        ([name]) => !name.startsWith("app/") && !name.startsWith("pages/"),
      ),
    );
    await createTraceAssets(
      {
        entrypoints,
        outputOptions: compilation.outputOptions,
        emitAsset: compilation.emitAsset.bind(compilation),
      },
      span,
    );

    const length = traceContextLength(plugin.buildTraceContext);
    if (length > traceBudget) {
      // oxlint-disable-next-line restricted/no-throw -- Next reports a rejected trace hook as a compilation error.
      throw new Error(
        `Next webpack trace data uses ${length} JSON characters and exceeds the release budget of ${traceBudget} characters (60% of Node's string limit).`,
      );
    }
    process.stdout.write(
      `Next webpack trace data uses ${length} of ${traceBudget} JSON characters across ${entrypoints.size} non-route entries.\n`,
    );
  };
}
