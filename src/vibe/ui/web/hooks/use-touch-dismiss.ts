"use client";

import type { RefObject } from "react";
import { useEffect, useEffectEvent } from "react";

interface TouchDismissOptions {
  open: boolean;
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  onDismiss: () => void;
}

/**
 * False once the trigger scrolled out of the viewport or under other UI. The
 * box itself may lie over the trigger until it is repositioned.
 */
function isTriggerVisible(
  trigger: HTMLElement,
  content: HTMLElement | null,
): boolean {
  const rect = trigger.getBoundingClientRect();
  const hit = trigger.ownerDocument.elementFromPoint(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
  );
  return (
    hit !== null &&
    (trigger.contains(hit) || hit.contains(trigger) || !!content?.contains(hit))
  );
}

/**
 * Closes a small info box the way a phone user expects: on a touch outside it
 * and as soon as they scroll. Radix waits for the `click` after an outside
 * touch, and a touch that turns into a scroll never produces one, so the box
 * stayed open and followed the page.
 *
 * Scrolling the app does by itself (a streaming reply) keeps the box open
 * until its trigger is out of sight.
 */
export function useTouchDismiss({
  open,
  triggerRef,
  contentRef,
  onDismiss,
}: TouchDismissOptions): void {
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const gesture = { moved: false };
    const isWithin = (
      ref: RefObject<HTMLElement | null>,
      target: EventTarget | null,
    ): boolean => target instanceof Node && !!ref.current?.contains(target);

    const onPointerDown = (event: PointerEvent): void => {
      if (
        event.pointerType === "touch" &&
        !isWithin(triggerRef, event.target) &&
        !isWithin(contentRef, event.target)
      ) {
        dismiss();
      }
    };
    const onTouchMove = (): void => {
      gesture.moved = true;
    };
    const onScroll = (event: Event): void => {
      const trigger = triggerRef.current;
      if (
        !trigger ||
        !(event.target instanceof Node) ||
        !event.target.contains(trigger)
      ) {
        return;
      }
      if (gesture.moved || !isTriggerVisible(trigger, contentRef.current)) {
        dismiss();
      }
    };

    const passive = { capture: true, passive: true };
    document.addEventListener("pointerdown", onPointerDown, passive);
    document.addEventListener("touchmove", onTouchMove, passive);
    document.addEventListener("scroll", onScroll, passive);
    return (): void => {
      document.removeEventListener("pointerdown", onPointerDown, passive);
      document.removeEventListener("touchmove", onTouchMove, passive);
      document.removeEventListener("scroll", onScroll, passive);
    };
  }, [open, triggerRef, contentRef]);
}
