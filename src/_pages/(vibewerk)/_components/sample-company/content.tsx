"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { Methods } from "next-vibe/core/definition/enums";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { toast } from "next-vibe/ui/hooks/use-toast";
import { querySelector } from "next-vibe/ui/lib/dom";
import { getScreenWidth } from "next-vibe/ui/lib/screen";
import { AddressStateContext } from "next-vibe/unified-ui/_shared/address-state-context";
import { AdminRecordContext } from "next-vibe/unified-ui/_shared/admin-record-context";
import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { queryClient } from "next-vibe/unified-ui/hooks/store";
import {
  type NavigationGate,
  NavigationStackProvider,
  useNavigationStack,
  type UseNavigationStackReturn,
} from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import {
  type ToolTrail,
  ToolTrailContext,
} from "next-vibe/unified-ui/templates/control-panel/context";
import type { JSX } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ToolCompanyContext } from "@/companies/_shared/workspace-company-context";
import { DocumentSavedContext } from "@/finance/document-text-export";

import { APP_FACTS } from "../app-facts";
import { FindingSample, ReminderSample } from "../sample-chat";
import { scopedTranslation as samplesTranslation } from "../samples/i18n";
import { FLOATS_FROM } from "../window-size";
import { createSampleCompany, type SampleCompany } from "./company";
import type { SampleJob } from "./jobs";
import { openCompany } from "./open-companies";
import { answeredEndpoints, isAnswered, isToLookAt } from "./routes";
import { fileSaved } from "./routes/reports";
import { SCREEN_ENDPOINTS, type ScreenEndpoint } from "./screens";
import type { SampleStageProps } from "./stage";
import { JOB_STARTS, RECORD_STARTS } from "./starts";

/** How long a finished screen is seen before the page hears of it. */
const SEEN_MS = 300;

/** The pages below the form are still there, only not to be seen. */
const FIRST_FIELD =
  "[data-sample-stage] form:not(.hidden *) :is(input:not([type=hidden]), textarea, [role=combobox]):not(:disabled)";
/** The form is loaded with its page. */
const FIELD_EVERY_MS = 100;
const FIELD_TRIES = 12;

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

/** What is on the stage first. The chat has no screen of its own here. */
function listOf(start: SampleStageProps["start"]): ScreenEndpoint | undefined {
  return "job" in start
    ? JOB_STARTS[start.job]?.list
    : SCREEN_ENDPOINTS[start.screen ?? APP_FACTS[start.app].screens[0]];
}

/** What opens on top of that list, where the start names a record. */
function openerOf(
  start: SampleStageProps["start"],
  company: SampleCompany,
): ((navigation: UseNavigationStackReturn) => void) | undefined {
  if ("job" in start) {
    const open = JOB_STARTS[start.job]?.open;
    return open && ((navigation): void => open(navigation, company));
  }
  const { screen, record } = start;
  const open = screen && RECORD_STARTS[screen];
  return open && record
    ? (navigation): void => open(navigation, record, company.companyId)
    : undefined;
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
    () => openCompany(field, locale, () => createSampleCompany(field, locale)),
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

  const ownJob = "job" in start ? start.job : undefined;
  useEffect((): (() => void) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tell = (job: SampleJob): void => {
      timer = setTimeout(() => onDone?.(job), SEEN_MS);
    };
    const release = company.onFinish((job) => {
      if (!ownJob || job === ownJob) {
        tell(job);
      }
    });
    // Somebody may have done it in the app itself before they took the note.
    if (ownJob && company.isDone(ownJob)) {
      tell(ownJob);
    }
    return () => {
      release();
      clearTimeout(timer);
    };
  }, [company, onDone, ownJob]);

  const gate = useSampleGate(company);
  const onSaved = useCallback(
    (filename: string): void => fileSaved(company, filename),
    [company],
  );
  // What turns on the full lists of the program, with search and filters.
  const frame = useMemo(() => {
    const { t } = samplesTranslation.scopedT(locale);
    return {
      browse: (): void => undefined,
      browseLabel: t("frame.back"),
      retryLabel: t("frame.retry"),
      accessDeniedLabel: t("onlyInProgram"),
      recordBack: (): undefined => undefined,
      selectLabel: t("frame.choose"),
      openLabel: t("frame.open"),
      loadingLabel: t("frame.loading"),
    };
  }, [locale]);

  return (
    <ToolCompanyContext.Provider value={company.companyId}>
      <AdminRecordContext.Provider value={frame}>
        {/* The address belongs to the page behind the window. */}
        <AddressStateContext.Provider value={false}>
          <NavigationStackProvider key={JSON.stringify(start)} gate={gate}>
            <DocumentSavedContext.Provider value={onSaved}>
              <StartScreen company={company} start={start} />
            </DocumentSavedContext.Provider>
          </NavigationStackProvider>
        </AddressStateContext.Provider>
      </AdminRecordContext.Provider>
    </ToolCompanyContext.Provider>
  );
}

/**
 * The program goes where the sample has an answer, and says so where not. That
 * holds for the lists inside a record too, such as its files.
 */
