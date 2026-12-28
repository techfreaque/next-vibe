/**
 * Client bundle check: the `vibe check` leg that fails on server-only modules
 * reachable from the client bundle and on functions that supported browsers do
 * not have (see ./graph.ts for the walk).
 */

import "server-only";

import type { ResponseType } from "../../../../core/route/response.schema";
import {
  ErrorResponseTypes,
  failInline,
  success,
} from "../../../../core/route/response.schema";
import { parseError } from "../../../../core/utils/parse-error";
import type { EndpointLogger } from "../../../../logger/types";
import { findClientServerOnlyViolations, isNodeOnlySpecifier } from "./graph";

export const CLIENT_BUNDLE_RULE = "client-bundle/no-server-only";
export const NODE_BUILTIN_RULE = "client-bundle/no-node-builtin";
export const NEWER_FUNCTION_RULE = "client-bundle/no-newer-function";

export interface ClientBundleIssue {
  file: string;
  line?: number;
  rule: string;
  severity: "error";
  message: string;
}

export interface ClientBundleResult {
  items: ClientBundleIssue[];
  totalIssues: number;
  totalFiles: number;
}

export class ClientBundleRepository {
  /**
   * `paths` empty = the whole client graph (`vibe check --full`). Otherwise
   * only violations a checked path takes part in.
   */
  static async execute(
    projectRoot: string,
    paths: string[],
    logger: EndpointLogger,
    signal: AbortSignal,
  ): Promise<ResponseType<ClientBundleResult>> {
    try {
      const result = await findClientServerOnlyViolations(
        projectRoot,
        paths.length > 0 ? paths : undefined,
        signal,
      );
      if (result.status === "aborted") {
        return success({ items: [], totalIssues: 0, totalFiles: 0 });
      }
      logger.debug(
        `[CLIENT-BUNDLE] ${result.rootCount} client roots, ${result.moduleCount} modules, ${result.violations.length} violation(s)`,
      );
      const items = result.violations.map((violation): ClientBundleIssue => {
        if (violation.clientReference) {
          return {
            file: violation.importer,
            line: violation.line,
            rule: "client-bundle/no-client-value-on-server",
            severity: "error",
            message: `"${violation.clientReference}" from "${violation.specifier}" is used as a value on the server. Render a client component to do the work inside the client boundary. Import trace: ${violation.trace.join(" -> ")}.`,
          };
        }
        if (isNodeOnlySpecifier(violation.serverOnlyModule)) {
          return {
            file: violation.importer,
            line: violation.line,
            rule: NODE_BUILTIN_RULE,
            severity: "error",
            message: `"${violation.specifier}" does not exist in the browser but is reachable from the client bundle; the build passes and the page fails when the chunk loads. Import trace: ${violation.trace.join(" -> ")}. Move what the client needs into a module without Node imports.`,
          };
        }
        return {
          file: violation.importer,
          line: violation.line,
          rule: CLIENT_BUNDLE_RULE,
          severity: "error",
          message:
            violation.importer === violation.serverOnlyModule
              ? `Client module imports "server-only"; the Next.js production build fails on it. Client path: ${violation.trace.join(" -> ")}`
              : `"${violation.specifier}" imports "server-only" but is reachable from the client bundle; the Next.js production build fails on it. Import trace: ${violation.trace.join(" -> ")}. Move what the client needs into a module without "server-only", or keep this import out of client code.`,
        };
      });
      for (const { file, line, name } of result.newerFunctions) {
        items.push({
          file,
          line,
          rule: NEWER_FUNCTION_RULE,
          severity: "error",
          message: `"${name}" does not exist in every browser we support and this module reaches the browser. Use an older function (for an iterator: a list first), or add it to src/vibe/ui/web/lib/polyfills.ts.`,
        });
      }
      return success({
        items,
        totalIssues: items.length,
        totalFiles: new Set(items.map((item) => item.file)).size,
      });
    } catch (error) {
      logger.error("Client bundle check failed", parseError(error));
      return failInline({
        message: `Client bundle check failed: ${String(error)}`,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
