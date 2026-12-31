import type { SetupTemplate } from "./types";

export const template = {
  id: "privateAi",
  modules: ["ai", "documents"],
} as const satisfies SetupTemplate;
