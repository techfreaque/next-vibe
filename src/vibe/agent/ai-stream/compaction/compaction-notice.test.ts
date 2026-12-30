import { expect, it } from "bun:test";

import {
  type CompactionNotice,
  updateCompactionNotice,
} from "./compaction-notice";

function pending(): CompactionNotice {
  return {
    id: crypto.randomUUID(),
    threshold: 40_000,
    favoriteId: null,
    skillId: null,
  };
}

it("keeps a notice received before the first subscription acknowledgement", () => {
  const notice = pending();
  const live = updateCompactionNotice(null, { notice });

  expect(updateCompactionNotice(live, { beforeFirstAck: true })).toEqual(
    notice,
  );
  expect(updateCompactionNotice(live, {})).toBeNull();
});

it("closes only the choice identified by the completion event", () => {
  const notice = pending();
  const older = pending();

  expect(updateCompactionNotice(notice, { id: older.id })).toEqual(notice);
  expect(updateCompactionNotice(notice, { id: notice.id })).toBeNull();
});
