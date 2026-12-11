/**
 * Server production builds only: group the lazy imports of the generated
 * route and definition registries (src/generated/routes/handlers*.ts,
 * src/generated/endpoints/endpoint*.ts) into one webpack chunk group per
 * domain.
 *
 * Every Next.js entry reaches these registries, and webpack lists every
 * chunk an entry can ever load in that entry's trace (Next's
 * entryNameFilesMap). With one async chunk group per route and per
 * definition, each of the ~1,100 entries listed all ~6,700 server chunks,
 * and the build worker's result message grew toward V8's maximum string
 * length. One group per domain keeps every module in the bundle (the
 * registries resolve the same paths) while cutting the chunk count each
 * entry lists by about half. A lookup loads its whole domain group, which is
 * about the size of today's largest single-route group.
 *
 * Imports carrying a magic comment (webpackIgnore) and relative imports are
 * left untouched.
 */
"use strict";

const REGISTRY_IMPORT =
  /import\(\s*"@\/((?:[^"/]+\/)*?)(route|definition)"\s*\)/g;

/**
 * Domain of a registry import: the first path segment, or the first two
 * for framework paths (vibe/agent, vibe/tasks, ...).
 * @param {string} dir - import path below "@/" without the file name
 * @returns {string}
 */
function domainOf(dir) {
  const segments = dir.split("/").filter(Boolean);
  const domain =
    segments[0] === "vibe" ? segments.slice(0, 2).join("-") : segments[0];
  return (domain ?? "root").replace(/[^a-zA-Z0-9-]+/g, "_");
}

/**
 * @param {string} source
 * @returns {string}
 */
function groupRegistryImports(source) {
  return source.replace(REGISTRY_IMPORT, (...groups) => {
    const [, dir, file] = groups;
    const chunkName = `vibe-registry-${domainOf(dir)}`;
    return `import(/* webpackChunkName: "${chunkName}" */ "@/${dir}${file}")`;
  });
}

module.exports = function registryChunkGroupLoader(source) {
  return groupRegistryImports(source);
};
module.exports.groupRegistryImports = groupRegistryImports;
