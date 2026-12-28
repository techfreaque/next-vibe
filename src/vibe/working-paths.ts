/** Project-relative paths for disposable artifacts and persistent local state. */
export const TEMP_DIR = ".tmp";
export const LOCAL_STATE_DIR = "chat-data";
const PACKAGE_WORK_DIR = `${TEMP_DIR}/package`;
export const PACKAGE_BUILD_DIR = `${PACKAGE_WORK_DIR}/framework`;
export const CHECKER_BUILD_DIR = `${PACKAGE_WORK_DIR}/checker`;
export const INSTALLER_BUILD_DIR = `${TEMP_DIR}/installer`;
export const HEADLESS_BUILD_DIR = `${TEMP_DIR}/headless-client`;
const BUILDER_WORK_DIR = `${TEMP_DIR}/builder`;
export const BUILDER_OUTPUT_DIR = `${BUILDER_WORK_DIR}/output`;
export const BUILDER_REPORT_PATH = `${BUILDER_WORK_DIR}/build-report.json`;
export const BUILDER_REGISTRY_DIR = `${BUILDER_WORK_DIR}/registry`;
export const GUARD_WORK_DIR = `${TEMP_DIR}/guard`;
export const NEXT_PROFILE_DIR = `${TEMP_DIR}/next-profiles`;
export const NEXT_DEV_DIR = `${TEMP_DIR}/next-dev`;
export const NEXT_REBUILD_DIR = `${TEMP_DIR}/next-rebuild`;
export const NEXT_PREVIOUS_DIR = `${TEMP_DIR}/next-previous`;
export const TANSTACK_WORK_DIR = `${TEMP_DIR}/tanstack`;
export const TANSTACK_ROUTER_TMP_DIR = `${TANSTACK_WORK_DIR}/router`;
export const LEGACY_CLI_SESSION_PATH = ".vibe.session";
export const CLI_SESSION_PATH = `${LOCAL_STATE_DIR}/cli/session.json`;
export const PGLITE_STATE_DIR = `${TEMP_DIR}/pglite`;

export const LEGACY_ATLAS_DB = "data.db";
export const LEGACY_HERMES_DB = "data.hermes.db";
export const ATLAS_DB_PATH = `${LOCAL_STATE_DIR}/${LEGACY_ATLAS_DB}`;
export const HERMES_DB_PATH = `${LOCAL_STATE_DIR}/${LEGACY_HERMES_DB}`;
export const DEFAULT_ATLAS_DB_URL = `file:./${ATLAS_DB_PATH}`;
export const EXAMPLE_HERMES_DB_URL = `file:./${HERMES_DB_PATH}`;

// Keep the published image filesystem contract for rolling deploys and rollback.
const imageLayout = process.env["VIBE_IMAGE_LAYOUT"] === "true";
export const NEXT_PROD_DIST_DIR = imageLayout
  ? ".next-prod"
  : `${TEMP_DIR}/next-prod`;
export const TANSTACK_BUILD_DIR = imageLayout
  ? ".dist-tanstack"
  : `${TANSTACK_WORK_DIR}/build`;
export const PYODIDE_PACKAGES_DIR = imageLayout
  ? ".pyodide-packages"
  : `${TEMP_DIR}/pyodide-packages`;
