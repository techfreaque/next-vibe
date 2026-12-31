import { existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import type { ApiSection } from "../../definition/endpoint-base";
import { endpointHttpPath } from "../../definition/http-address";
import { availableCountries, LanguagesArr } from "../../i18n/core/config";
import { getApiDir, VIBE_DIR } from "../../project-paths";
import { routeAddress, siteRouteFiles } from "../../site/route-files";

export const ROOT_ENDPOINTS_INPUT = `${VIBE_DIR}/core/generators/shared/root-endpoints.ts`;

export function collectRootEndpoints(
  definitions: ReadonlyMap<string, ApiSection | null>,
): {
  routes: Map<string, string>;
  errors: string[];
} {
  const routes = new Map<string, string>();
  const errors: string[] = [];
  const pageAddresses = new Set(
    siteRouteFiles("page.tsx").files.map(({ dir }) => routeAddress(dir)),
  );
  const sourcesByAddress = new Map<string, string>();
  const localePrefixes = new Set([
    ...LanguagesArr,
    ...availableCountries.flatMap(({ code }) =>
      LanguagesArr.map((language) => `${language}-${code}`.toLowerCase()),
    ),
  ]);
  for (const [file, section] of definitions) {
    const methods = [
      section?.GET,
      section?.POST,
      section?.PUT,
      section?.PATCH,
      section?.DELETE,
    ].filter((endpoint) => endpoint !== undefined);
    const root = methods.find((endpoint) => endpoint.http?.mount === "root");
    if (!root) {
      continue;
    }
    const sourcePath = relative(getApiDir(), dirname(file)).replaceAll(
      "\\",
      "/",
    );
    const address = endpointHttpPath(root, "");
    if (
      address !== `/${sourcePath}` ||
      !sourcePath
        .split("/")
        .every((segment) => /^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(segment))
    ) {
      errors.push(
        `${file}: root endpoint ${address} must match its static source directory`,
      );
      continue;
    }
    if (
      methods.some((endpoint) => endpointHttpPath(endpoint, "") !== address)
    ) {
      errors.push(
        `${file}: all methods must share the root address ${address}`,
      );
      continue;
    }
    const route = join(dirname(file), "route.ts").replaceAll("\\", "/");
    const first = sourcePath.split("/")[0]?.toLowerCase() ?? "";
    const other = sourcesByAddress.get(address);
    if (other) {
      errors.push(
        `${file}: root endpoint ${address} is also defined by ${other}`,
      );
    } else if (localePrefixes.has(first) || first === "api" || first === "v1") {
      errors.push(
        `${file}: root endpoint ${address} conflicts with a reserved URL prefix`,
      );
    } else if (existsSync(join(process.cwd(), "public", sourcePath))) {
      errors.push(
        `${file}: root endpoint ${address} conflicts with public/${sourcePath}`,
      );
    } else if (pageAddresses.has(address)) {
      errors.push(`${file}: root endpoint ${address} conflicts with a page`);
    } else if (!existsSync(route)) {
      errors.push(`${file}: root endpoint ${address} has no route.ts`);
    } else {
      sourcesByAddress.set(address, file);
      routes.set(route, address);
    }
  }
  return { routes, errors };
}
