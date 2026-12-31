"use client";

/** The last ledger entries, and the way to all of them. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { H2, P } from "next-vibe/ui/components/typography";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";

import { PageError } from "@/subscription/create/plans-page/page-error";

import { RECENT_ROWS } from "../history/constants";
import historyDefinition, {
  type CreditsHistoryGetResponseOutput,
} from "../history/definition";
import { LedgerList } from "../history/ledger-list";
import { scopedTranslation } from "./i18n";

export function RecentActivity({
  locale,
  user,
  logger,
  initialHistory,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  initialHistory: CreditsHistoryGetResponseOutput | null;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const request = {
    // Without a target an admin gets the ledger lookup, not their own.
    targetUserId: isAdmin && !user.isPublic ? user.id : undefined,
  };
  const { read } = useEndpoint(
    historyDefinition,
    {
      read: {
        initialData: initialHistory ?? undefined,
        initialState: {
          ...request,
          grouped: true,
          paginationInfo: { page: 1, limit: RECENT_ROWS },
        },
        queryOptions: { staleTime: 10_000 },
      },
    },
    logger,
    user,
  );
  const entries = read?.data?.transactions;
  return (
    <Div className="mt-10 md:mt-14">
      <Div className="mb-3 flex items-baseline justify-between gap-4">
        <H2 className="m-0 border-0 p-0 text-xl font-semibold tracking-tight">
          {t("recent")}
        </H2>
        <Link
          href={`/${locale}/subscription/history`}
          className="text-base underline underline-offset-4"
        >
          {t("showAll")}
        </Link>
      </Div>
      {entries ? (
        entries.length === 0 ? (
          <P className="m-0 text-base text-muted-foreground">{t("none")}</P>
        ) : (
          <Div data-testid="recent-activity" className="divide-y border-y">
            <LedgerList
              entries={entries}
              locale={locale}
              user={user}
              request={request}
              rowClassName="py-3"
            />
          </Div>
        )
      ) : read?.response?.success === false ? (
        <PageError message={t("notShown")} />
      ) : (
        <Div className="flex flex-col gap-3">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-12 rounded-md" />
          ))}
        </Div>
      )}
    </Div>
  );
}
