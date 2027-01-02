/**
 * TanStack client bootstrap - mirror of src/instrumentation-client.ts.
 * Imported FIRST by client.tsx: ES imports evaluate in order, so this runs
 * before any app module (model registries call toSorted at module load).
 */

import { installPolyfills } from "next-vibe/ui/lib/polyfills";
import { installDomMutationGuard } from "next-vibe/ui/lib/dom-mutation-guard";
import { reloadWhenTraversedBeforeHydration } from "next-vibe/ui/lib/reload-missed-traversal";

installPolyfills();
installDomMutationGuard();
reloadWhenTraversedBeforeHydration();
