/** Defaults for everybody, and whether people buy credits or ask for more. */
export const CREDIT_LIMITS_ALIAS = "credit-limits" as const;
/** Limits and usage of one person. */
export const USER_CREDIT_LIMITS_ALIAS = "user-credit-limits" as const;
/** Requests for higher limits that wait for an administrator. */
export const CREDIT_LIMIT_REQUESTS_ALIAS = "credit-limit-requests" as const;
/** A person's own limits and usage, and the form that asks for more. */
export const MY_CREDIT_LIMITS_ALIAS = "my-credit-limits" as const;

/** The page every message about a limit links to, without a locale. */
export const USER_LIMITS_PATH = "/user/limits";
