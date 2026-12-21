import { z } from "zod";

export const networkSchema = z.object({
  kind: z.enum([
    "residential",
    "mobile",
    "hosting",
    "vpn",
    "proxy",
    "tor",
    "relay",
    "unknown",
  ]),
  operator: z.string().nullable(),
  asn: z.number().nullable(),
  hosting: z.boolean(),
});

export type IpNetwork = z.infer<typeof networkSchema>;

/** Localize the category at display time. Names identify the observed range owner. */
export function formatIpNetwork(network: IpNetwork, label: string): string {
  const operator =
    network.operator ?? (network.asn === null ? null : `AS${network.asn}`);
  return operator ? `${label} (${operator})` : label;
}
