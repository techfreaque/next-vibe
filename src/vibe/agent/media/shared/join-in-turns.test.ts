import { expect, test } from "bun:test";

import { joinInTurns } from "./join-in-turns";

const MEGABYTE = 1024 * 1024;

test("joins small and large chunks in order", async () => {
  const chunks = [3, 5 * MEGABYTE + 7, 64 * 1024, 0, 2 * MEGABYTE].map(
    (size, index) => new Uint8Array(size).fill(index + 1),
  );
  const joined = await joinInTurns(chunks);
  expect(joined.equals(Buffer.concat(chunks))).toBe(true);
  const { byteLength } = joined;
  expect((await joinInTurns(chunks, byteLength)).equals(joined)).toBe(true);
  expect((await joinInTurns([])).byteLength).toBe(0);
});

test("other work runs while a large body is joined", async () => {
  let turns = 0;
  let joining = true;
  const count = (): void => {
    turns++;
    if (joining) {
      setImmediate(count);
    }
  };
  setImmediate(count);
  await joinInTurns([new Uint8Array(16 * MEGABYTE)]);
  joining = false;
  expect(turns).toBeGreaterThan(8);
});

test("a body that breaks off is an error, not a short file", async () => {
  async function* broken(): AsyncGenerator<Uint8Array> {
    yield await Promise.resolve(new Uint8Array(8));
    await Promise.reject(new Error("connection lost"));
  }
  await expect(joinInTurns(broken())).rejects.toThrow("connection lost");
  const eight = [new Uint8Array(8)];
  await expect(joinInTurns(eight, 9)).rejects.toThrow("after 8 of 9 bytes");
  await expect(joinInTurns(eight, 7)).rejects.toThrow("longer than its 7");
});
