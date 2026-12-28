import { z } from "zod";

import type { SkRuzStatementFigures } from "../shared/schema";
import { readJson } from "./text";
import type { HttpTransport } from "./types";

// UZPODv14, MF/18009/2014-74, verified against the RÚZ template and its PDF.
const TEMPLATE_ID = 699;
const MAX_REPORTS = 3;
const WHOLE_EUROS = /^-?\d+$/u;
const MONTH = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/u);
const INDIVIDUAL = {
  konsolidovana: z.literal(false).optional(),
  konsolidovanaZavierkaUstrednejStatnejSpravy: z.literal(false).optional(),
  suhrnnaUctovnaZavierkaVerejnejSpravy: z.literal(false).optional(),
};

const filingSchema = z.object({
  id: z.number(),
  idUJ: z.number(),
  typ: z.literal("Riadna"),
  ...INDIVIDUAL,
  obdobieOd: MONTH,
  obdobieDo: MONTH,
  idUctovnychVykazov: z.array(z.number().int().positive()),
});

const reportSchema = z.object({
  id: z.number(),
  idUctovnejZavierky: z.number(),
  idSablony: z.literal(TEMPLATE_ID),
  pristupnostDat: z.literal("Verejné"),
  // This form is printed in whole euros. The verified response omits mena.
  mena: z.undefined().optional(),
  stav: z.undefined().optional(),
  obsah: z.object({
    titulnaStrana: z.object({
      ico: z.string(),
      typZavierky: z.literal("Riadna"),
      ...INDIVIDUAL,
      obdobieOd: MONTH,
      obdobieDo: MONTH,
      predchadzajuceObdobieOd: MONTH.optional().catch(undefined),
      predchadzajuceObdobieDo: MONTH.optional().catch(undefined),
    }),
    tabulky: z
      .array(
        z.object({
          nazov: z.object({ sk: z.string() }),
          data: z.array(z.string()),
        }),
      )
      .length(3),
  }),
});

function monthIndex(month: string): number {
  return Number(month.slice(0, 4)) * 12 + Number(month.slice(5));
}

function euros(cell: string | undefined): number | null {
  if (cell === undefined || !WHOLE_EUROS.test(cell)) {
    return null;
  }
  const amount = Number(cell);
  return Number.isSafeInteger(amount) ? amount : null;
}

function periodFigures(
  periodStart: string,
  periodEnd: string,
  amounts: Pick<
    SkRuzStatementFigures["current"],
    "totalAssets" | "equity" | "netTurnover" | "profitAfterTax"
  >,
): SkRuzStatementFigures["current"] | null {
  return Object.values(amounts).every((amount) => amount === null)
    ? null
    : { periodStart, periodEnd, ...amounts };
}

export async function getSkRuzStatementFigures(
  baseUrl: string,
  transport: HttpTransport,
  latest: { id: number; body: Uint8Array; unitId: number; ico: string },
): Promise<SkRuzStatementFigures | null> {
  const filing = readJson(latest.body, filingSchema);
  if (
    !filing ||
    filing.id !== latest.id ||
    filing.idUJ !== latest.unitId ||
    monthIndex(filing.obdobieDo) - monthIndex(filing.obdobieOd) !== 11
  ) {
    return null;
  }

  const reportIds = [...new Set(filing.idUctovnychVykazov)].slice(
    0,
    MAX_REPORTS,
  );
  for (const id of reportIds) {
    const response = await transport({
      url: `${baseUrl}/uctovny-vykaz?id=${id}`,
      method: "GET",
      headers: { accept: "application/json" },
    });
    if (response.networkError !== null || response.status !== 200) {
      continue;
    }
    const report = readJson(response.body, reportSchema);
    if (
      !report ||
      report.id !== id ||
      report.idUctovnejZavierky !== filing.id
    ) {
      continue;
    }
    const { titulnaStrana: cover, tabulky: tables } = report.obsah;
    if (
      cover.ico !== latest.ico ||
      cover.obdobieOd !== filing.obdobieOd ||
      cover.obdobieDo !== filing.obdobieDo
    ) {
      continue;
    }
    const assets = tables.find((table) => table.nazov.sk === "Strana aktív");
    const liabilities = tables.find(
      (table) => table.nazov.sk === "Strana pasív",
    );
    const income = tables.find(
      (table) => table.nazov.sk === "Výkaz ziskov a strát",
    );
    if (
      assets?.data.length !== 78 * 4 ||
      liabilities?.data.length !== 67 * 2 ||
      income?.data.length !== 61 * 2
    ) {
      continue;
    }

    // Assets row 01: gross, correction, current net, prior net.
    // Equity row 80 is the second row in liabilities; turnover and profit
    // are the first and last income rows. These tables contain two amounts per row.
    const current = periodFigures(filing.obdobieOd, filing.obdobieDo, {
      totalAssets: euros(assets.data[2]),
      equity: euros(liabilities.data[2]),
      netTurnover: euros(income.data[0]),
      profitAfterTax: euros(income.data[120]),
    });
    if (!current) {
      continue;
    }

    const priorStart = cover.predchadzajuceObdobieOd;
    const priorEnd = cover.predchadzajuceObdobieDo;
    const prior =
      priorStart &&
      priorEnd &&
      monthIndex(filing.obdobieOd) - monthIndex(priorStart) === 12 &&
      monthIndex(filing.obdobieDo) - monthIndex(priorEnd) === 12
        ? periodFigures(priorStart, priorEnd, {
            totalAssets: euros(assets.data[3]),
            equity: euros(liabilities.data[3]),
            netTurnover: euros(income.data[1]),
            profitAfterTax: euros(income.data[121]),
          })
        : null;
    return { reportId: report.id, currency: "EUR", current, prior };
  }
  return null;
}
