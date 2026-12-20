/**
 * How a message sent while a reply runs reaches the model. The server sets it
 * on the message as it happens (intake queue, the running turn's prepareStep,
 * the queue processor), so the bubble states what is really going on:
 * - "next-step": waiting in the running turn's queue; the model reads it at
 *   its next step (after a tool call) or, if the reply ends first, it runs as
 *   its own turn right after;
 * - "after-reply": runs as its own turn after the reply (a send with files or
 *   a recording, a send behind one, or the reply ended before a next step);
 * - "added-to-reply": the running turn read it at a step.
 */
export const QUEUE_DELIVERIES = [
  "next-step",
  "after-reply",
  "added-to-reply",
] as const;
export type QueueDelivery = (typeof QUEUE_DELIVERIES)[number];
