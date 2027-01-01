/** Native screens keep their own scroll position. */
export const useScrollReturn: (contentId: string) => void = () => undefined;
export const expectRowInView: (expected: boolean) => void = () => undefined;
export const keepInView: (
  row: { readonly scrollHeight: number } | null,
) => void = () => undefined;
