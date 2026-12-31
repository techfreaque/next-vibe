import { UsageActor, type UsageActorValue } from "./enum";
import type { CreditUsageReportT } from "./i18n";

/** Who the figures count, in the words of the filter. */
export function countedGroups(
  {
    actor,
    includeInternal,
    deleted,
    websiteOn,
  }: {
    actor: typeof UsageActorValue;
    includeInternal: boolean;
    /** Deleted accounts have a cost but are nobody to count. */
    deleted: boolean;
    websiteOn: boolean;
  },
  t: CreditUsageReportT,
): string {
  const all = actor === UsageActor.ALL;
  return [
    ...(all || actor === UsageActor.USERS
      ? [
          t(UsageActor.USERS),
          t(includeInternal ? "widget.group.admins" : "widget.group.noAdmins"),
        ]
      : []),
    ...((all && websiteOn) || actor === UsageActor.GUESTS
      ? [t(UsageActor.GUESTS)]
      : []),
    ...((all && deleted) || actor === UsageActor.DELETED
      ? [t(UsageActor.DELETED)]
      : []),
  ].join(" · ");
}
