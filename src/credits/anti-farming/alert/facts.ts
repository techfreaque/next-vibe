import { z } from "zod";

export const signupAlertFactsSchema = z.discriminatedUnion("about", [
  z.object({
    about: z.literal("wave"),
    wave: z.string(),
    label: z.string(),
    accounts: z.number(),
  }),
  z.object({
    about: z.literal("limits"),
    signals: z.number(),
    networks: z.number(),
    top: z.array(
      z.object({
        kind: z.string(),
        network: z.string().nullable(),
        events: z.number(),
      }),
    ),
  }),
]);

export type SignupAlertFacts = z.infer<typeof signupAlertFactsSchema>;