function useSampleGate(company: SampleCompany): NavigationGate {
  return useCallback(
    (endpoint, options, embedded) => {
      if (!isAnswered(endpoint)) {
        toast({ title: company.t("onlyInProgram") });
        return null;
      }
      return {
        ...options,
        // The program is in a window already: a form is its next page. What a
        // part of a record opens has no page of its own.
        renderInModal:
          options.renderInModal &&
          (embedded || Boolean(options.pickerCallback)),
        // A record the sample cannot change is there to look at.
        responseOnly: isToLookAt(endpoint, company, options.urlPathParams),
      };
    },
    [company],
  );
}

/** The page before this one, which the program shows beside its title. */
function useTrail(
  { stack, pop }: UseNavigationStackReturn,
  list: ScreenEndpoint | undefined,
  locale: CountryLanguage,
): ToolTrail {
  const [titles, setTitles] = useState<Record<string, string>>({});
  const pages = useMemo(
    () => [
      { id: "list", endpoint: list?.GET },
      ...stack
        .filter(({ renderInModal }) => !renderInModal)
        .map(({ endpoint, params }, index) => ({
          id: `${String(index)}${JSON.stringify(params.urlPathParams ?? {})}`,
          endpoint,
        })),
    ],
    [list, stack],
  );
  const current = useRef("");
  useLayoutEffect(() => {
    current.current = pages.at(-1)?.id ?? "";
  }, [pages]);
  // Every page reports when this changes, also the list hidden below a record.
  const onPageTitle = useCallback((title: string): void => {
    const { current: page } = current;
    setTitles((known) =>
      known[page] === title ? known : { ...known, [page]: title },
    );
  }, []);
  return useMemo(() => {
    const kindOf = (endpoint?: CreateApiEndpointAny): string | undefined =>
      endpoint?.scopedTranslation
        .scopedT(locale)
        .t(endpoint.titleShort ?? endpoint.title);
    const before = pages.at(-2);
    const kind = kindOf(before?.endpoint);
    const own = kindOf(pages.at(-1)?.endpoint);
    const { t } = samplesTranslation.scopedT(locale);
    // Two pages of one name: the kind tells them apart, or "Back".
    const label = [before && titles[before.id], kind, t("frame.back")].find(
      (name) => name && name !== own,
    );
    return {
      onPageTitle,
      items:
        before && kind && label
          ? [
              {
                id: before.id,
                label,
                kind,
                onClick: () => pop(),
              },
            ]
          : [],
    };
  }, [locale, onPageTitle, pages, pop, titles]);
}

/** A form is ready to type in. On a phone its keyboard would cover the form. */
function useFirstField(
  { stack }: UseNavigationStackReturn,
  /** The field the job is about, in the form the job opens. */
  wanted: string | undefined,
): void {
  const logger = useLogger();
  const page = stack.at(-1);
  const own = stack.length === 1 ? wanted : undefined;
  useEffect(() => {
    if (
      !page ||
      page.endpoint.method === Methods.GET ||
      getScreenWidth(logger) < FLOATS_FROM
    ) {
      return undefined;
    }
    let tries = 0;
    let given: HTMLElement | null = null;
    const timer = setInterval(() => {
      tries += 1;
      const field = querySelector<HTMLElement>(
        own ? `[data-sample-stage] [name="${own}"]` : FIRST_FIELD,
      );
      // Fields that come later may stand above the first one found. Whoever has
      // moved on already stays where they are.
      if (given && !given.matches(":focus")) {
        clearInterval(timer);
      } else if (field && field !== given) {
        field.focus({ preventScroll: true });
        given = field;
      }
      if (tries === FIELD_TRIES) {
        clearInterval(timer);
      }
    }, FIELD_EVERY_MS);
    return (): void => clearInterval(timer);
  }, [logger, own, page]);
}

function StartScreen({
  company,
  start,
}: {
  company: SampleCompany;
  start: SampleStageProps["start"];
}): JSX.Element {
  const logger = useLogger();
  const { companyId, locale, user } = company;
  const list = listOf(start);
  const navigation = useNavigationStack();
  const trail = useTrail(navigation, list, locale);
  useFirstField(
    navigation,
    "job" in start ? JOB_STARTS[start.job]?.field : undefined,
  );
  const open = useMemo(() => openerOf(start, company), [start, company]);
  const [opened, setOpened] = useState(!open);
  const onOpened = useCallback((): void => setOpened(true), []);
  if (!list) {
    return "job" in start && start.job === "finding" ? (
      <FindingSample
        locale={locale}
        sent={company.isDone("finding")}
        onSent={() => company.finish("finding")}
      />
    ) : (
      <ReminderSample
        locale={locale}
        field={company.field}
        sent={company.isDone("reminder")}
        onSent={() => company.finish("reminder")}
      />
    );
  }
  return (
    <ToolTrailContext.Provider value={trail}>
      <EndpointsPage
        locale={locale}
        user={user}
        logger={logger}
        platform={Platform.NEXT_PAGE}
        navigationOverride={navigation}
        endpoint={list}
        responseOnly={isToLookAt(list.GET, company)}
        endpointOptions={{ read: { initialState: { companyId } } }}
        widget={
          opened || !open ? undefined : (
            <Opener open={open} onOpened={onOpened} />
          )
        }
      />
    </ToolTrailContext.Provider>
  );
}
