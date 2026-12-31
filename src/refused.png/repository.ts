/** The question's preview picture comes from the module that owns the answers. */

import "server-only";

import { RefusalAnswersRepository } from "next-vibe/agent/refusal-index/answers/repository";

export const shareImage = RefusalAnswersRepository.shareImage.bind(
  RefusalAnswersRepository,
);
