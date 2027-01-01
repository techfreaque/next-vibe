import type { VehicleLogbookResponse } from "../list/definition";
import type { LogbookGap } from "./drive-fields";

type Trip = VehicleLogbookResponse["trips"][number];

export type BookRow =
  | { trip: Trip; gap?: undefined }
  | { trip?: undefined; gap: LogbookGap };

/** The drives, newest first, with each gap right below the drive after it. */
export function bookRows(
  trips: readonly Trip[],
  gaps: readonly LogbookGap[],
): BookRow[] {
  const rows: BookRow[] = [];
  const open = new Set(gaps);
  const take = (belongs: (gap: LogbookGap) => boolean): void => {
    for (const gap of [...open].toReversed()) {
      if (belongs(gap)) {
        open.delete(gap);
        rows.push({ gap });
      }
    }
  };
  const shown = new Set(trips.map(({ id }) => id));
  for (const trip of trips) {
    // The drive after it is not listed, so it stands above the one before.
    take(
      ({ before, after }) =>
        before?.id === trip.id && !(after && shown.has(after.id)),
    );
    rows.push({ trip });
    take(({ after }) => after?.id === trip.id);
  }
  take(() => true);
  return rows;
}
