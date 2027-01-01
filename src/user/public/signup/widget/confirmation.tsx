"use client";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { onAuthChangeInOtherTab } from "next-vibe/identity/auth/tab-sync";
import { withLogContext } from "next-vibe/logger/with-log-context";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { Form } from "next-vibe/ui/components/form/form";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Link } from "next-vibe/ui/components/link";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import {
  assignUrl,
  getCurrentUrl,
  silentReplaceState,
} from "next-vibe/ui/lib/location";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { executeMutation } from "next-vibe/unified-ui/hooks/mutation-executor";
import { onNextNetworkReachable } from "next-vibe/unified-ui/hooks/network-reachable";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { authPageHref } from "../../login/callback-url";
import { useLoginPresentation } from "../../login/presentation-context";
import sharedDefinition, {
  type SignupPatchRequestOutput,
  type SignupPatchResponseOutput,
} from "../definition";
import { suggestSignupEmail } from "../email-suggestion";
import type { SignupT } from "../i18n";
import { isMicrosoftConsumerMail } from "../microsoft-mail";
import { normalizeConfirmationNewEmail } from "./confirmation-email";
import { finishBrowserSignup } from "./finish-browser-signup";

function subscribeToConfirmationHash(notify: () => void): () => void {
  return addWindowListener("hashchange", notify);
}

function readConfirmationHash(): string {
  return new URL(getCurrentUrl()).hash.slice(1);
}

/** Resolves true once the page is visible, false if it is left first. */
function untilVisible(): Promise<boolean> {
  if (getVisibilityState() === "visible") {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const finish = (visible: boolean): void => {
      removeVisibility();
      removePageHide();
      resolve(visible);
    };
    const removeVisibility = addDocumentListener("visibilitychange", () => {
      if (getVisibilityState() === "visible") {
        finish(true);
      }
    });
    const removePageHide = addWindowListener("pagehide", () => finish(false));
  });
}

export function SignupConfirmationWidget(): React.JSX.Element {
  const data = useWidgetValue<typeof sharedDefinition.PATCH>();
  const t = useWidgetTranslation<typeof sharedDefinition.PATCH>();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("confirmation.title")}</CardTitle>
        <CardDescription>
          {data?.message ?? t("confirmation.description")}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export function isIdempotentSignupPatch(
  data: SignupPatchRequestOutput,
  statusPoll: boolean,
): boolean {
  return (
    statusPoll || Boolean(data.token) || Boolean(data.code && data.pendingId)
  );
}

