import type { SetupTemplate } from "./types";

export const template = {
  id: "freelancer",
  modules: ["ai", "invoicing", "purchasing", "bank", "projects"],
  firstTool: "payment/invoice/create",
} as const satisfies SetupTemplate;
