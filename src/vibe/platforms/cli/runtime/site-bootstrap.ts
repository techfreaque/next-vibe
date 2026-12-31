/**
 * Chooses the site before any other module loads.
 *
 * Paths such as the PID file are constants that read the site when their module
 * loads. Chosen later, a side site would get the home site's PID file and end
 * its server. So `environment.ts` imports this first, and nothing here may import
 * a module with paths.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { parse } from "dotenv";

import {
  externalProcessEnv,
  recordDerivedEnvKeys,
} from "../../../env/derived-env";
import { findProjectEnvironment } from "../../../env/project-environment";
import { chooseSite, leavesSideSite } from "../../../env/side-site";
import {
  DEFAULT_SITE,
  SIDE_SITE_ENV_KEY,
  SITE_ENV_KEY,
  siteDefinitionFile,
} from "../../../env/site";

function bootstrapSite(): void {
  // A command for another site than its parent's keeps nothing of that one.
  if (leavesSideSite(process.argv, process.env)) {
    const kept = externalProcessEnv(process.env);
    for (const key of Object.keys(process.env)) {
      if (!(key in kept)) {
        delete process.env[key];
      }
    }
  }

  const { envPath, projectRoot } = findProjectEnvironment(process.cwd());
  const chosen = chooseSite({
    argv: process.argv,
    env: process.env,
    home: envPath
      ? parse(readFileSync(envPath))[SITE_ENV_KEY]?.trim() || DEFAULT_SITE
      : undefined,
  });
  const problem =
    "problem" in chosen
      ? chosen.problem
      : chosen.side &&
          !existsSync(
            join(projectRoot ?? ".", siteDefinitionFile(chosen.site)),
          )
        ? `There is no ${siteDefinitionFile(chosen.site)}.`
        : undefined;
  if ("problem" in chosen || problem !== undefined) {
    process.stderr.write(`${problem}\n`);
    process.exit(1);
  }

  process.env[SITE_ENV_KEY] = chosen.site;
  if (chosen.side) {
    process.env[SIDE_SITE_ENV_KEY] = chosen.site;
    recordDerivedEnvKeys(process.env, [SITE_ENV_KEY, SIDE_SITE_ENV_KEY]);
  } else {
    delete process.env[SIDE_SITE_ENV_KEY];
  }
}

bootstrapSite();
