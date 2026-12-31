/** `[name]` stands for one segment, `[...name]` for the rest of the address. */
function matches(pattern: readonly string[], path: readonly string[]): boolean {
  const [segment, ...rest] = pattern;
  if (segment === undefined) {
    return path.length === 0;
  }
  if (segment.startsWith("[...")) {
    return path.length > 0;
  }
  return (
    path[0] !== undefined &&
    (segment.startsWith("[") || segment === path[0]) &&
    matches(rest, path.slice(1))
  );
}

function segmentsOf(path: string): string[] {
  return path.split("/").filter(Boolean);
}

export function matchesPagePath(pattern: string, path: string): boolean {
  return matches(segmentsOf(pattern), segmentsOf(path));
}
