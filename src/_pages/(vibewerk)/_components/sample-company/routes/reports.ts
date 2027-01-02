import taxAdviser from "@/chart-of-accounts/datev/definition";
import profitLoss from "@/chart-of-accounts/reports/profit-loss/definition";
import vatReturn from "@/tax/vat-return/definition";

import { sampleAnswer, toLookAt } from "./answer";

/** One finished month each: there is nothing to choose in them. */
export const reportAnswers = [
  toLookAt(sampleAnswer(profitLoss.GET, ({ records }) => records.reports)),
  toLookAt(sampleAnswer(taxAdviser.GET, ({ records }) => records.taxAdviser)),
  toLookAt(sampleAnswer(vatReturn.GET, ({ records }) => records.tax)),
];
