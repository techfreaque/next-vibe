import { querySelector } from "next-vibe/ui/lib/dom";
import { useEffect, useState } from "react";

const LOOK_EVERY_MS = 50;
/** An app that takes longer shows that it is loading. */
const WAIT_MS = 2500;
/** The same picture this many times in a row: nothing more comes. */
const STILL_LOOKS = 3;
const LOADING = ".animate-spin, .animate-pulse, [aria-busy=true]";

/** True once the app on the stage has loaded and stands still. */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let seen = "";
    let looks = 0;
    let waited = 0;
    const timer = setInterval(() => {
      waited += LOOK_EVERY_MS;
      const stage = querySelector<HTMLElement>("[data-sample-stage]");
      const picture =
        stage && !stage.querySelector(LOADING)
          ? `${stage.scrollHeight} ${stage.textContent ?? ""}`
          : "";
      looks = picture.length > 0 && picture === seen ? looks + 1 : 0;
      seen = picture;
      if (looks >= STILL_LOOKS || waited >= WAIT_MS) {
        clearInterval(timer);
        setSettled(true);
      }
    }, LOOK_EVERY_MS);
    return (): void => clearInterval(timer);
  }, []);
  return settled;
}
