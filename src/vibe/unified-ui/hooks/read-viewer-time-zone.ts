import { cookies } from "next-vibe/ui/lib/headers";

import {
  isValidTimeZone,
  TIME_ZONE_COOKIE_NAME,
} from "../../core/utils/time-zone";

/** The viewer's own time zone on the server, once their browser has told us. */
export async function readViewerTimeZone(): Promise<string | null> {
  const timeZone = (await cookies()).get(TIME_ZONE_COOKIE_NAME)?.value;
  return timeZone && isValidTimeZone(timeZone) ? timeZone : null;
}
