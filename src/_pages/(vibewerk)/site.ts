import { site as config } from "@/env/sites/vibewerk";

/** What the texts of this site name. Safe for the browser: no secrets. */
export const site = {
  name: config.name,
  domain: config.domain,
  mail: config.mail,
} as const;
