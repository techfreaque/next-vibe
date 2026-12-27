import { z } from "zod";

import { wsChannelDescriptorSchema } from "./types";

export const collectionSubscriptionSchema = z.object({
  channel: z.string(),
  descriptor: wsChannelDescriptorSchema,
});

export type CollectionSubscription = z.output<
  typeof collectionSubscriptionSchema
>;
