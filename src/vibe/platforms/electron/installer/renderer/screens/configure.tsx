/**
 * Configure: AI connection first (three compact options, only the chosen one
 * expands), then the admin login for this copy. unbottled.ai credentials are
 * verified here, before anything is saved or started.
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Clock } from "next-vibe/ui/components/icons/Clock";
import { Cloud } from "next-vibe/ui/components/icons/Cloud";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { Eye } from "next-vibe/ui/components/icons/Eye";
import { EyeOff } from "next-vibe/ui/components/icons/EyeOff";
import { Key } from "next-vibe/ui/components/icons/Key";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { getElementById } from "next-vibe/ui/lib/dom";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { useState } from "react";

import type { InstallerT } from "../../i18n";
import type { AiMode } from "../../protocol";
import { Notice, ScreenShell } from "../components";
import type { ConfigDraft } from "../store";
import { useInstaller } from "../store";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = Partial<
  Record<"adminEmail" | "adminPassword" | "ai", string>
>;

const AI_OPTIONS: ReadonlyArray<{ mode: AiMode; icon: IconComponent }> = [
  { mode: "unbottled", icon: Cloud },
  { mode: "openrouter", icon: Key },
  { mode: "later", icon: Clock },
];

function Field({
  id,
  label,
  error,
  aside,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  aside?: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </Div>
      {children}
      {error && <Span className="text-xs text-destructive">{error}</Span>}
    </Div>
  );
}

function PasswordInput({
  id,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}): JSX.Element {
  const { t } = useInstaller();
  const [visible, setVisible] = useState(false);
  return (
    <Div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        placeholder={placeholder}
        autoComplete="new-password"
        spellCheck={false}
        className="pr-10"
        onChangeText={onChange}
      />
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-0 top-0 h-full w-10 text-muted-foreground"
        title={visible ? t("configure.admin.hide") : t("configure.admin.show")}
        onClick={() => {
          setVisible(!visible);
        }}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </Button>
    </Div>
  );
}

export function validateConfig(
  config: ConfigDraft,
  t: InstallerT,
): FieldErrors {
  if (config.keep) {
    return {};
  }
  const errors: FieldErrors = {};
  if (!EMAIL_PATTERN.test(config.adminEmail.trim())) {
    errors.adminEmail = t("configure.errors.email");
  }
  if (config.adminPassword.length < 8) {
    errors.adminPassword = t("configure.errors.password");
  }
  if (
    config.aiMode === "unbottled" &&
    (!EMAIL_PATTERN.test(config.unbottledEmail.trim()) ||
      !config.unbottledPassword)
  ) {
    errors.ai = t("configure.errors.unbottled");
  }
  if (config.aiMode === "openrouter" && !config.openRouterKey.trim()) {
    errors.ai = t("configure.errors.openrouter");
  }
  return errors;
}

function SectionHeading({
  icon: Icon,
  title,
  body,
}: {
  icon: IconComponent;
  title: string;
  body?: string;
}): JSX.Element {
  return (
    <Div className="flex items-start gap-3">
      <Div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </Div>
      <Div className="flex flex-col">
        <Span className="text-sm font-semibold">{title}</Span>
        {body && <Span className="text-sm text-muted-foreground">{body}</Span>}
      </Div>
    </Div>
  );
}

export function ConfigureScreen(): JSX.Element {
  const { t, go, bridge, folder, config, setConfig } = useInstaller();
  const [submitted, setSubmitted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [unreachable, setUnreachable] = useState(false);
  const update = (patch: Partial<ConfigDraft>): void => {
    setAccountError("");
    setUnreachable(false);
    setConfig({ ...config, ...patch });
  };
  const errors = submitted ? validateConfig(config, t) : {};
  const canKeep = folder?.kind === "checkout" && folder.configured;

  const submit = async (): Promise<void> => {
    setSubmitted(true);
    const found = validateConfig(config, t);
    if (Object.keys(found).length > 0) {
      // Bring the first problem into view (the admin block can be below the fold).
      const firstId = found.ai
        ? config.aiMode === "openrouter"
          ? "or-key"
          : "ub-email"
        : found.adminEmail
          ? "admin-email"
          : "admin-password";
      const field = getElementById(firstId);
      field?.scrollIntoView({ block: "center", behavior: "smooth" });
      field?.focus();
      return;
    }
    if (config.keep || config.aiMode !== "unbottled" || unreachable) {
      go("launch");
      return;
    }
    setChecking(true);
    const check = await bridge.checkAccount({
      installDir: folder?.path ?? "",
      email: config.unbottledEmail,
      password: config.unbottledPassword,
    });
    setChecking(false);
    if (check.result === "ok") {
      go("launch");
      return;
    }
    if (check.result === "invalid") {
      setAccountError(t("configure.errors.unbottledInvalid"));
      return;
    }
    // Unreachable: say so, a second click continues without the check.
    setUnreachable(true);
  };

  return (
    <ScreenShell
      title={t("configure.title")}
      subtitle={t("configure.subtitle")}
      footer={
        <>
          <Button
            variant="ghost"
            className="gap-1.5"
            disabled={checking}
            onClick={() => {
              go("source");
            }}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("common.back")}
          </Button>
          <Button
            size="lg"
            className="gap-2"
            disabled={checking}
            onClick={() => {
              void submit();
            }}
          >
            {checking && <Loader2 className="h-4 w-4 animate-spin" />}
            {checking ? t("configure.checking") : t("configure.submit")}
            {!checking && <ArrowRight className="h-4 w-4" />}
          </Button>
        </>
      }
    >
      {canKeep && (
        <Div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
          <Div className="flex flex-col gap-0.5">
            <Span className="text-sm font-semibold">
              {t("configure.keep.title")}
            </Span>
            <Span className="text-sm text-muted-foreground">
              {t("configure.keep.body")}
            </Span>
          </Div>
          <Switch
            checked={config.keep}
            onCheckedChange={(keep) => {
              update({ keep });
            }}
          />
        </Div>
      )}
      {!config.keep && (
        <>
          <Div className="flex flex-col gap-3">
            <SectionHeading icon={Sparkles} title={t("configure.ai.title")} />
            <Div className="grid grid-cols-3 gap-2" role="radiogroup">
              {AI_OPTIONS.map(({ mode, icon: Icon }) => {
                const selected = config.aiMode === mode;
                return (
                  <Button
                    key={mode}
                    variant="outline"
                    size="unset"
                    onClick={() => {
                      update({ aiMode: mode });
                    }}
                    className={cn(
                      "relative h-auto flex-col items-start gap-1 whitespace-normal rounded-xl bg-card p-3 text-left font-normal",
                      selected
                        ? "border-primary ring-1 ring-primary hover:bg-card"
                        : "hover:border-primary/40",
                    )}
                  >
                    <Span className="flex w-full items-center gap-2">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          selected ? "text-primary" : "text-muted-foreground",
                        )}
                      />
                      <Span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
                        {t(`configure.ai.${mode}.title`)}
                      </Span>
                    </Span>
                    <Span className="text-xs text-muted-foreground">
                      {t(`configure.ai.${mode}.short`)}
                    </Span>
                    {mode === "unbottled" && (
                      <Span className="mt-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                        {t("common.recommended")}
                      </Span>
                    )}
                  </Button>
                );
              })}
            </Div>

            <Div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
              <Span className="text-sm text-muted-foreground">
                {t(`configure.ai.${config.aiMode}.body`)}
              </Span>
              {config.aiMode === "unbottled" && (
                <>
                  <Div className="grid grid-cols-2 gap-4">
                    <Field
                      id="ub-email"
                      label={t("configure.ai.unbottled.email")}
                    >
                      <Input
                        id="ub-email"
                        type="email"
                        value={config.unbottledEmail}
                        autoComplete="off"
                        onChangeText={(unbottledEmail) => {
                          update({ unbottledEmail });
                        }}
                      />
                    </Field>
                    <Field
                      id="ub-password"
                      label={t("configure.ai.unbottled.password")}
                    >
                      <PasswordInput
                        id="ub-password"
                        value={config.unbottledPassword}
                        onChange={(unbottledPassword) => {
                          update({ unbottledPassword });
                        }}
                      />
                    </Field>
                  </Div>
                  <Button
                    variant="link"
                    size="unset"
                    className="h-auto self-start gap-1.5 p-0 text-sm"
                    onClick={() => {
                      void bridge.openUrl("https://unbottled.ai");
                    }}
                  >
                    {t("configure.ai.unbottled.signup")}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
              {config.aiMode === "openrouter" && (
                <>
                  <Field id="or-key" label={t("configure.ai.openrouter.key")}>
                    <PasswordInput
                      id="or-key"
                      value={config.openRouterKey}
                      placeholder={t("configure.ai.openrouter.keyPlaceholder")}
                      onChange={(openRouterKey) => {
                        update({ openRouterKey });
                      }}
                    />
                  </Field>
                  <Button
                    variant="link"
                    size="unset"
                    className="h-auto self-start gap-1.5 p-0 text-sm"
                    onClick={() => {
                      void bridge.openUrl("https://openrouter.ai/keys");
                    }}
                  >
                    {t("configure.ai.openrouter.getKey")}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
              {errors.ai && (
                <Span className="text-sm text-destructive">{errors.ai}</Span>
              )}
              {accountError && <Notice tone="error">{accountError}</Notice>}
              {unreachable && (
                <Notice tone="info">
                  {t("configure.errors.unbottledUnreachable")}
                </Notice>
              )}
            </Div>
          </Div>

          <Div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
            <SectionHeading
              icon={Shield}
              title={t("configure.admin.title")}
              body={t("configure.admin.body")}
            />
            <Div className="grid grid-cols-2 gap-4">
              <Field
                id="admin-email"
                label={t("configure.admin.email")}
                error={errors.adminEmail}
                aside={
                  config.aiMode === "unbottled" &&
                  EMAIL_PATTERN.test(config.unbottledEmail.trim()) &&
                  config.adminEmail.trim() !== config.unbottledEmail.trim() ? (
                    <Button
                      variant="link"
                      size="unset"
                      className="h-auto p-0 text-xs"
                      onClick={() => {
                        update({ adminEmail: config.unbottledEmail.trim() });
                      }}
                    >
                      {t("configure.admin.useAccountEmail")}
                    </Button>
                  ) : undefined
                }
              >
                <Input
                  id="admin-email"
                  type="email"
                  value={config.adminEmail}
                  placeholder={t("configure.admin.emailPlaceholder")}
                  autoComplete="email"
                  onChangeText={(adminEmail) => {
                    update({ adminEmail });
                  }}
                />
              </Field>
              <Field
                id="admin-password"
                label={t("configure.admin.password")}
                error={errors.adminPassword}
              >
                <PasswordInput
                  id="admin-password"
                  value={config.adminPassword}
                  placeholder={t("configure.admin.passwordPlaceholder")}
                  onChange={(adminPassword) => {
                    update({ adminPassword });
                  }}
                />
              </Field>
            </Div>
          </Div>
        </>
      )}
    </ScreenShell>
  );
}
