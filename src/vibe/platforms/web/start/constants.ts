export { NEXT_PROD_DIST_DIR } from "../../../working-paths";

const START_ALIAS = "start" as const;
const START_ALIAS_SHORT = "s" as const;
export const START_ALIASES = [START_ALIAS, START_ALIAS_SHORT] as const;
