/**
 * Pure selection tests for local image and export cleanup and server retention.
 */

import { describe, expect, it } from "bun:test";

import {
  CLEANUP_IMAGE_REPO,
  type ExportEntry,
  KEEP_BUILDS,
  type LocalImageEntry,
  markManagedImageTags,
  parseDockerCreatedAt,
  parseRemoteInventory,
  PINNED_TAGS,
  remoteInventoryScript,
  remotePinnedTags,
  remoteRetentionScript,
  selectExportEntriesToRemove,
  selectImageRefsToRemove,
  selectLocalImageRefsToRemove,
  selectRemoteDeployedImageRefsToRemove,
} from "./cleanup-selection";
import { RELEASE_SOURCE_URL } from "./constants";

const REPO = CLEANUP_IMAGE_REPO;
const SCOPE = "fixture-edge";

/** Build `n` (1-based) is created on day `n`: higher n = newer. */
function build(n: number, tags: string[]): LocalImageEntry[] {
  const day = String(n).padStart(2, "0");
  return tags.map((tag) => ({
    repository: REPO,
    tag,
    id: id(n),
    createdAt: `2026-11-${day} 04:37:44 +0100 CET`,
    managed: true,
  }));
}

function select(
  entries: LocalImageEntry[],
  overrides: { keepTags?: string[]; containerImageIds?: string[] } = {},
): string[] {
  return selectImageRefsToRemove({
    repository: REPO,
    entries,
    keepBuilds: KEEP_BUILDS,
    keepTags: overrides.keepTags ?? PINNED_TAGS,
    containerImageIds: overrides.containerImageIds ?? [],
  });
}

describe("parseDockerCreatedAt", () => {
  it("parses docker's CreatedAt with offset", () => {
    expect(parseDockerCreatedAt("2026-11-16 04:37:44 +0100 CET")).toBe(
      Date.parse("2026-11-16T03:37:44Z"),
    );
  });

  it("returns NaN for unknown formats", () => {
    expect(Number.isNaN(parseDockerCreatedAt("3 days ago"))).toBe(true);
  });
});

