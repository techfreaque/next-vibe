type TimeGroup = "today" | "lastWeek" | "lastMonth" | "older";

function timeGroupBoundaries(
  useUtcBoundaries: boolean,
  now: Date,
): readonly [number, number, number] {
  const todayStartMs = useUtcBoundaries
    ? Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    : new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekAgoMs = todayStartMs - 7 * 24 * 60 * 60 * 1000;
  const monthAgoMs = todayStartMs - 30 * 24 * 60 * 60 * 1000;
  return [todayStartMs, weekAgoMs, monthAgoMs];
}

export function getTimeGroup(
  updatedAt: Date | string,
  useUtcBoundaries = false,
  now = new Date(),
): TimeGroup {
  return resolveTimeGroup(
    updatedAt,
    timeGroupBoundaries(useUtcBoundaries, now),
  );
}

function resolveTimeGroup(
  updatedAt: Date | string,
  [todayStartMs, weekAgoMs, monthAgoMs]: readonly [number, number, number],
): TimeGroup {
  const updatedMs = new Date(updatedAt).getTime();
  if (updatedMs >= todayStartMs) {
    return "today";
  }
  if (updatedMs >= weekAgoMs) {
    return "lastWeek";
  }
  if (updatedMs >= monthAgoMs) {
    return "lastMonth";
  }
  return "older";
}

export function groupByTime<T extends { updatedAt: Date | string }>(
  threads: readonly T[],
  useUtcBoundaries = false,
  now = new Date(),
): Record<TimeGroup, T[]> {
  const groups: Record<TimeGroup, T[]> = {
    today: [],
    lastWeek: [],
    lastMonth: [],
    older: [],
  };
  const boundaries = timeGroupBoundaries(useUtcBoundaries, now);
  for (const thread of threads) {
    groups[resolveTimeGroup(thread.updatedAt, boundaries)].push(thread);
  }
  return groups;
}
