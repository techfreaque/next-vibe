import type { ChatMessage } from "../../../chat/db";

type PictureRow = Pick<ChatMessage, "metadata">;

/**
 * Does this branch hold a picture the next request carries again? Rows oldest
 * first: pictures before the last summary are not sent again. Read by the turn
 * setup (route choice) and by the composer (price of that route).
 */
export function rowsHoldPicture(rows: readonly PictureRow[]): boolean {
  const summary = rows.findLastIndex(
    (row) => row.metadata?.isCompacting === true,
  );
  return rows
    .slice(summary + 1)
    .some((row) =>
      row.metadata?.attachments?.some((file) =>
        file.mimeType.startsWith("image/"),
      ),
    );
}
