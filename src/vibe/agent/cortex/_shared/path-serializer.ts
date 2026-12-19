/**
 * Run read-modify-write operations on one Cortex file one after another.
 *
 * A model sends several edits of one file in one step and the AI loop runs
 * them in parallel (prod 2026-12-19: 7 cortex-edits on one file within
 * 200 ms). Each read the same content, so the last write dropped the other
 * changes. Keyed by user and path: edits of different files still run in
 * parallel. The database row lock in cortex-edit covers writers on other
 * processes; this queue also covers virtual mounts, which have no row.
 */

const tails = new Map<string, Promise<void>>();

export function serializeCortexPath<T>(
  userId: string,
  path: string,
  run: () => Promise<T>,
): Promise<T> {
  const key = `${userId}\u0000${path}`;
  const previous = tails.get(key) ?? Promise.resolve();
  // Runs after the previous operation settled, whether it succeeded or not.
  const result = previous.then(run, run);
  const tail = result.then(
    () => undefined,
    () => undefined,
  );
  tails.set(key, tail);
  void tail.then(() => {
    if (tails.get(key) === tail) {
      tails.delete(key);
    }
    return undefined;
  });
  return result;
}
