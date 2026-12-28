import { GENERATED_DIR } from "@/env/paths";

import type { FileToCompile } from "../../../tooling/builder/definition";
import { ViteBuildTypeEnum } from "../../../tooling/builder/enum";
import { TANSTACK_BUILD_DIR } from "../../../working-paths";

export const tanstackBuildConfig = {
  input: `${GENERATED_DIR}/app-tanstack`,
  output: TANSTACK_BUILD_DIR,
  type: ViteBuildTypeEnum.TANSTACK_START,
  viteOptions: {
    moduleAliases: {
      "server-only": "src/vibe/ui/tanstack/lib/server-only.ts",
    },
  },
} satisfies FileToCompile;
