import "server-only";

import type { PlatformMarkerValue } from "../../../identity/roles/enum";
import {
  filterPlatformMarkers,
  PlatformMarker,
} from "../../../identity/roles/enum";
import type {
  ApiSection,
  CreateApiEndpointAny,
} from "../../definition/endpoint-base";
import { stripProjectRoot, toPosixPath } from "./utils";

type Marker = typeof PlatformMarkerValue;
type DefinitionModules = ReadonlyMap<string, ApiSection | null>;

/** The entries of a definition module that are methods. */
export function isApiEndpoint(
  value: CreateApiEndpointAny | ApiSection | undefined,
): value is CreateApiEndpointAny {
  return (
    typeof value === "object" &&
    value !== null &&
    "allowedRoles" in value &&
    Array.isArray(value.allowedRoles)
  );
}

/** The methods of an endpoint folder, by whether they carry the marker. */
function methodsByMarker(
  file: string,
  definitionModules: DefinitionModules,
  marker: Marker,
): { marked: string[]; others: string[] } {
  const definition = definitionModules.get(
    toPosixPath(file).replace(/\/route\.ts$/, "/definition.ts"),
  );
  const marked: string[] = [];
  const others: string[] = [];
  for (const [method, endpoint] of Object.entries(definition ?? {})) {
    if (isApiEndpoint(endpoint)) {
      (filterPlatformMarkers(endpoint.allowedRoles).includes(marker)
        ? marked
        : others
      ).push(method);
    }
  }
  return { marked, others };
}

/**
 * Whether an endpoint, named by its route or definition file, carries the
 * marker. One whose definition could not be read counts as without.
 */
export function hasMarker(
  file: string,
  definitionModules: DefinitionModules,
  marker: Marker,
): boolean {
  return methodsByMarker(file, definitionModules, marker).marked.length > 0;
}

/**
 * These markers take a whole route file out of a build, so a method without
 * one would lose its address with nobody told. Returns what to say about each
 * such file.
 */
export function mixedMarkers(
  files: readonly string[],
  definitionModules: DefinitionModules,
): string[] {
  return (["WEB_OFF", "PRODUCTION_OFF"] as const).flatMap((name) =>
    files.flatMap((file) => {
      const { marked, others } = methodsByMarker(
        file,
        definitionModules,
        PlatformMarker[name],
      );
      return marked.length > 0 && others.length > 0
        ? [
            `${stripProjectRoot(file)}: ${marked.join(", ")} with ${name}, ${others.join(", ")} without`,
          ]
        : [];
    }),
  );
}
