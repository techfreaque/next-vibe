import { join } from "node:path";

import { ServerFramework } from "../../platforms/web/enum";
import {
  RELEASE_REFS_LABEL,
  RELEASE_SCOPE_LABEL,
  RELEASE_SOURCE_URL,
} from "./constants";

export function productionImageTags(
  framework: ServerFramework,
  revision: string,
  requestedTag?: string,
  sideSiteId?: string,
): string[] {
  // The plain tags belong to the site the servers run.
  if (sideSiteId !== undefined) {
    return [
      ...new Set(
        productionImageTags(framework, revision, requestedTag)
          .filter((tag) => tag !== "latest")
          .map((tag) => `${sideSiteId}-${tag}`),
      ),
    ];
  }
  if (framework === ServerFramework.TANSTACK) {
    return [
      ...new Set([
        `tanstack-${requestedTag ?? revision}`,
        `tanstack-${revision}`,
      ]),
    ];
  }
  return [...new Set([requestedTag ?? revision, revision, "latest"])];
}

export function dockerBuildArgs(options: {
  contextDir: string;
  platform: string;
  framework?: ServerFramework;
  refs: string[];
  retentionScope?: string;
  pushToRegistry: boolean;
  revision: string;
  site: string;
  created: Date;
}): string[] {
  return [
    "--platform",
    options.platform,
    "--network=host",
    "-f",
    join(options.contextDir, "Dockerfile"),
    ...(options.framework === ServerFramework.TANSTACK
      ? ["--target", ServerFramework.TANSTACK]
      : []),
    ...options.refs.flatMap((ref) => ["-t", ref]),
    "--label",
    `org.opencontainers.image.revision=${options.revision}`,
    "--label",
    `org.opencontainers.image.created=${options.created.toISOString()}`,
    "--label",
    `org.opencontainers.image.source=${RELEASE_SOURCE_URL}`,
    "--label",
    `${RELEASE_REFS_LABEL}=${options.refs.join(",")}`,
    ...(options.retentionScope
      ? ["--label", `${RELEASE_SCOPE_LABEL}=${options.retentionScope}`]
      : []),
    "--build-arg",
    `VIBE_IMAGE_REVISION=${options.revision}`,
    "--build-arg",
    `VIBE_SITE=${options.site}`,
    options.pushToRegistry ? "--push" : "--load",
    options.contextDir,
  ];
}
