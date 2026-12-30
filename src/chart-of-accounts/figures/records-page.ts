/** The Sense record result accepts at most this many top-level rows. */
const RECORD_PAGE_SIZE = 1000;

export function accountingRecordsPage(
  total: number,
  requestedPage: number,
): {
  currentPage: number;
  pageSizeApplied: number;
  total: number;
  start: number;
  end: number;
  rowCount: number;
} {
  const currentPage = Math.min(
    requestedPage,
    Math.max(1, Math.ceil(total / RECORD_PAGE_SIZE)),
  );
  const start = (currentPage - 1) * RECORD_PAGE_SIZE;
  const end = Math.min(start + RECORD_PAGE_SIZE, total);
  return {
    currentPage,
    pageSizeApplied: RECORD_PAGE_SIZE,
    total,
    start,
    end,
    rowCount: end - start,
  };
}
