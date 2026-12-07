import { GENERATED_DIR } from "@/env/paths";

import type { FileToCompile } from "../../../tooling/builder/definition";
import { ViteBuildTypeEnum } from "../../../tooling/builder/enum";

export const tanstackBuildConfig = {
  input: `${GENERATED_DIR}/app-tanstack`,
  output: ".dist-tanstack",
  type: ViteBuildTypeEnum.TANSTACK_START,
  viteOptions: {
    moduleAliases: {
      "server-only": "src/vibe/ui/tanstack/lib/server-only.ts",
    },
  },
} satisfies FileToCompile;
