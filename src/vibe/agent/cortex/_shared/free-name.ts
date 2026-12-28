/** `name`, or "name (2)", "name (3)" when the folder already has one like it. */
export function freeName(name: string, taken: readonly string[]): string {
  const used = new Set(taken.map((entry) => entry.toLowerCase()));
  const dot = name.lastIndexOf(".");
  const [stem, extension] =
    dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  let free = name;
  for (let count = 2; used.has(free.toLowerCase()); count += 1) {
    free = `${stem} (${count})${extension}`;
  }
  return free;
}
