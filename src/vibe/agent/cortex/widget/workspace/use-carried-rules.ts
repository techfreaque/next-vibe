import rulesDefinitions, {
  type CortexRulesResponseOutput,
} from "next-vibe/agent/cortex/rules/definition";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";

/** One object: a new one would ask again on every render. */
const RULES = { read: { initialState: {} } };

/** The memories every chat carries, once they are loaded. */
export function useCarriedRules(
  user: JwtPayloadType,
  logger: EndpointLogger,
): CortexRulesResponseOutput["rules"] | undefined {
  return useEndpoint(rulesDefinitions, RULES, logger, user).read?.data?.rules;
}
