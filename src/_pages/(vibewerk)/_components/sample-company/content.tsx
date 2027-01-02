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
import type { JSX } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ToolCompanyContext } from "@/companies/_shared/workspace-company-context";

import { ReminderSample } from "../sample-chat";
import { scopedTranslation as samplesTranslation } from "../samples/i18n";
import { createSampleCompany, type SampleCompany } from "./company";
import { openCompany } from "./open-companies";
import { answeredEndpoints, isAnswered, isToLookAt } from "./routes";
import type { SampleStageProps } from "./stage";
import { JOB_STARTS } from "./starts";

/** How long a finished screen is seen before the page hears of it. */
const SEEN_MS = 300;

/** Opens the record that waits. The list comes after it, for the way back. */
function Opener({
  open,
  onOpened,
}: {
  open: (navigation: UseNavigationStackReturn) => void;
  onOpened: () => void;
}): null {
  const navigation = useWidgetNavigation();
  const asked = useRef(false);
  const { isPushPending } = navigation;
  useEffect(() => {
    if (!asked.current) {
      asked.current = true;
      open(navigation);
    } else if (!isPushPending) {
      onOpened();
    }
  }, [navigation, open, isPushPending, onOpened]);
  return null;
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
          // A record the sample cannot change is there to look at.
          nativePush?.(endpoint, {
            ...options,
            responseOnly: isToLookAt(endpoint, company, options?.urlPathParams),
          });
          return;
        }
        toast({
          title: samplesTranslation.scopedT(locale).t("onlyInProgram"),
        });
      },
    }),
    [company, locale],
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
  const screen = "job" in start ? JOB_STARTS[start.job] : undefined;
  const openRecord = screen?.open;
  const open = useCallback(
    (navigation: UseNavigationStackReturn): void =>
      openRecord?.(company, navigation),
    [company, openRecord],
  );
  const [opened, setOpened] = useState(!openRecord);
  const onOpened = useCallback((): void => setOpened(true), []);
  if ("job" in start && start.job === "reminder") {
    return (
      <ReminderSample
        locale={locale}
        sent={company.isDone("reminder")}
        onSent={() => company.finish("reminder")}
      />
    );
  }
  return (
    <>
      {screen && (
        <EndpointsPage
          locale={locale}
          user={user}
          logger={logger}
          platform={Platform.NEXT_PAGE}
          navigationOverride={navigationOverride}
          endpoint={screen.list}
          endpointOptions={{ read: { initialState: { companyId } } }}
          widget={
            opened ? undefined : <Opener open={open} onOpened={onOpened} />
          }
        />
      )}
    </>
  );
}
