/** A terminal has no pane to scroll back. */
export const useScrollReturn: (contentId: string) => void = () => undefined;
export const expectRowInView: (expected: boolean) => void = () => undefined;
export const keepInView: (
  row: { readonly scrollHeight: number } | null,
) => void = () => undefined;