describe("selectImageRefsToRemove", () => {
  it("keeps the newest 3 builds and removes every tag of older ones", () => {
    const entries = [
      ...build(5, ["e5", "latest"]),
      ...build(4, ["d4", "deploy-x"]),
      ...build(3, ["c3"]),
      ...build(2, ["b2", "label-2"]),
      ...build(1, ["a1"]),
    ];
    expect(select(entries).toSorted()).toEqual(
      [`${REPO}:a1`, `${REPO}:b2`, `${REPO}:label-2`].toSorted(),
    );
  });

  it("counts builds by image id, not by tag", () => {
    const entries = [
      ...build(4, ["d4", "x", "y", "z"]),
      ...build(3, ["c3"]),
      ...build(2, ["b2"]),
      ...build(1, ["a1"]),
    ];
    expect(select(entries)).toEqual([`${REPO}:a1`]);
  });

  it("never removes builds carrying pinned tags", () => {
    const entries = [
      ...build(6, ["f6", "latest"]),
      ...build(5, ["e5"]),
      ...build(4, ["d4"]),
      ...build(3, ["c3", "rollback"]),
      ...build(2, ["b2", "prod-current-good"]),
      ...build(1, ["a1"]),
    ];
    expect(select(entries)).toEqual([`${REPO}:a1`]);
  });

  it("never removes the build just deployed, even when older", () => {
    const entries = [
      ...build(5, ["e5"]),
      ...build(4, ["d4"]),
      ...build(3, ["c3"]),
      ...build(1, ["redeployed-old"]),
    ];
    expect(
      select(entries, { keepTags: [...PINNED_TAGS, "redeployed-old"] }),
    ).toEqual([]);
  });

  it("never removes an image a container uses", () => {
    const entries = [
      ...build(5, ["e5"]),
      ...build(4, ["d4"]),
      ...build(3, ["c3"]),
      ...build(2, ["b2"]),
      ...build(1, ["a1"]),
    ];
    expect(select(entries, { containerImageIds: [id(2)] })).toEqual([
      `${REPO}:a1`,
    ]);
  });

  it("ignores rows from any other repository", () => {
    const foreign: LocalImageEntry = {
      repository: "postgres",
      tag: "16",
      id: "sha256:9999",
      createdAt: "2020-01-01 00:00:00 +0000 UTC",
    };
    const entries = [
      ...build(5, ["e5"]),
      ...build(4, ["d4"]),
      ...build(3, ["c3"]),
      foreign,
    ];
    expect(select(entries)).toEqual([]);
  });

  it("does nothing for an image that is not the app repository", () => {
    expect(
      selectImageRefsToRemove({
        repository: "ghcr.io/someone/else",
        entries: [1, 2, 3, 4, 5].flatMap((n) =>
          build(n, [`t${String(n)}`]).map((e) => ({
            ...e,
            repository: "ghcr.io/someone/else",
          })),
        ),
        keepBuilds: 3,
        keepTags: [],
        containerImageIds: [],
      }),
    ).toEqual([]);
  });

  it("leaves untagged images and unrelated aliases alone", () => {
    const entries = [
      ...build(5, ["e5"]),
      ...build(4, ["d4"]),
      ...build(3, ["c3"]),
      ...build(1, ["<none>"]),
      ...build(2, ["b2"]),
      ...build(2, ["some-other-service"]).map((entry) => ({
        ...entry,
        managed: false,
      })),
    ];
    expect(select(entries)).toEqual([`${REPO}:b2`]);
  });

  it("keeps builds whose creation time cannot be parsed", () => {
    const entries = [
      ...build(5, ["e5"]),
      ...build(4, ["d4"]),
      ...build(3, ["c3"]),
      ...build(2, ["b2"]),
      ...build(1, ["a1"]).map((e) => ({ ...e, createdAt: "garbage" })),
    ];
    // a1 is kept but does not take one of the 3 slots, so only b2 goes.
    expect(select(entries)).toEqual([`${REPO}:b2`]);
  });
});

describe("selectLocalImageRefsToRemove", () => {
  it("keeps the current build, the newest other build and images used by containers", () => {
    const entries = [
      ...build(6, ["newer"]),
      ...build(5, ["rollback", "old-custom"]),
      ...build(4, ["prod-current-good"]),
      ...build(3, ["unreadable-date"]).map((entry) => ({
        ...entry,
        createdAt: "",
      })),
      ...build(2, ["in-use", "in-use-alias"]),
      ...build(1, ["current-sha", "custom-tag", "latest"]),
    ];
    // current (1) + container (2) + the newest other build (6) are protected.
    expect(
      selectLocalImageRefsToRemove({
        entries,
        currentTag: "current-sha",
        containerImageIds: [id(2)],
      }),
    ).toEqual([]);
  });

  it("keeps the two newest builds after a registry-only push and scopes cleanup to the repository", () => {
    const entries = [
      ...build(4, ["x"]).map((entry) => ({ ...entry, repository: "postgres" })),
      ...build(3, ["c"]),
      ...build(2, ["b"]),
      ...build(1, ["a", "latest"]),
    ];
    expect(
      selectLocalImageRefsToRemove({
        entries: [...entries, ...build(2, ["old-tag"])],
        currentTag: undefined,
        containerImageIds: [],
        keepBuilds: 1,
      }),
    ).toEqual([`${REPO}:b`, `${REPO}:old-tag`]);
  });

  it("leaves the proof repository alone", () => {
    const entries = [
      ...build(3, ["c"]).map((e) => ({
        ...e,
        repository: "next-vibe-commit-proof",
      })),
      ...build(2, ["b"]).map((e) => ({
        ...e,
        repository: "next-vibe-commit-proof",
      })),
      ...build(1, ["a"]).map((e) => ({
        ...e,
        repository: "next-vibe-commit-proof",
      })),
    ];
    expect(
      selectLocalImageRefsToRemove({
        entries,
        currentTag: undefined,
        containerImageIds: [],
      }),
    ).toEqual([]);
  });

  it("skips image cleanup if the expected local commit tag is missing", () => {
    expect(
      selectLocalImageRefsToRemove({
        entries: build(1, ["latest"]),
        currentTag: "current-sha",
        containerImageIds: [],
      }),
    ).toBeUndefined();
  });
});

