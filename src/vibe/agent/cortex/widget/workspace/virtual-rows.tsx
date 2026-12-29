"use client";

import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { useResizeObserver } from "next-vibe/ui/hooks/use-resize-observer";
import {
  type JSX,
  memo,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

/** Rows kept ready above and below the visible part. */
const SPARE_ROWS = 8;

/** Scrolling only draws the rows that come into view, the others stay. */
const Row = memo(function Row({
  index,
  render,
}: {
  index: number;
  render: (index: number) => ReactNode;
}): ReactNode {
  return render(index);
});

/**
 * A long list of rows with the same height that only draws what is visible,
 * so 5,000 files scroll like fifty. It scrolls itself; `active` stays in view.
 */
export function VirtualRows({
  count,
  rowHeight,
  active,
  renderRow,
  after,
}: {
  count: number;
  rowHeight: number;
  /** Row that must be visible, e.g. the one reached with the arrow keys. */
  active: number | null;
  renderRow: (index: number) => ReactNode;
  /** Below the last row. */
  after?: ReactNode;
}): JSX.Element {
  const scroller = useRef<DivRefObject | null>(null);
  const body = useRef<DivRefObject | null>(null);
  const { height } = useResizeObserver(scroller);
  const [first, setFirst] = useState(0);

  useEffect(() => {
    const element = scroller.current;
    if (!element) {
      return undefined;
    }
    const onScroll = (): void => {
      const above =
        element.getBoundingClientRect().top -
        (body.current?.getBoundingClientRect().top ?? 0);
      setFirst(Math.max(0, Math.floor(above / rowHeight)));
    };
    onScroll();
    element.addEventListener("scroll", onScroll);
    return (): void => element.removeEventListener("scroll", onScroll);
  }, [rowHeight]);

  useEffect(() => {
    const element = scroller.current;
    const rows = body.current;
    if (!element || !rows || active === null) {
      return;
    }
    const top =
      rows.getBoundingClientRect().top +
      active * rowHeight -
      element.getBoundingClientRect().top;
    if (top < 0) {
      element.scrollTo({ top: element.scrollTop + top });
    } else if (top + rowHeight > element.clientHeight) {
      element.scrollTo({
        top: element.scrollTop + top + rowHeight - element.clientHeight,
      });
    }
  }, [active, rowHeight]);

  const from = Math.max(0, first - SPARE_ROWS);
  const to = Math.min(
    count,
    first + Math.ceil((height || 600) / rowHeight) + SPARE_ROWS,
  );
  return (
    <Div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
      <Div
        ref={body}
        role="presentation"
        style={{ height: count * rowHeight, position: "relative" }}
      >
        <Div
          role="presentation"
          style={{
            position: "absolute",
            top: from * rowHeight,
            left: 0,
            right: 0,
          }}
        >
          {[...Array(Math.max(0, to - from)).keys()].map((offset) => (
            <Row key={from + offset} index={from + offset} render={renderRow} />
          ))}
        </Div>
      </Div>
      {after}
    </Div>
  );
}
