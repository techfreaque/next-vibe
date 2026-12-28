/** Ticked batches with their weights as the text the split reads. */
export function lotRefsText(chosen: Record<string, number | null>): string {
  return Object.entries(chosen)
    .map(([id, weight]) =>
      weight === null || Number.isNaN(weight) ? id : `${id} = ${weight}`,
    )
    .join("\n");
}