const exportSha = (character: string): string => character.repeat(40);
const exportDir = (character: string): ExportEntry => ({
  name: exportSha(character),
  isDirectory: true,
  isFile: false,
});
const exportFile = (name: string): ExportEntry => ({
  name,
  isDirectory: false,
  isFile: true,
});

describe("selectExportEntriesToRemove", () => {
  it("keeps the previous export (newest mtime) and removes the rest, including incomplete exports", () => {
    const entries = [
      exportDir("a"),
      exportFile(`${exportSha("a")}.done`),
      { ...exportDir("b"), mtimeMs: 10 },
      exportFile(`${exportSha("b")}.done`),
      { ...exportDir("c"), mtimeMs: 30 },
      { ...exportDir("d"), mtimeMs: 20 },
      exportFile(`${exportSha("d")}.done`),
    ];
    // c is the newest other export: it is the kept "previous" one.
    expect(
      selectExportEntriesToRemove({ entries, currentSha: exportSha("a") }),
    ).toEqual(
      new Map([
        [exportSha("b"), [exportSha("b"), `${exportSha("b")}.done`]],
        [exportSha("d"), [exportSha("d"), `${exportSha("d")}.done`]],
      ]),
    );
  });

  it("removes orphaned old markers including .checked and .gate-dirty, and skips unrelated entries", () => {
    const entries: ExportEntry[] = [
      exportFile(`${exportSha("a")}.done`),
      exportFile(`${exportSha("a")}.checked`),
      exportFile(`${exportSha("b")}.done`),
      exportFile(`${exportSha("b")}.checked`),
      exportFile(`${exportSha("b")}.gate-dirty`),
      { name: "notes", isDirectory: true, isFile: false },
      exportFile("notes.done"),
      exportFile("notes.checked"),
      exportFile(exportSha("f")),
      { name: `${exportSha("e")}.done`, isDirectory: true, isFile: false },
      { name: exportSha("d"), isDirectory: false, isFile: false },
    ];
    expect(
      selectExportEntriesToRemove({
        entries,
        currentSha: exportSha("a"),
        keep: 1,
      }),
    ).toEqual(
      new Map([
        [
          exportSha("b"),
          [
            `${exportSha("b")}.done`,
            `${exportSha("b")}.checked`,
            `${exportSha("b")}.gate-dirty`,
          ],
        ],
      ]),
    );
  });

  it("uses export directory times and gives orphan markers no retention slot", () => {
    const entries = [
      { ...exportDir("b"), mtimeMs: 20 },
      { ...exportDir("c"), mtimeMs: 10 },
      { ...exportFile(`${exportSha("c")}.checked`), mtimeMs: 30 },
      { ...exportFile(`${exportSha("d")}.done`), mtimeMs: 40 },
    ];
    expect(
      selectExportEntriesToRemove({ entries, currentSha: exportSha("a") }),
    ).toEqual(
      new Map([
        [exportSha("c"), [exportSha("c"), `${exportSha("c")}.checked`]],
        [exportSha("d"), [`${exportSha("d")}.done`]],
      ]),
    );
  });
});

