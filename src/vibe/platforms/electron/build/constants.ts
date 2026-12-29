import { INSTALLER_BUILD_DIR } from "../../../working-paths";

export const ELECTRON_BUILD_ALIAS = "electron:build" as const;

export const ELECTRON_DIR = "src/vibe/platforms/electron";
export const ELECTRON_COMPILED_DIR = `${INSTALLER_BUILD_DIR}/electron`;
export const ELECTRON_COMPILE_ARGS = [
  "build",
  `${ELECTRON_DIR}/main.ts`,
  `${ELECTRON_DIR}/preload.ts`,
  `--outdir=${ELECTRON_COMPILED_DIR}`,
  "--target=node",
  "--external=electron",
];
