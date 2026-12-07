"use client";

import { SlotPortal } from "next-vibe/ui/components/slot-portal";
import {
  type Context,
  createContext,
  type JSX,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { RecordStatus } from "../../../core/definition/record-status";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { permissionsRegistry } from "../../../core/permissions/registry";
import type { WidgetData } from "../../../core/utils/json";
import { parseError } from "../../../core/utils/parse-error";
import { Platform } from "../../../platforms/platforms";
import {
  useOptionalWidgetLogger,
  useOptionalWidgetUser,
} from "../../_shared/use-widget-context";
import { resolveEndpoint } from "../../hooks/resolve-endpoint";
import { apiClient } from "../../hooks/store";
import { useToolPageFrame } from "../control-panel/context";
import { bindRecordStatusUpdate, readRecordStatus } from "./status-model";
import { RecordStatusbar } from "./statusbar";

interface RecordStatusSlot {
  /** The statusbar the definition declares, or null. */
  node: ReactNode;
  /** A form view that owns the status row; returns the release. */
  claim: () => () => void;
}

declare global {
  var __vibeRecordStatusSlotContext:
    | Context<RecordStatusSlot | null>
    | undefined;
}

// One context across separate module evaluations (renderer, lazy widgets, HMR).
const RecordStatusSlotContext = (globalThis.__vibeRecordStatusSlotContext ??=
  createContext<RecordStatusSlot | null>(null));

/**
 * The declared statusbar for a form view that draws its own status row.
 * Mounting claims the row, so the page never shows two statusbars: a widget
 * that passes its own statusbar suppresses the declared one, a widget that
 * passes none shows the declared one in its row.
 */
export function useDeclaredRecordStatusbar(): ReactNode {
  const slot = useContext(RecordStatusSlotContext);
  // Embedded pages sit below a frame reset and never take the host's row.
  const framed = useToolPageFrame() !== null;
  const claim = framed ? slot?.claim : undefined;
  useLayoutEffect(() => claim?.(), [claim]);
  return framed ? (slot?.node ?? null) : null;
}

function updateKey(update: RecordStatus["update"]): string | undefined {
  return update ? [...update.path, update.method].join("/") : undefined;
}

function DeclaredStatusbar({
  endpoint,
  status,
  data,
  locale,
}: {
  endpoint: CreateApiEndpointAny;
  status: RecordStatus;
  data: WidgetData;
  locale: CountryLanguage;
}): JSX.Element | null {
  const user = useOptionalWidgetUser();
  const logger = useOptionalWidgetLogger();
  const key = updateKey(status.update);
  const [target, setTarget] = useState<{
    key: string;
    endpoint: CreateApiEndpointAny;
  }>();
  const [pending, setPending] = useState<string>();
  const [error, setError] = useState<{ message?: string }>();
  useEffect(() => {
    if (!key) {
      return undefined;
    }
    const controller = new AbortController();
    void resolveEndpoint(key)
      .then((resolved) => {
        if (!controller.signal.aborted && resolved) {
          setTarget({ key, endpoint: resolved });
        }
        return undefined;
      })
      .catch((reason: Error) => {
        logger?.error("Failed to load the status update", parseError(reason), {
          endpoint: key,
        });
      });
    return (): void => controller.abort();
  }, [key, logger]);

  const { t } = endpoint.scopedTranslation.scopedT(locale);
  const model = readRecordStatus(endpoint, status, data);
  if (!model.options.length || model.value === undefined) {
    return null;
  }
  const update = status.update;
  const updateEndpoint =
    target && target.key === key ? target.endpoint : undefined;
  const allowed =
    update &&
    user &&
    logger &&
    updateEndpoint &&
    permissionsRegistry.validateEndpointAccess(
      updateEndpoint,
      user,
      Platform.NEXT_PAGE,
    ).allowed
      ? { update, user, logger, endpoint: updateEndpoint }
      : undefined;
  const select = allowed
    ? async (next: string): Promise<void> => {
        setError(undefined);
        const binding = bindRecordStatusUpdate(
          allowed.update,
          allowed.endpoint,
          model,
          next,
        );
        if (!binding.ok) {
          setError({});
          return;
        }
        setPending(next);
        const response = await apiClient.mutate(
          allowed.endpoint,
          allowed.logger,
          allowed.user,
          binding.args.data,
          binding.args.urlPathParams,
          locale,
        );
        if (!response.success) {
          setPending(undefined);
          setError({ message: response.message });
          return;
        }
        // Every cached read of this record refetches, the open page included.
        await apiClient.refetchEndpointVariants(endpoint, allowed.logger);
        setPending(undefined);
      }
    : undefined;
  return (
    <RecordStatusbar
      locale={locale}
      options={model.options.map((option) => ({
        value: option.value,
        label: t(option.label),
      }))}
      value={model.value}
      onSelect={select ? (next) => void select(next) : undefined}
      pendingValue={pending}
      error={error !== undefined}
      errorMessage={error?.message}
    />
  );
}

/**
 * Gives every record page whose definition declares `ui.status` an Odoo
 * statusbar in the frame's second control panel row. A widget that renders
 * `RecordFormView` takes it into its own row instead.
 */
export function RecordStatusProvider({
  endpoint,
  status,
  data,
  locale,
  children,
}: {
  endpoint: CreateApiEndpointAny;
  status: RecordStatus | undefined;
  data: WidgetData;
  locale: CountryLanguage;
  children: ReactNode;
}): JSX.Element {
  const frame = useToolPageFrame();
  const [claims, setClaims] = useState(0);
  const claim = useCallback((): (() => void) => {
    setClaims((count) => count + 1);
    return (): void => setClaims((count) => count - 1);
  }, []);
  const node = useMemo(
    () =>
      status ? (
        <DeclaredStatusbar
          endpoint={endpoint}
          status={status}
          data={data}
          locale={locale}
        />
      ) : null,
    [data, endpoint, locale, status],
  );
  const slot = useMemo(() => ({ node, claim }), [node, claim]);
  return (
    <RecordStatusSlotContext.Provider value={slot}>
      {node && frame && claims === 0 && (
        <SlotPortal target={frame.slots.below}>{node}</SlotPortal>
      )}
      {children}
    </RecordStatusSlotContext.Provider>
  );
}
