"use client";

import { useWidgetNavigation } from "next-vibe/unified-ui/_shared/use-widget-context";

import type { CoaJournalEntryGetResponseOutput } from "../[entryId]/get/definition";

type Entry = Pick<
  NonNullable<CoaJournalEntryGetResponseOutput["result"]>,
  "id" | "companyId" | "expense"
>;

/** Opens the form that fits the entry, already filled in: a simple expense stays one. */
export function useCorrectEntry(): (entry: Entry) => void {
  const navigation = useWidgetNavigation();
  return ({ id, companyId, expense }) => {
    const data = { companyId, correctsEntryId: id };
    if (expense) {
      void import("../expense/definition").then(({ default: record }) =>
        navigation.push(record.POST, { data }),
      );
    } else {
      void import("../create/definition").then(({ default: create }) =>
        navigation.push(create.POST, { data }),
      );
    }
  };
}
