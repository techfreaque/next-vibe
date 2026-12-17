export const CHECK_CONFIG_CREATE_ALIAS = "config-create" as const;

/**
 * Where the standalone checker writes check.config.ts compiled to ESM when it
 * runs under Node, relative to the directory holding check.config.ts. The
 * oxlint JS plugins load their options from this file under Node.
 */
export const COMPILED_CHECK_CONFIG_SEGMENTS = [
  "node_modules",
  ".cache",
  "next-vibe-checker",
  "check.config.mjs",
] as const;
