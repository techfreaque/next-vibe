const loads = new Map<string, Promise<boolean>>();

/**
 * Loads another company's browser script once per page. False when the browser
 * could not load it; the next call tries again.
 */
export function loadExternalScript(
  src: string,
  dataAttribute?: string,
): Promise<boolean> {
  const running = loads.get(src);
  if (running) {
    return running;
  }
  const load = new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    script.src = src;
    if (dataAttribute) {
      script.setAttribute(`data-${dataAttribute}`, "");
    }
    script.addEventListener("load", () => resolve(true));
    script.addEventListener("error", () => {
      loads.delete(src);
      script.remove();
      resolve(false);
    });
    document.head.append(script);
  });
  loads.set(src, load);
  return load;
}
