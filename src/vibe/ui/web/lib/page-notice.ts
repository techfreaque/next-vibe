/**
 * One sentence over the page, written without React: the page may be broken
 * exactly because a script of it did not arrive intact. One at a time.
 */
export function showPageNotice(text: string, closeLabel: string): void {
  if (document.querySelector("[data-page-notice]")) {
    return;
  }
  const notice = document.createElement("div");
  notice.dataset["pageNotice"] = "";
  notice.role = "alert";
  notice.style.cssText =
    "position:fixed;z-index:2147483647;left:16px;right:16px;top:16px;margin:0 auto;max-width:36rem;padding:16px;border:1px solid var(--color-border,GrayText);border-radius:8px;background:var(--color-popover,Canvas);color:var(--color-popover-foreground,CanvasText);font:16px/1.5 var(--font-sans,system-ui,sans-serif)";
  const sentence = document.createElement("p");
  sentence.style.cssText = "margin:0 0 12px";
  sentence.textContent = text;
  const close = document.createElement("button");
  close.type = "button";
  close.style.cssText =
    "min-height:44px;padding:0 16px;border:1px solid var(--color-border,GrayText);border-radius:6px;background:transparent;color:inherit;font:inherit;cursor:pointer";
  close.textContent = closeLabel;
  close.addEventListener("click", () => notice.remove());
  notice.append(sentence, close);
  document.body.append(notice);
}
