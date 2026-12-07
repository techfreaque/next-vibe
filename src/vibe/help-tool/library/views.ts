import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import paymentsDefinition from "@/payment/processor/definition";
import { ProcessorView } from "@/payment/processor/enum";

import { directoryShortcuts } from "../jobs";
import { paletteRoutes, routeKey } from "../palette/record-targets";
import type { LibraryCatalogEntry } from "./schema";

export interface LibraryView {
  id: string;
  entry: LibraryCatalogEntry;
  title: string;
  args?: Record<string, string>;
}

function isPaymentsView(entry: LibraryCatalogEntry): boolean {
  return (
    entry.scope === "platform" &&
    routeKey(entry.route) === routeKey(paletteRoutes.payments)
  );
}

/** Filtered payment views share the status filters of the transaction list. */
export function libraryViews(
  tools: readonly LibraryCatalogEntry[],
  locale: CountryLanguage,
): LibraryView[] {
  const { GET } = paymentsDefinition;
  const { t } = GET.scopedTranslation.scopedT(locale);
  const views = directoryShortcuts(
    tools.filter(
      ({ kind, picker, webPage }) =>
        !picker &&
        !webPage &&
        (kind === "collection" || kind === "report" || kind === "dashboard"),
    ),
    8,
  );
  return views
    .toSorted(
      (left, right) =>
        Number(isPaymentsView(right)) - Number(isPaymentsView(left)),
    )
    .flatMap((entry) => {
      const view = { id: entry.route, entry, title: entry.title };
      if (!isPaymentsView(entry)) {
        return [view];
      }
      return [
        { ...view, args: { view: ProcessorView.TRANSACTIONS } },
        ...(GET.ui?.savedViews ?? []).flatMap(({ id, filters }) => {
          const filter = filters.length === 1 ? filters[0] : undefined;
          if (filter?.column !== "status" || filter.operator !== "equals") {
            return [];
          }
          const status = GET.requestSchema.shape.status.safeParse(filter.value);
          return status.success && status.data
            ? [
                {
                  id: `${entry.route}:${id}`,
                  entry,
                  title: t(status.data),
                  args: {
                    view: ProcessorView.TRANSACTIONS,
                    status: status.data,
                  },
                },
              ]
            : [];
        }),
      ];
    });
}
