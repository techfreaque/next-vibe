import { crmDay } from "../shared/endpoint-basics";

const DAY = 86_400_000;

/** CRM takes inclusive UTC calendar dates, while Sense takes an exclusive end. */
export function crmPipelineRange({
  from,
  to,
  range,
}: {
  from?: Date;
  to?: Date;
  range?: { from: Date; to: Date };
}): { from: Date; to: Date } {
  const today = crmDay(new Date());
  return {
    from: from ?? range?.from ?? new Date(`${today.slice(0, 4)}-01-01`),
    to: to
      ? new Date(to.getTime() + DAY)
      : (range?.to ?? new Date(new Date(today).getTime() + DAY)),
  };
}
