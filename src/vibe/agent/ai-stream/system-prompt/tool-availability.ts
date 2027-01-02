import "server-only";

import { getPreferredName } from "next-vibe/core/core-utils/path";
import type { EndpointMeta } from "next-vibe/core/definition/endpoints-meta";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { readInstallationModulePolicy } from "next-vibe/core/installation-modules/store.server";
import type { ResolvedToolPermissions } from "next-vibe/execute-tool/repository/guards";
import { Platform } from "next-vibe/platforms/platforms";

import type { SystemPromptServerParams } from "./types";

let endpointMetaByNamePromise: Promise<Map<string, EndpointMeta>> | undefined;

function getEndpointMetaByName(): Promise<Map<string, EndpointMeta>> {
  endpointMetaByNamePromise ??= import("@/generated/endpoints/meta/en").then(
    ({ endpointsMeta }) => {
      const map = new Map<string, EndpointMeta>();
      for (const meta of endpointsMeta) {
        map.set(meta.toolName, meta);
        map.set(getPreferredName(meta.toolName), meta);
        for (const alias of meta.aliases) {
          map.set(alias, meta);
        }
      }
      return map;
    },
  );
  return endpointMetaByNamePromise;
}

/**
 * Prompt fragments that name tools must name only tools this context may call.
 * The execute-tool preflight resolves the same cascade (favorite -> skill ->
 * folder -> role defaults); a fragment that skips it sends the model to a tool
 * the preflight then refuses. Prod 2026-12-11 16:14/16:17: two skills whose
 * whitelists (20 and 8 tools) leave out describe_image followed the media and
 * web sections, called describe_image through execute-tool and were refused
 * with "not_in_whitelist" ("execute-tool denied by permission cascade").
 *
 * One prompt build shares a single toolExecutionContext object, so the
 * resolution runs once per build no matter how many fragments ask.
 */
const resolvedPerContext = new WeakMap<
  ToolExecutionContext,
  Promise<ResolvedToolPermissions>
>();

export function resolvePromptToolPermissions(
  params: SystemPromptServerParams,
): Promise<ResolvedToolPermissions> {
  const tec = params.toolExecutionContext;
  const cached = resolvedPerContext.get(tec);
  if (cached) {
    return cached;
  }
  const resolving = (async (): Promise<ResolvedToolPermissions> => {
    const { ExecuteToolGuards } =
      await import("next-vibe/execute-tool/repository/guards");
    return ExecuteToolGuards.resolveToolPermissions({
      favoriteId: tec.favoriteId,
      memoryDisabled: tec.memoryDisabled,
      startedInPublic: tec.startedInPublic,
      skillId: tec.skillId ?? params.skillId ?? undefined,
      availableToolsOverride: tec.availableToolsOverride,
      pinnedToolsOverride: tec.pinnedToolsOverride,
      user: params.user,
      rootFolderId: params.rootFolderId,
      logger: params.logger,
      applyAiPreferences: true,
    });
  })();
  resolvedPerContext.set(tec, resolving);
  return resolving;
}

/** Returns a predicate: may this prompt's model call `toolAlias`? */
export async function promptToolFilter(
  params: SystemPromptServerParams,
): Promise<(toolAlias: string) => boolean> {
  if (params.toolsDisabled) {
    return () => false;
  }
  const [
    permissions,
    { ExecuteToolGuards },
    { permissionsRegistry },
    endpointMetaByName,
    { disabled },
  ] = await Promise.all([
    resolvePromptToolPermissions(params),
    import("next-vibe/execute-tool/repository/guards"),
    import("next-vibe/core/permissions/registry"),
    getEndpointMetaByName(),
    readInstallationModulePolicy(),
  ]);
  return (toolAlias) => {
    // Check the endpoint's own allowedRoles just like ExecuteToolGuards.isToolCallable
    // and the route layer: otherwise a guest on a skill whose whitelist includes a
    // customer-only tool (e.g. uncensored-coder + run_code, prod Ni1CVsKKvJJj_y9Y)
    // sees the tool advertised in the system prompt and hits 403 insufficientRoles.
    const meta =
      endpointMetaByName.get(toolAlias) ??
      endpointMetaByName.get(getPreferredName(toolAlias));
    if (
      meta &&
      !permissionsRegistry.validateEndpointAccess(
        meta,
        params.user,
        Platform.AI,
        { disabledModules: disabled },
      ).allowed
    ) {
      return false;
    }
    return (
      ExecuteToolGuards.checkToolPermission(toolAlias, permissions) === null
    );
  };
}
