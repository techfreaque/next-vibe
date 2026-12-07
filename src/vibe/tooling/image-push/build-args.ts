import { join } from "node:path";

import { ServerFramework } from "../../platforms/web/enum";

export function productionImageTags(
  framework: ServerFramework,
  revision: string,
  requestedTag?: string,
): string[] {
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
  pushToRegistry: boolean;
  revision: string;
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
    "org.opencontainers.image.source=https://github.com/techfreaque/next-vibe.git",
    "--build-arg",
    `VIBE_IMAGE_REVISION=${options.revision}`,
    options.pushToRegistry ? "--push" : "--load",
    options.contextDir,
  ];
}
