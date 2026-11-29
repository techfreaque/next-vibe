/**
 * Secret input with a show/hide toggle (admin password, account password,
 * provider API keys).
 */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Eye } from "next-vibe/ui/components/icons/Eye";
import { EyeOff } from "next-vibe/ui/components/icons/EyeOff";
import { Input } from "next-vibe/ui/components/input";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useState } from "react";

import { useInstaller } from "./store";

export function PasswordInput({
  id,
  value,
  placeholder,
  onChange,
  onBlur,
  mono = false,
}: {
  id: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Monospace text (API keys). */
  mono?: boolean;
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
        className={cn("pr-10", mono && "font-mono")}
        onChangeText={onChange}
        onBlur={onBlur}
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
