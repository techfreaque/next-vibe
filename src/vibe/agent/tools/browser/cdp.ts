/**
 * Commands to the shared Chrome that chrome-devtools-mcp cannot send.
 *
 * No "server-only" and no app env here: the native agent worker imports this.
 */

import { z } from "zod";

const COMMAND_TIMEOUT_MS = 5000;

const versionSchema = z.object({ webSocketDebuggerUrl: z.string() });

const windowSchema = z.object({
  windowId: z.number(),
  bounds: z.object({ windowState: z.string() }),
});

const messageSchema = z.object({
  id: z.number().optional(),
  result: z.record(z.string(), z.json()).optional(),
  error: z.object({ message: z.string() }).optional(),
  /** Only on `Page.screencastFrame`, the one event used here. */
  params: z.object({ sessionId: z.number() }).optional().catch(undefined),
});

type CdpParams = Record<
  string,
  | string
  | number
  | boolean
  | undefined
  | Record<string, string | boolean>
  | Record<string, string | boolean>[]
>;
type CdpResult = NonNullable<z.infer<typeof messageSchema>["result"]>;

interface CdpConnection {
  /** The answer, or null when Chrome refused, closed or did not answer. */
  send: (
    method: string,
    params?: CdpParams,
    timeoutMs?: number,
  ) => Promise<CdpResult | null>;
  close: () => void;
}

/** Connect to one tab, or to the browser itself without a target id. */
async function connect(
  port: number,
  targetId?: string,
): Promise<CdpConnection | null> {
  let url = `ws://127.0.0.1:${port}/devtools/page/${targetId}`;
  if (!targetId) {
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- local Chrome DevTools Protocol
      const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
        signal: AbortSignal.timeout(COMMAND_TIMEOUT_MS),
      });
      url = versionSchema.parse(await response.json()).webSocketDebuggerUrl;
    } catch {
      return null;
    }
  }
  const socket = new WebSocket(url);
  const pending = new Map<number, (result: CdpResult | null) => void>();
  let nextId = 1;
  const send: CdpConnection["send"] = (
    method,
    params = {},
    timeoutMs = COMMAND_TIMEOUT_MS,
  ) =>
    new Promise((resolve) => {
      const id = nextId++;
      const finish = (result: CdpResult | null): void => {
        clearTimeout(timer);
        pending.delete(id);
        resolve(result);
      };
      const timer = setTimeout(() => finish(null), timeoutMs);
      pending.set(id, finish);
      socket.send(JSON.stringify({ id, method, params }));
    });
  socket.addEventListener("message", (event: MessageEvent) => {
    const message = messageSchema.safeParse(JSON.parse(String(event.data)));
    if (!message.success) {
      return;
    }
    const { id, result, params } = message.data;
    if (id !== undefined) {
      pending.get(id)?.(result ?? null);
    } else if (params) {
      // Chrome sends the next frame only after this one was confirmed.
      void send("Page.screencastFrameAck", { sessionId: params.sessionId });
    }
  });
  const opened = await new Promise<boolean>((resolve) => {
    const timer = setTimeout(() => resolve(false), COMMAND_TIMEOUT_MS);
    const settle = (isOpen: boolean): void => {
      clearTimeout(timer);
      resolve(isOpen);
      if (!isOpen) {
        for (const finish of pending.values()) {
          finish(null);
        }
      }
    };
    socket.addEventListener("open", () => settle(true));
    socket.addEventListener("error", () => settle(false));
    socket.addEventListener("close", () => settle(false));
  });
  if (!opened) {
    socket.close();
    return null;
  }
  return { send, close: () => socket.close() };
}

/** Send one command to a tab, or to the browser without a target id. */
export async function sendCdp(
  port: number,
  method: string,
  params?: CdpParams,
  options: { targetId?: string; timeoutMs?: number } = {},
): Promise<CdpResult | null> {
  const connection = await connect(port, options.targetId);
  if (!connection) {
    return null;
  }
  const result = await connection.send(method, params, options.timeoutMs);
  connection.close();
  return result;
}

/**
 * Run `work` while the tab draws frames. Chrome draws nothing for a tab behind
 * another one or in a minimized window, so a screenshot of it would hang. A
 * screencast makes it draw without raising the window or taking the focus.
 */
export async function whileDrawing<T>(
  port: number,
  targetId: string,
  work: () => Promise<T>,
): Promise<T> {
  const connection = await connect(port, targetId);
  await connection?.send("Page.startScreencast", {
    format: "jpeg",
    quality: 1,
    maxWidth: 16,
    maxHeight: 16,
  });
  try {
    return await work();
  } finally {
    connection?.close();
  }
}

/**
 * Let the page open its popups as tabs: a popup with a size would be one more
 * window on the desktop. Runs again before each action, for a new document.
 */
export async function openPopupsAsTabs(
  port: number,
  targetId: string,
): Promise<void> {
  await sendCdp(
    port,
    "Runtime.evaluate",
    {
      expression: `if (!window.open.opensTabs) {
        const open = window.open;
        window.open = Object.assign(
          (url, name, features) => open.call(window, url, name, String(features ?? "")
            .split(",").filter((part) => /^\\s*no(opener|referrer)\\b/i.test(part)).join()),
          { opensTabs: true },
        );
      }`,
    },
    { targetId },
  );
}

/** Show a tab to the person: raise its window, also a minimized one. */
export async function showTab(port: number, targetId: string): Promise<void> {
  const found = windowSchema.safeParse(
    await sendCdp(port, "Browser.getWindowForTarget", { targetId }),
  );
  if (found.success && found.data.bounds.windowState === "minimized") {
    await sendCdp(port, "Browser.setWindowBounds", {
      windowId: found.data.windowId,
      bounds: { windowState: "normal" },
    });
  }
  await sendCdp(port, "Target.activateTarget", { targetId });
}
