/**
 * Test guard for a Bun process that a test starts itself, passed on through
 * BUN_OPTIONS (see passPreloadToChildProcesses). Unlike setup-tests.ts it loads
 * no .env: the child sees exactly the environment the test gives it.
 */

import { installTestPreload } from "./production-guard.mjs";
import { installTestFetchGuard } from "./test-fetch-guard";

installTestPreload(installTestFetchGuard);