describe("remotePinnedTags", () => {
  it("pins latest, rollback and prod-current-good on Server 1", () => {
    expect(remotePinnedTags("s1", "unbottled")).toEqual([
      "latest",
      "rollback",
      "prod-current-good",
    ]);
  });

  it("pins the node tag family on Server 2", () => {
    expect(remotePinnedTags("s2", "unbottled").toSorted()).toEqual(
      [
        "latest",
        "prod-current-good",
        "rollback",
        "unbottled",
        "unbottled-prev",
        "unbottled-rollback",
      ].toSorted(),
    );
  });

  it("always pins heilpraktiker's :latest on Server 2, whatever the node tag", () => {
    for (const tag of ["", "  ", "latest", "other"]) {
      expect(remotePinnedTags("s2", tag)).toContain("latest");
    }
  });
});

/** One inventory line per image, as remoteInventoryScript prints it. */
function img(tag: string, n: number, created: string): string {
  return `VIBE_IMG|${REPO}|${tag}|sha256:${String(n).padStart(64, "0")}|${created} +0000 UTC`;
}
function id(n: number): string {
  return `sha256:${String(n).padStart(64, "0")}`;
}

function container(n: number, tag: string, state = "running"): string {
  return `VIBE_CTR|${id(n)}|${REPO}:${tag}|${state}`;
}

describe("parseRemoteInventory", () => {
  it("parses free space, images, and the running container's configured image ref", () => {
    const stdout = [
      "VIBE_FREE_KB 97517568",
      img(SCOPE, 1, "2026-11-16 12:23:14"),
      container(1, SCOPE),
      container(2, "previous", "exited"),
      "VIBE_INVENTORY_END",
    ].join("\n");
    expect(parseRemoteInventory(stdout, SCOPE)).toEqual({
      freeGb: 93,
      entries: [
        {
          repository: REPO,
          tag: SCOPE,
          id: id(1),
          createdAt: "2026-11-16 12:23:14 +0000 UTC",
        },
      ],
      containerImageIds: [id(1), id(2)],
      runningContainers: [{ imageId: id(1), imageRef: `${REPO}:${SCOPE}` }],
    });
  });

  it("returns undefined for unreadable container identities", () => {
    expect(
      parseRemoteInventory("VIBE_CTR|invalid\nVIBE_INVENTORY_END", SCOPE),
    ).toBeUndefined();
  });

  it("returns undefined without the end marker (failed or cut-off listing)", () => {
    expect(
      parseRemoteInventory(
        ["VIBE_FREE_KB 1", img("a", 1, "2026-11-16 12:23:14")].join("\n"),
        SCOPE,
      ),
    ).toBeUndefined();
  });

  it("leaves freeGb undefined when df printed nothing", () => {
    expect(
      parseRemoteInventory("VIBE_FREE_KB \nVIBE_INVENTORY_END", SCOPE)?.freeGb,
    ).toBeUndefined();
  });

  it("lists app tags and untagged images with the app source label", () => {
    expect(remoteInventoryScript(REPO)).toContain(
      `--format 'VIBE_IMG|{{.Repository}}|{{.Tag}}|{{.ID}}|{{.CreatedAt}}' ${REPO}`,
    );
    expect(remoteInventoryScript(REPO)).toContain(
      "docker container inspect -f 'VIBE_CTR|{{.Image}}|{{.Config.Image}}|{{.State.Status}}'",
    );
    expect(remoteInventoryScript(REPO)).toContain(
      `--filter 'dangling=true' --filter 'label=org.opencontainers.image.source=${RELEASE_SOURCE_URL}'`,
    );
    expect(remoteInventoryScript("ghcr.io/x/y; rm -rf /")).toBe("exit 2");
  });
});

