"use client";

import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { queryClient } from "next-vibe/unified-ui/hooks/store";
import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

import { ToolCompanyContext } from "@/companies/_shared/workspace-company-context";
import candidates from "@/finance/bank/candidates/definition";
import bank from "@/finance/bank/list/definition";
import { BankListWidget } from "@/finance/bank/list/widget";

import { scopedTranslation as samplesTranslation } from "../samples/i18n";
import { createSampleCompany, type SampleCompany } from "./company";
import { openCompany } from "./open-companies";
import { answeredEndpoints, isAnswered } from "./routes";
import type { SampleStageProps } from "./stage";

/** How long a finished screen is seen before the page hears of it. */
const SEEN_MS = 300;

/** Opens a record over the list it is in, so that the way back leads there. */
function Opened({
  open,
  children,
}: {
  open: (navigation: UseNavigationStackReturn) => void;
  children: ReactNode;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!opened) {
      open(navigation);
      // oxlint-disable-next-line react/set-state-in-effect -- the list shows only after the record was put over it
      setOpened(true);
    }
  }, [navigation, open, opened]);
  return <>{opened && !navigation.isPushPending && children}</>;
}

/** What the stage shows. Loaded with the first stage a visitor opens. */
export default function SampleStageContent({
  locale,
  company: field = "trade",
  start,
  onDone,
}: Omit<SampleStageProps, "className">): JSX.Element {
  const logger = useLogger();
  const company = useMemo(
    () =>
      openCompany(`${field}/${locale}`, () =>
        createSampleCompany(field, locale),
      ),
    [field, locale],
  );

  // The answers stay with the company. Another one must not start with them.
  useEffect(
    () => (): void => {
      const keys = answeredEndpoints.map((endpoint) =>
        buildKey("query", endpoint, undefined, logger, undefined),
      );
      queryClient.removeQueries({
        predicate: ({ queryKey: [key] }) =>
          typeof key === "string" && keys.some((own) => key.startsWith(own)),
      });
    },
    [logger],
  );

  useEffect((): (() => void) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const release = company.onFinish((job) => {
      timer = setTimeout(() => onDone?.(job), SEEN_MS);
    });
    return () => {
      release();
      clearTimeout(timer);
    };
  }, [company, onDone]);

  const navigationOverride = useMemo(
    (): Partial<UseNavigationStackReturn> => ({
      push: (endpoint, options, nativePush) => {
        if (isAnswered(endpoint)) {
          nativePush?.(endpoint, options);
          return;
        }
        toast({
          title: samplesTranslation.scopedT(locale).t("onlyInProgram"),
        });
      },
    }),
    [locale],
  );

  return (
    <ToolCompanyContext.Provider value={company.companyId}>
      <Div>
        <StartScreen
          key={JSON.stringify(start)}
          company={company}
          start={start}
          navigationOverride={navigationOverride}
        />
      </Div>
    </ToolCompanyContext.Provider>
  );
}

function StartScreen({
  company,
  start,
  navigationOverride,
}: {
  company: SampleCompany;
  start: SampleStageProps["start"];
  navigationOverride: Partial<UseNavigationStackReturn>;
}): JSX.Element {
  const logger = useLogger();
  const { companyId, locale, user } = company;
  const shared = {
    locale,
    user,
    logger,
    platform: Platform.NEXT_PAGE,
    navigationOverride,
  } as const;
  const openPayment = useMemo(
    () =>
      ({ push }: UseNavigationStackReturn): void => {
        const line = company.records.bank.lines.find(
          ({ description }) => description === "RE-1047",
        );
        if (line) {
          push(candidates.GET, { data: { companyId, lineId: line.id } });
        }
      },
    [company, companyId],
  );
  return (
    <EndpointsPage
      {...shared}
      endpoint={bank}
      endpointOptions={{ read: { initialState: { companyId } } }}
      widget={
        "job" in start ? (
          <Opened open={openPayment}>
            <BankListWidget />
          </Opened>
        ) : undefined
      }
    />
  );
}
