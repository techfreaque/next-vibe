const START_ALIAS = "start" as const;
const START_ALIAS_SHORT = "s" as const;
export const START_ALIASES = [START_ALIAS, START_ALIAS_SHORT] as const;

/** Next.js production build directory `vibe start` serves (`NEXT_DIST_DIR`). */
export const NEXT_PROD_DIST_DIR = ".next-prod";
