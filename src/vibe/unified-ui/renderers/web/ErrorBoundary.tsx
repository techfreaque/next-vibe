"use client";
import { useApprovalDetailsReady } from "next-vibe/execute-tool/approval-target";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "next-vibe/ui/components/accordion";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { Pre } from "next-vibe/ui/components/pre";
import { LoggerContext } from "next-vibe/ui/hooks/logger-provider";
import {
  Component,
  type ErrorInfo,
  type JSX,
  type ReactNode,
  useEffect,
  useRef,
} from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { createClientLogger } from "../../../logger/client";
import { reportRenderError } from "../../../logger/report-render-error";
import type { EndpointLogger } from "../../../logger/types";
import { isWidgetLoadFailure } from "../../_shared/lazy-widget";
import { type WidgetErrorBoundaryProps } from "../../_shared/react-types";
import { scopedTranslation } from "../../hooks/i18n";
import { useIsOnline } from "../../hooks/online-manager";
/** The code of a widget did not arrive. It is asked for again by itself. */
function NotLoaded({
  locale,
  onRetry,
}: {
  locale: CountryLanguage;
  onRetry: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const online = useIsOnline();
  const wasOffline = useRef(!online);
  useEffect(() => {
    if (online && wasOffline.current) {
      onRetry();
    }
  }, [online, onRetry]);
  return (
    <EmptyBlock
      title={t("widgets.errorBoundary.notLoaded")}
      message={t(
        online
          ? "widgets.errorBoundary.notLoadedOnline"
          : "widgets.errorBoundary.notLoadedOffline",
      )}
      action={
        online
          ? { label: t("widgets.errorBoundary.retry"), onClick: onRetry }
          : undefined
      }
    />
  );
}

function BlockApproval(): null {
  useApprovalDetailsReady(false);
  return null;
}

/**
 * Widget Error Boundary State
 */
interface WidgetErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Widget Error Boundary Component
 * Catches errors in widget rendering and displays a fallback UI
 */
export class WidgetErrorBoundary extends Component<
  WidgetErrorBoundaryProps,
  WidgetErrorBoundaryState
> {
  static contextType = LoggerContext;
  declare context: EndpointLogger | null;

  constructor(props: WidgetErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(
    error: Error,
  ): Partial<WidgetErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({
      errorInfo,
    });

    // ErrorBoundary must log errors - this is client-side React code catching unexpected runtime errors
    // console.error is the standard and appropriate way to log in React ErrorBoundaries
    // eslint-disable-next-line no-console -- ErrorBoundary requires console.error for client-side error visibility
    console.error("Widget rendering error:", error, errorInfo);

    // Persist: the widget shows a fallback card, the user sees a broken panel.
    reportRenderError({
      // Outside a LoggerProvider (rare) a fresh client logger still reports
      logger: this.context ?? createClientLogger(false, this.props.locale),
      boundary: "WidgetErrorBoundary",
      error,
      componentStack: errorInfo.componentStack,
    });

    // Call error callback if provided for custom handling (error reporting services, etc.)
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <>
        <BlockApproval />
        {this.renderError()}
      </>
    );
  }

  private renderError(): ReactNode {
    if (this.state.error && isWidgetLoadFailure(this.state.error)) {
      return (
        <NotLoaded
          locale={this.props.locale}
          onRetry={() =>
            this.setState({ hasError: false, error: null, errorInfo: null })
          }
        />
      );
    }
    // Use custom fallback if provided
    if (this.props.fallback) {
      return this.props.fallback;
    }

    const { t } = scopedTranslation.scopedT(this.props.locale);

    // Default error UI
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>{t("widgets.errorBoundary.title")}</AlertTitle>
        <AlertDescription>
          {this.state.error?.message ||
            t("widgets.errorBoundary.defaultMessage")}
          {this.state.errorInfo && (
            <Accordion type="single" collapsible className="mt-2 text-xs">
              <AccordionItem value="details">
                <AccordionTrigger>
                  {t("widgets.errorBoundary.errorDetails")}
                </AccordionTrigger>
                <AccordionContent>
                  <Pre className="mt-2 overflow-auto p-2 bg-muted rounded">
                    {this.state.errorInfo.componentStack}
                  </Pre>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </AlertDescription>
      </Alert>
    );
  }
}