export function SignupConfirmationStep({
  pendingId,
  magicLink,
  callbackUrl,
}: {
  pendingId?: string;
  magicLink: boolean;
  callbackUrl?: string | null;
}): React.JSX.Element {
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const loginHref = authPageHref(locale, "login", callbackUrl);
  const retryHref = authPageHref(locale, "signup", callbackUrl);
  const definition =
    useLoginPresentation().endpoints?.signup ?? sharedDefinition;
  const texts = definition.PATCH.scopedTranslation.scopedT(locale);
  const t: SignupT = (key, params) => texts.t(key, params);
  const fragment = useSyncExternalStore(
    subscribeToConfirmationHash,
    readConfirmationHash,
    () => null,
  );
  const linkProof =
    magicLink && fragment !== null
      ? definition.PATCH.requestSchema.safeParse({ token: fragment })
      : null;
  const linkToken = linkProof?.success ? linkProof.data.token : undefined;
  const invalidLink = linkProof !== null && !linkToken;
  const [status, setStatus] = useState<SignupPatchResponseOutput>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  // Already confirmed (another tab, device or the code): send to login.
  const [confirmedElsewhere, setConfirmedElsewhere] = useState(false);
  const [editing, setEditing] = useState(false);
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");
  const [now, setNow] = useState(Date.now);
  const busyRef = useRef(false);
  const hasStatus = useRef(false);
  const revision = useRef(0);
  const stopStatusRecovery = useRef<(() => void) | null>(null);
  const fired = useRef(false);
  // Set once the server says this signup is gone (404) or a link failed:
  // further status polls can only repeat the same error (prod 2026-11-25:
  // 3-4 identical "This signup has expired" 404s per stale confirm page).
  const unavailableRef = useRef(false);
  const focusedBounce = useRef(false);
  const addressActionsRef = useRef<HTMLDivElement>(null);
  const readConfirmationStatus = useCallback(
    async (
      id: string,
      lostWrite: boolean,
    ): Promise<SignupPatchResponseOutput | null> => {
      // A hidden tab's requests get frozen or dropped: ask once the person
      // is back. Leaving the page ends the wait and keeps the failure.
      if (!(await untilVisible())) {
        return null;
      }
      const check = await executeMutation({
        endpoint: definition.PATCH,
        requestData: { pendingId: id, includeConfirmedStatus: true },
        pathParams: undefined,
        user,
        locale,
        logger: withLogContext(logger, {
          signupStatusPoll: true,
          ...(lostWrite && { signupLostWriteProof: true }),
        }),
        options: { retryIdempotentTransport: true },
      });
      return check.success ? check.data : null;
    },
    [definition, user, locale, logger],
  );
  const run = useCallback(
    async (
      data: SignupPatchRequestOutput,
      background = false,
      previousChallenge?: SignupPatchResponseOutput,
    ): Promise<boolean> => {
      if (busyRef.current) {
        return false;
      }
      const statusPoll =
        background &&
        Boolean(data.pendingId) &&
        !data.token &&
        !data.code &&
        !data.resend &&
        !data.newEmail;
      const generation = ++revision.current;
      let redirecting = false;
      const { pendingId: id } = data;
      const lostConfirmation: { status: SignupPatchResponseOutput | null } = {
        status: null,
      };
      const checkLostWrite =
        id && data.code
          ? async (): Promise<boolean> => {
              const next = await readConfirmationStatus(id, true);
              lostConfirmation.status = next?.alreadyConfirmed ? next : null;
              return lostConfirmation.status !== null;
            }
          : undefined;
      if (!background) {
        busyRef.current = true;
        setBusy(true);
        setError("");
      }
      try {
        const response = await executeMutation({
          endpoint: definition.PATCH,
          requestData: data,
          pathParams: undefined,
          user,
          locale,
          logger: withLogContext(logger, {
            signupStatusPoll: statusPoll,
            signupStatusKnown: hasStatus.current,
            signupResend: data.resend === true,
          }),
          options: {
            // Code and magic-link confirmations are safe to resend after a
            // transport loss (prod ewcoFKdhwNHS5FCe 12-20 06:01Z: iOS Safari
            // 25 ms "Load failed" after switching back from Mail, serverReceipt
            // none-recorded): if the first attempt never reached us, the resend
            // confirms and signs the user in; if it already succeeded, the
            // server answers 409 alreadyConfirmed (handled as
            // confirmedElsewhere) and callApi treats clean 4xx as transport
            // recovery.
            retryIdempotentTransport: isIdempotentSignupPatch(data, statusPoll),
            // The poll reads again every 15 s and on return to the tab: a
            // lost poll waits for that read instead of reporting at once.
            refetchesOnReconnect: statusPoll,
            // A resend or email-change write without a code/token stays
            // non-retried on transport loss.
            retryPreRequestTransport: false,
            // A code accepted elsewhere leads to sign-in even if the answer
            // and its session cookie were lost.
            confirmLostWrite: checkLostWrite,
          },
        });
        if (revision.current !== generation) {
          return false;
        }
        let next = response.success ? response.data : lostConfirmation.status;
        if (
          !response.success &&
          (response.noHttpResponse || response.interruptedWriteResponse) &&
          id &&
          data.resend &&
          previousChallenge?.resendAt !== undefined
        ) {
          // A lost resend reply does not authorize another email. Refresh
          // the read-only status and show the newer challenge if it exists.
          const current = await readConfirmationStatus(id, true);
          if (revision.current !== generation) {
            return false;
          }
          if (
            current?.alreadyConfirmed ||
            (current?.address === previousChallenge.address &&
              current.resendAt !== undefined &&
              current.resendAt > previousChallenge.resendAt)
          ) {
            next = current;
          }
        }
        if (
          !response.success &&
          next === null &&
          id &&
          data.code &&
          response.errorType.errorKey ===
            ErrorResponseTypes.INVALID_TOKEN_ERROR.errorKey
        ) {
          // Read the server's attempt state before enabling another submission.
          setCode((current) => (current === data.code ? "" : current));
          const current = await readConfirmationStatus(id, false);
          if (revision.current !== generation) {
            return false;
          }
          if (current?.alreadyConfirmed) {
            next = current;
          } else if (current) {
            hasStatus.current = true;
            setStatus(current);
          }
        }
        if (!response.success && next === null) {
          const alreadyConfirmed =
            response.errorType.errorKey ===
            ErrorResponseTypes.CONFLICT.errorKey;
          if (
            !background ||
            !hasStatus.current ||
            data.token !== undefined ||
            response.errorType.errorCode === 404 ||
            alreadyConfirmed
          ) {
            setError(response.message);
          }
          if (
            response.errorType.errorCode === 404 ||
            alreadyConfirmed ||
            data.token !== undefined
          ) {
            unavailableRef.current = true;
            setUnavailable(true);
            setConfirmedElsewhere(alreadyConfirmed);
          }
          return statusPoll && response.noHttpResponse === true;
        }
        if (next === null) {
          return false;
        }
        if (next.alreadyConfirmed) {
          unavailableRef.current = true;
          setError("");
          setStatus(next);
          setUnavailable(true);
          setConfirmedElsewhere(true);
          return false;
        }
        if (!hasStatus.current) {
          setError("");
        }
        hasStatus.current = true;
        setStatus(next);
        if (next.redirectTo) {
          if (platform !== Platform.CLI && platform !== Platform.MCP) {
            redirecting = true;
            unavailableRef.current = true;
            busyRef.current = true;
            setBusy(true);
            await finishBrowserSignup(
              next.redirectTo,
              next.incognitoAccountId,
              logger,
            );
          }
        } else if (!background) {
          setEditing(false);
          setCode("");
          setNow(Date.now());
        }
      } finally {
        if (!background && !redirecting) {
          busyRef.current = false;
          setBusy(false);
        }
      }
      return false;
    },
    [definition, user, locale, logger, platform, readConfirmationStatus],
  );
  useEffect(() => {
    if (linkToken && !fired.current) {
      fired.current = true;
      void run({ token: linkToken }, true);
    } else if (pendingId && !magicLink) {
      const lifecycle = new AbortController();
      const readStatus = async (
        recoverOnReachability = true,
      ): Promise<void> => {
        stopStatusRecovery.current?.();
        stopStatusRecovery.current = null;
        if (
          lifecycle.signal.aborted ||
          unavailableRef.current ||
          getVisibilityState() === "hidden"
        ) {
          return;
        }
        const result = run({ pendingId, includeConfirmedStatus: true }, true);
        const generation = revision.current;
        if (
          (await result) &&
          recoverOnReachability &&
          !lifecycle.signal.aborted &&
          generation === revision.current
        ) {
          // A visible poll and its immediate retry can both lose the line.
          // Refresh when HTTP answers, without replaying a confirmation.
          stopStatusRecovery.current = onNextNetworkReachable(() => {
            void readStatus(false);
          });
        }
      };
      const initial = setTimeout(() => {
        void readStatus();
      }, 0);
      // Poll only while the tab is visible and refresh on return. Hidden
      // tabs get throttled or frozen: their status checks hung for 15-67 s
      // and failed as "Failed to fetch" while the person read the email
      // (prod 2026-11-25, 7 transport failures with visibilityAtStart hidden).
      const poll = setInterval(() => {
        if (unavailableRef.current) {
          clearInterval(poll);
          return;
        }
        if (getVisibilityState() !== "hidden") {
          void readStatus();
        }
      }, 15000);
      const removeVisibilityListener = addDocumentListener(
        "visibilitychange",
        () => {
          if (getVisibilityState() === "visible") {
            void readStatus();
          }
        },
      );
      // Another tab can consume this challenge before the next status poll.
      // Check this pending signup with the server before leaving its resend
      // controls visible for the rest of the polling interval.
      const removeAuthChangeListener = onAuthChangeInOtherTab((kind) => {
        if (kind === "signup") {
          void readStatus();
        }
      });
      return (): void => {
        lifecycle.abort();
        stopStatusRecovery.current?.();
        stopStatusRecovery.current = null;
        clearTimeout(initial);
        clearInterval(poll);
        removeVisibilityListener();
        removeAuthChangeListener();
      };
    }
    return undefined;
  }, [linkToken, magicLink, pendingId, run]);
  const bounced = status?.bounced;
  useEffect(() => {
    if (!bounced) {
      focusedBounce.current = false;
      return;
    }
    if (focusedBounce.current || editing || busy || unavailable) {
      return;
    }
    const button = addressActionsRef.current?.querySelector?.("button");
    button?.focus();
    focusedBounce.current = Boolean(button);
  }, [bounced, editing, busy, unavailable]);
  const isHeld = status?.held === true;
  useEffect(() => {
    if (isHeld && pendingId) {
      // Closing the tab must not cost the entered details.
      const url = new URL(getCurrentUrl());
      url.searchParams.set("pending", pendingId);
      silentReplaceState(url.toString());
    }
  }, [isHeld, pendingId]);
  const deadline = status?.resendAt ?? 0;
  useEffect(() => {
    if (deadline <= Date.now()) {
      return undefined;
    }
    const tick = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= deadline) {
        clearInterval(tick);
      }
    }, 1000);
    return (): void => clearInterval(tick);
  }, [deadline]);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  const suggestion = suggestSignupEmail(address);
  const codeExhausted = status?.codeExhausted === true;
  const visibleError = invalidLink
    ? t("confirmation.expired")
    : error || (!editing && codeExhausted ? t("confirmation.invalid") : "");
  // The details are saved, no code was sent yet.
  const held = isHeld && !editing;
  const slowMail =
    !bounced &&
    !held &&
    !unavailable &&
    !status?.redirectTo &&
    isMicrosoftConsumerMail(editing ? address : (status?.address ?? ""));
  const submit = (): void => {
    if (busy || !pendingId) {
      return;
    }
    if (editing && address.trim()) {
      const normalized = normalizeConfirmationNewEmail(address);
      if (!normalized) {
        setError(t("fields.email.validation.invalid"));
        return;
      }
      void run({ pendingId, newEmail: normalized });
    } else if (!editing && !codeExhausted && code.length === 6) {
      void run({ pendingId, code });
    }
  };
  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader className="items-center gap-2 p-6 pb-2 text-center sm:p-8 sm:pb-2">
        <Div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Mail className="h-6 w-6" />
        </Div>
        <CardTitle className="text-2xl tracking-tight">
          {t(
            magicLink
              ? "confirmation.link"
              : bounced
                ? "confirmation.bouncedTitle"
                : isHeld
                  ? "confirmation.heldTitle"
                  : "confirmation.title",
          )}
        </CardTitle>
        {status &&
          (bounced ? (
            <Div role="alert" className="text-sm text-destructive">
              {status.message}
            </Div>
          ) : (
            <CardDescription>{status.message}</CardDescription>
          ))}
      </CardHeader>
      <CardContent className="flex flex-col gap-4 p-6 pt-4 sm:p-8 sm:pt-4">
        {visibleError && (
          <Div className="flex flex-col gap-1.5">
            <Div role="alert" className="text-sm text-destructive">
              {visibleError}
            </Div>
            {editing && (
              <Link
                href={loginHref}
                className="text-sm text-primary underline-offset-4 hover:underline"
              >
                {t("confirmation.login")}
              </Link>
            )}
          </Div>
        )}
        {slowMail && (
          <Div className="rounded-lg border bg-muted/50 p-3 text-sm text-muted-foreground">
            {t("confirmation.microsoftDelay")}
          </Div>
        )}
        {unavailable || invalidLink ? (
          confirmedElsewhere ? (
            <Link href={loginHref}>{t("confirmation.login")}</Link>
          ) : (
            // A fresh page: the form still holds the finished signup, and an
            // in-page navigation would show this step again.
            <Link href={retryHref} onNavigate={() => assignUrl(retryHref)}>
              {t("confirmation.retry")}
            </Link>
          )
        ) : (
          pendingId &&
          !magicLink &&
          !status?.redirectTo && (
            <>
              {held ? (
                <Button
                  type="button"
                  size="lg"
                  disabled={busy || seconds > 0}
                  onClick={() =>
                    void run({ pendingId, resend: true }, false, status)
                  }
                >
                  {t("confirmation.sendCode")}
                </Button>
              ) : (
                <>
                  <Label htmlFor="signup-confirm-input">
                    {t(editing ? "confirmation.email" : "confirmation.code")}
                  </Label>
                  <Form onSubmit={submit} noValidate>
                    <Input
                      key={editing ? "address" : "code"}
                      id="signup-confirm-input"
                      type={editing ? "email" : "text"}
                      autoComplete={editing ? "email" : "one-time-code"}
                      keyboardType={editing ? "email-address" : "numeric"}
                      disabled={!editing && codeExhausted}
                      maxLength={editing ? 254 : undefined}
                      className={
                        editing
                          ? "h-12"
                          : "h-14 text-center font-mono text-2xl tracking-[0.35em]"
                      }
                      value={editing ? address : code}
                      onChangeText={
                        editing
                          ? (value): void => {
                              setAddress(value);
                              if (error) {
                                setError("");
                              }
                            }
                          : (value): void =>
                              setCode(value.replace(/\D/g, "").slice(0, 6))
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          submit();
                        }
                      }}
                    />
                  </Form>
                  {editing && suggestion && (
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => setAddress(suggestion)}
                    >
                      {t("confirmation.suggestion", { email: suggestion })}
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="lg"
                    disabled={
                      busy ||
                      (editing
                        ? !address.trim() ||
                          address.trim().toLowerCase() ===
                            status?.address.toLowerCase()
                        : codeExhausted || code.length !== 6)
                    }
                    onClick={submit}
                  >
                    {t(editing ? "confirmation.save" : "confirmation.confirm")}
                  </Button>
                </>
              )}
              {status && (
                <Div
                  ref={addressActionsRef}
                  className="flex flex-col items-center gap-1 border-t pt-3"
                >
                  <Button
                    type="button"
                    variant={bounced && !editing ? "default" : "link"}
                    disabled={busy}
                    onClick={() => {
                      setEditing(!editing);
                      setAddress(status.address);
                      setError("");
                    }}
                  >
                    {t(
                      editing
                        ? "confirmation.cancel"
                        : bounced
                          ? "confirmation.changeAddress"
                          : "confirmation.change",
                    )}
                  </Button>
                  {!editing && !bounced && !held && (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy || seconds > 0}
                      onClick={() =>
                        void run({ pendingId, resend: true }, false, status)
                      }
                    >
                      {seconds
                        ? t("confirmation.countdown", { seconds })
                        : t("confirmation.resend")}
                    </Button>
                  )}
                </Div>
              )}
            </>
          )
        )}
      </CardContent>
    </Card>
  );
}