describe("remoteRetentionScript", () => {
  it("checks the expected ID and removes only the managed tag", () => {
    const script = remoteRetentionScript(
      [`${REPO}:old`, id(7)],
      build(7, ["old"]),
    );
    expect(script).toContain(`docker image inspect -f '{{.Id}}' '${REPO}:old'`);
    expect(script).toContain(`!= '${id(7)}'`);
    expect(script).toContain(`docker image rm --no-prune '${REPO}:old'`);
    expect(script).not.toMatch(
      /image rm.*--force|image rm.*sha256:|(?:image|system) prune/,
    );
  });

  it("drops refs outside the app repository or with shell metacharacters", () => {
    const script = remoteRetentionScript(
      [
        "postgres:16",
        `${REPO}:x'; rm -rf / #`,
        "other-site-postgres:latest",
        "sha256:short",
      ],
      build(7, ["x'; rm -rf / #"]),
    );
    expect(script).toBe("");
  });

  it("leaves a tag alone when it moved after the inventory", () => {
    const ref = `${REPO}:old`;
    const script = remoteRetentionScript([ref], build(7, ["old"]));
    const result = Bun.spawnSync([
      "bash",
      "-c",
      `docker() { if [ "$1" = info ]; then printf '%s\\n' '/fixture/docker'; elif [ "$2" = inspect ]; then printf '%s\\n' '${id(8)}'; else printf '%s\\n' 'unexpected removal'; fi; }
      df() { [ "$2" = '/fixture/docker' ] || return 1; printf '%s\\n' 'header' 'disk 100 80 20 80% /'; }
      ${script}`,
    ]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString().trim()).toBe(
      `VIBE_RMI_FAIL ${ref} image reference changed\nVIBE_RMI_DISK 20 20`,
    );
  });

  it("removes an owned untagged release but preserves one that acquired a tag or digest", () => {
    const refs = [id(6), id(7), id(8)];
    const entries = refs.map((id) => ({
      repository: "<none>",
      tag: "<none>",
      id,
      managed: true,
      createdAt: "",
    }));
    const script = remoteRetentionScript(refs, entries);
    const result = Bun.spawnSync([
      "bash",
      "-c",
      `docker() {
        case "$1 $2 $5" in
          'image inspect ${id(6)}') echo '${id(6)}|0|0';;
          'image inspect ${id(7)}') echo '${id(7)}|1|0';;
          'image inspect ${id(8)}') echo '${id(8)}|0|1';;
          'image rm ') [ "$3" = --no-prune ] && [ "$4" = '${id(6)}' ] || exit 1;;
          'info -f ') echo /fixture/docker;;
        esac
      }
      df() { printf '%s\\n' header 'disk 100 80 20 80% /'; }
      ${script}`,
    ]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString().trim().split("\n")).toEqual([
      `VIBE_RMI_OK ${id(6)}`,
      `VIBE_RMI_FAIL ${id(7)} image reference changed`,
      `VIBE_RMI_FAIL ${id(8)} image reference changed`,
      "VIBE_RMI_DISK 20 20",
    ]);
  });
});

describe("image ownership", () => {
  it("marks only recorded releases with the matching HA scope", () => {
    const revision = "f".repeat(40);
    const short = revision.slice(0, 7);
    const legacy = "e".repeat(40);
    const entries = [
      ...build(1, ["release", "alias", short]),
      ...build(2, ["cohost-release"]),
      ...build(3, [legacy.slice(0, 7)]),
    ].map(({ managed: _managed, ...entry }) => entry);
    const metadata = [
      `VIBE_RELEASE|${id(1)}|${RELEASE_SOURCE_URL}|${revision}|${REPO}:release|${SCOPE}`,
      `VIBE_RELEASE|${id(2)}|${RELEASE_SOURCE_URL}|${revision}|${REPO}:cohost-release|other-edge`,
      `VIBE_RELEASE|${id(3)}|${RELEASE_SOURCE_URL}|${legacy}||`,
    ].join("\n");
    markManagedImageTags(entries, metadata, SCOPE);
    expect(
      entries
        .filter((entry) => "managed" in entry && entry.managed)
        .map(({ tag }) => tag),
    ).toEqual(["release", short]);
  });
});

