import { describe, expect, it } from "bun:test";

import { coreEnv } from "../../../core/env";
import { ErrorResponseTypes } from "../../../core/route/response.schema";
import type { EndpointLogger } from "../../../logger/types";
import { Environment } from "../../env-util";
import { scopedTranslation } from "./i18n";
import { ExportEnvRepository } from "./repository";

const logger: EndpointLogger = {
  isDebugEnabled: false,
  error: () => undefined,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
};

describe("export-env", () => {
  it("refuses on a production build and never returns secrets", async () => {
    const { t } = scopedTranslation.scopedT("en-US");
    const original = coreEnv.NODE_ENV;
    Object.assign(coreEnv, { NODE_ENV: Environment.PRODUCTION });
    try {
      const result = await ExportEnvRepository.exportProdEnv(logger, t);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
        expect(result.message).toBe(
          t("get.errors.productionBuild.description"),
        );
      }
    } finally {
      Object.assign(coreEnv, { NODE_ENV: original });
    }
  });
});
