export const CRON_HISTORY_ALIAS = "cron-history" as const;
export const CRON_HISTORY_PAGE_SIZE = 50;

/** `triggeredBy` of a run the standby node took over from the main one. */
export const STANDBY_TRIGGER = "standby" as const;

/** `result.outcome` of a run that found nothing to do and cost nothing. */
export const NOTHING_NEW = "nothing-new" as const;
