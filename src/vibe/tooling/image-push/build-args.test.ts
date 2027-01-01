import { join } from "node:path";

import { describe, expect, it } from "bun:test";

import { ServerFramework } from "../../platforms/web/enum";
import { dockerBuildArgs, productionImageTags } from "./build-args";

describe("dockerBuildArgs", () => {
  const revision = "0123456789abcdef0123456789abcdef01234567";
  const contextDir = join(".tmp", "image-build", revision);
  const options = {
    contextDir,
    platform: "linux/amd64",
    refs: ["next-vibe:0123456", "next-vibe:latest"],
    revision,
    site: "unbottled",
    created: new Date("2026-11-24T04:15:00+01:00"),
  };

  it("labels a locally loaded image and passes the same revision into Dockerfile", () => {
    expect(dockerBuildArgs({ ...options, pushToRegistry: false })).toEqual([
      "--platform",
      "linux/amd64",
      "--network=host",
      "-f",
      join(contextDir, "Dockerfile"),
      "-t",
      "next-vibe:0123456",
      "-t",
      "next-vibe:latest",
      "--label",
      `org.opencontainers.image.revision=${revision}`,
      "--label",
      "org.opencontainers.image.created=2026-11-24T03:15:00.000Z",
      "--label",
      "org.opencontainers.image.source=https://github.com/techfreaque/next-vibe.git",
      "--label",
      "io.next-vibe.image-push.refs=next-vibe:0123456,next-vibe:latest",
      "--label",
      "io.next-vibe.image-push.site=unbottled",
      "--build-arg",
      `VIBE_IMAGE_REVISION=${revision}`,
      "--build-arg",
      "VIBE_SITE=unbottled",
      "--load",
      contextDir,
    ]);
  });

  it("keeps the same metadata when pushing directly to a registry", () => {
    const localArgs = dockerBuildArgs({ ...options, pushToRegistry: false });
    expect(dockerBuildArgs({ ...options, pushToRegistry: true })).toEqual([
      ...localArgs.slice(0, -2),
      "--push",
      contextDir,
    ]);
  });

  it("records the HA scope only for a managed deployment build", () => {
    expect(
      dockerBuildArgs({
        ...options,
        pushToRegistry: false,
        retentionScope: "fixture-edge",
      }),
    ).toContain("io.next-vibe.image-push.ha-scope=fixture-edge");
    expect(
      dockerBuildArgs({ ...options, pushToRegistry: false }).join(" "),
    ).not.toContain("io.next-vibe.image-push.ha-scope");
  });

  it("selects the TanStack stage only on opt-in", () => {
    const defaultArgs = dockerBuildArgs({ ...options, pushToRegistry: false });
    expect(
      dockerBuildArgs({
        ...options,
        pushToRegistry: false,
        framework: ServerFramework.NEXT,
      }),
    ).toEqual(defaultArgs);
    expect(
      dockerBuildArgs({
        ...options,
        pushToRegistry: false,
        framework: ServerFramework.TANSTACK,
      }),
    ).toEqual([
      ...defaultArgs.slice(0, 5),
      "--target",
      "tanstack",
      ...defaultArgs.slice(5),
    ]);
  });

  it("isolates the TanStack image tags from the production Next tags", () => {
    expect(
      productionImageTags(ServerFramework.NEXT, "0123456", "release"),
    ).toEqual(["release", "0123456", "latest"]);
    expect(productionImageTags(ServerFramework.TANSTACK, "0123456")).toEqual([
      "tanstack-0123456",
    ]);
    expect(
      productionImageTags(ServerFramework.TANSTACK, "0123456", "latest"),
    ).toEqual(["tanstack-latest", "tanstack-0123456"]);
  });

  it("keeps the image of another website away from the tags of the home site", () => {
    expect(
      productionImageTags(ServerFramework.NEXT, "0123456", undefined, "shop"),
    ).toEqual(["shop-0123456"]);
  });
});