function deployedImage(
  n: number,
  ownedTags: string[],
  aliases: string[] = [],
  scope = SCOPE,
): string[] {
  const created = `2026-11-${String(n).padStart(2, "0")} 12:00:00`;
  const revision = String(n).padStart(40, "0");
  const refs = ownedTags.map((tag) => `${REPO}:${tag}`).join(",");
  return [
    ...[...ownedTags, ...aliases].map((tag) => img(tag, n, created)),
    `VIBE_RELEASE|${id(n)}|${RELEASE_SOURCE_URL}|${revision}|${refs}|${scope}`,
  ];
}

function selectRemote(
  node: "s1" | "s2",
  rows: string[],
  currentTags = ["current"],
  secondaryTag = SCOPE,
): string[] | undefined {
  const inventory = parseRemoteInventory(
    [...rows, "VIBE_INVENTORY_END"].join("\n"),
    SCOPE,
  );
  expect(inventory).toBeDefined();
  if (!inventory) {
    return undefined;
  }
  return selectRemoteDeployedImageRefsToRemove({
    node,
    secondaryTag,
    currentTags,
    inventory,
  });
}

describe("selectRemoteDeployedImageRefsToRemove", () => {
  it("reclaims only untagged releases owned by the current HA deployment and unused by containers", () => {
    const untagged = (n: number, scope = SCOPE, repository = REPO) => [
      `VIBE_IMG|<none>|<none>|${id(n)}|2026-11-16 12:23:14 +0000 UTC`,
      `VIBE_RELEASE|${id(n)}|${RELEASE_SOURCE_URL}|${String(n).padStart(40, "0")}|${repository}:release|${scope}`,
    ];
    const rows = [
      ...deployedImage(9, ["current"], [SCOPE]),
      ...deployedImage(8, ["rollback-build"], [`${SCOPE}-rollback`]),
      ...untagged(6),
      ...untagged(5, "other-edge"),
      ...untagged(4, SCOPE, "example.com/other-app"),
      ...untagged(3),
      ...untagged(2),
      img("manual-alias", 2, "2026-11-16 12:23:14"),
      container(9, SCOPE),
      container(3, "previous", "exited"),
    ];
    expect(selectRemote("s2", rows)).toEqual([id(6)]);
    expect(selectRemote("s2", rows, ["ambiguous"])).toBeUndefined();
  });

  it("keeps the active and canonical rollback builds on the primary", () => {
    const rows = [
      ...deployedImage(9, ["current"], ["latest"]),
      ...deployedImage(6, ["canonical"], ["rollback"]),
      ...deployedImage(8, ["stale-good"], ["prod-current-good"]),
      ...deployedImage(10, ["unused-newer"]),
      ...deployedImage(7, ["stale-tag"], ["manual-alias"]),
      ...deployedImage(5, ["used-by-stopped-container"]),
      container(9, "latest"),
      container(5, "used-by-stopped-container", "exited"),
    ];
    expect(
      selectRemote("s1", rows, ["current", "latest"])?.toSorted(),
    ).toEqual([
      `${REPO}:stale-good`,
      `${REPO}:stale-tag`,
      `${REPO}:unused-newer`,
    ]);
  });

  it("protects cohost and legacy tags on the secondary without pinning a third managed build", () => {
    const rows = [
      ...deployedImage(9, ["current"], [SCOPE]),
      ...deployedImage(8, ["canonical"], [`${SCOPE}-rollback`]),
      ...deployedImage(7, ["stale-prev"], [`${SCOPE}-prev`]),
      ...deployedImage(6, ["stale-tag"]),
      ...deployedImage(5, ["cohost-labeled"], ["cohost-alias"], "other-edge"),
      ...deployedImage(4, ["latest", "stale-cohost-tag"]),
      ...deployedImage(3, ["cohost-in-use"]),
      container(9, SCOPE),
      container(3, "cohost-in-use"),
    ];
    expect(selectRemote("s2", rows)?.toSorted()).toEqual([
      `${REPO}:stale-cohost-tag`,
      `${REPO}:stale-prev`,
      `${REPO}:stale-tag`,
    ]);
  });

  it("keeps just the newest distinct attributable release when the active image is older", () => {
    const rows = [
      ...deployedImage(3, ["current"], ["latest"]),
      ...deployedImage(8, ["candidate", "candidate-alias"]),
      ...deployedImage(7, ["unused-two"]),
      ...deployedImage(6, ["unused-three"]),
      ...deployedImage(9, [], ["prod-current-good", "manual-alias"]),
      ...deployedImage(10, ["other-service"], [], "other-edge"),
      container(3, "latest"),
    ];
    expect(selectRemote("s1", rows)?.toSorted()).toEqual([
      `${REPO}:unused-three`,
      `${REPO}:unused-two`,
    ]);
  });

  it("uses an attributable previous alias for the single fallback if rollback matches the running image", () => {
    const rows = [
      ...deployedImage(9, ["current"], [SCOPE, `${SCOPE}-rollback`]),
      ...deployedImage(6, ["previous"], [`${SCOPE}-prev`]),
      ...deployedImage(8, ["unused-newer"]),
      ...deployedImage(7, ["unused-older"]),
      container(9, SCOPE),
    ];
    expect(selectRemote("s2", rows)?.toSorted()).toEqual([
      `${REPO}:unused-newer`,
      `${REPO}:unused-older`,
    ]);
  });

  it("uses a distinct canonical rollback even when it predates ownership labels", () => {
    const rows = [
      ...deployedImage(9, ["current"], ["latest"]),
      img("rollback", 6, "2026-11-06 12:00:00"),
      ...deployedImage(8, ["unused-newer"]),
      container(9, "latest"),
    ];
    expect(selectRemote("s1", rows)).toEqual([`${REPO}:unused-newer`]);
  });

  it("skips cleanup when the running app is absent, ambiguous, or disagrees with a tag", () => {
    const rows = [
      ...deployedImage(9, ["current"], ["latest"]),
      ...deployedImage(8, ["unused-newer"]),
      ...deployedImage(7, ["unused-older"]),
    ];
    expect(selectRemote("s1", rows)).toBeUndefined();
    expect(
      selectRemote("s1", [...rows, container(9, "latest", "exited")]),
    ).toBeUndefined();
    expect(
      selectRemote("s1", [
        ...rows,
        container(9, "latest"),
        container(9, "latest"),
      ]),
    ).toBeUndefined();
    expect(
      selectRemote("s1", [...rows, container(8, "latest")]),
    ).toBeUndefined();
    expect(
      selectRemote("s1", [...rows, container(9, "latest")], ["unused-newer"]),
    ).toBeUndefined();
    expect(
      selectRemote("s1", [
        ...rows,
        img("latest", 8, "2026-11-08 12:00:00"),
        container(9, "latest"),
      ]),
    ).toBeUndefined();
    expect(
      selectRemote("s2", [...rows, container(9, "latest")], ["current"], "latest"),
    ).toBeUndefined();
  });
});

describe("images of several websites", () => {
  const managed = (side: string | undefined): (boolean | undefined)[] => {
    const entries: LocalImageEntry[] = [1, 2, 3].map((n) => ({
      repository: REPO,
      tag: `release-${n}`,
      id: id(n),
      createdAt: "2026-11-16 12:23:14 +0000 UTC",
    }));
    const row = (n: number, site: string): string =>
      `VIBE_RELEASE|${id(n)}|${RELEASE_SOURCE_URL}|${"a".repeat(40)}|${REPO}:release-${n}||${site}`;
    markManagedImageTags(
      entries,
      [row(1, ""), row(2, process.env["VIBE_SITE"] ?? "unbottled"), row(3, "shop")].join("\n"),
      undefined,
      side,
    );
    return entries.map((entry) => entry.managed);
  };

  it("lets a run clean up the images of its own site only", () => {
    expect(managed(undefined)).toEqual([true, true, undefined]);
    expect(managed("shop")).toEqual([undefined, undefined, true]);
  });
});
