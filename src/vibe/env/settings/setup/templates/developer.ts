import type { SetupTemplate } from "./types";

export const template = {
  id: "developer",
  modules: ["ai"],
} as const satisfies SetupTemplate;
