import type { SetupTemplate } from "./types";

export const template = {
  id: "wholeCompany",
  modules: "all",
  firstTool: "payment/invoice/create",
} as const satisfies SetupTemplate;
