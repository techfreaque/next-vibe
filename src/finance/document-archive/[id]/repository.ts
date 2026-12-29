import "server-only";

import { type ArchiveContext, ArchiveRepository } from "../repository";

export class ArchiveRecordRepository {
  static get(
    id: string,
    before: number | undefined,
    ctx: ArchiveContext,
  ): ReturnType<typeof ArchiveRepository.record> {
    return ArchiveRepository.record(id, before, ctx);
  }
}
