declare global {
  var __vibeProcessManagesShutdown: boolean | undefined;
}

/** The process owner is responsible for handling termination signals and exiting. */
export function claimProcessShutdown(): void {
  globalThis.__vibeProcessManagesShutdown = true;
}

export function processManagesShutdown(): boolean {
  return globalThis.__vibeProcessManagesShutdown === true;
}

/**
 * Env flag a long-lived server (vibe dev) sets for itself and its workers:
 * it is the preferred host of an embedded (PGlite) database. CLI and MCP
 * processes that host the engine meanwhile hand it off to such a server.
 */
export const PREFERRED_DB_HOST_ENV = "VIBE_PGLITE_PREFERRED_HOST";
