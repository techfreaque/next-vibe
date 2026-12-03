import { z } from "zod";

const authorizationOrigins = new Set([
  "https://auth.enablebanking.com",
  "https://tilisy.enablebanking.com",
]);

export const enableBankingAuthorizationUrl = z
  .url({ protocol: /^https$/u, normalize: true })
  .refine(
    (value) => {
      try {
        const url = new URL(value);
        return (
          authorizationOrigins.has(url.origin) && !url.username && !url.password
        );
      } catch {
        return false;
      }
    },
    { message: "Invalid Enable Banking authorization URL" },
  );
