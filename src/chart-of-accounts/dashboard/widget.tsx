"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import { LedgerEvidenceSheet } from "next-vibe/unified-ui/templates/report/ledger-sheet";
import type {
  ReportAccount,
  ReportScope,
} from "next-vibe/unified-ui/templates/report/model";
import { type JSX, useState } from "react";
import { z } from "zod";

const costLink = z.object({
  tool: z.literal("coa-ledger"),
  urlPathParams: z.object({ accountId: z.uuid() }),
  data: z.object({
    dateFrom: z.iso.date(),
    dateTo: z.iso.date(),
    costEvidence: z.object({
      companyId: z.uuid(),
      companyName: z.string(),
      accountCode: z.string(),
      accountName: z.string(),
      currency: z.string(),
      amount: z.number(),
    }),
  }),
});

export function AccountingDashboardWidget(): JSX.Element {
  const [evidence, setEvidence] = useState<{
    scope: ReportScope;
    account: ReportAccount;
  }>();
  const openCost = (link: SenseLink): boolean => {
    const { data: parsed } = costLink.safeParse(link);
    if (!parsed) {
      return false;
    }
    const { dateFrom, dateTo, costEvidence: cost } = parsed.data;
    setEvidence({
      scope: {
        kind: "profit-loss",
        companyId: cost.companyId,
        companyName: cost.companyName,
        currency: cost.currency,
        originalCurrency: cost.currency,
        from: dateFrom,
        through: dateTo,
      },
      account: {
        id: parsed.urlPathParams.accountId,
        code: cost.accountCode,
        name: cost.accountName,
        balance: cost.amount,
        creditNormal: false,
      },
    });
    return true;
  };

  return (
    <>
      <SenseDashboardWidget
        compactActions
        compactSecondaryActions={2}
        onOpenLink={openCost}
      />
      {evidence && (
        <LedgerEvidenceSheet
          {...evidence}
          open
          setOpen={(open) => {
            if (!open) {
              setEvidence(undefined);
            }
          }}
        />
      )}
    </>
  );
}
