import { File as LocalFile } from "expo-file-system";
import type { JSX } from "react";
import * as React from "react";
import type { TextInputInstance } from "react-native";
import { TextInput } from "react-native";

import { cn } from "../../../unified-ui/_shared/cn";
import type {
  InferValueType,
  InputChangeEvent,
  InputEventTarget,
  InputFocusEvent,
  InputGenericTarget,
  InputProps as InputBaseProps,
  InputRefObject,
} from "../../web/components/input";
import type { StyleType } from "../../web/utils/style-type";
import { applyStyleType } from "../../web/utils/style-type";
import { convertCSSToTextStyle, styledNative } from "../utils/style-converter";

const StyledTextInput = styledNative(TextInput);

type NativeInputType =
  | "text"
  | "email"
  | "tel"
  | "url"
  | "password"
  | "number"
  | "date"
  | "datetime-local"
  | "color"
  | "time"
  | "file"
  | "hidden"
  | undefined;

export type InputProps<T extends NativeInputType = undefined> =
  InputBaseProps<T> & StyleType;

function parseNativeInputValue<T extends NativeInputType>(
  type: T | undefined,
  text: string,
): InferValueType<T>;
function parseNativeInputValue(
  type: NativeInputType,
  text: string,
): number | string {
  return type === "number" && text !== "" ? Number(text) : text;
}

// Create compatibility layer functions
function createInputRefObject(
  input: TextInputInstance | null,
  value: string | undefined,
): InputRefObject {
  return {
    focus: (): void => {
      if (input) {
        input.focus();
      }
    },
    blur: (): void => {
      if (input) {
        input.blur();
      }
    },
    select: (): void => {
      // React Native TextInput doesn't support select()
    },
    value: value,
  };
}

function createInputGenericTarget<T = undefined>(
  value?: InferValueType<T>,
): InputGenericTarget<T> {
  return {
    addEventListener: (): void => {
      // No-op for React Native
    },
    removeEventListener: (): void => {
      // No-op for React Native
    },
    dispatchEvent: (): boolean => false,
    getBoundingClientRect: (): {
      left: number;
      top: number;
      right: number;
      bottom: number;
      width: number;
      height: number;
      x: number;
      y: number;
    } => ({
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
    }),
    value: value,
  };
}

function readPickedFile(file: LocalFile): Promise<File> {
  return new Promise((resolve, reject) => {
    // React Native uses a native Blob for FileReader and a local URI for
    // multipart uploads. The system picker supplies the URI for both.
    const request = new XMLHttpRequest();
    request.open("GET", file.uri);
    request.responseType = "blob";
    request.addEventListener("load", (): void => {
      if (!(request.response instanceof Blob)) {
        reject(new Error("Could not read the selected file"));
        return;
      }
      const picked = new File([request.response], file.name, {
        type: file.type,
      });
      resolve(Object.assign(picked, { uri: file.uri }));
    });
    request.addEventListener("error", (): void =>
      reject(new Error("Could not read the selected file")),
    );
    request.send();
  });
}

export function Input<T extends NativeInputType = undefined>({
  className,
  style,
  type,
  accept,
  multiple,
  onFileReadError,
  onChange,
  onChangeText,
  onBlur,
  onFocus,
  disabled,
  editable,
  value,
  defaultValue,
  placeholder,
  readOnly,
  autoCorrect,
  autoCapitalize,
  secureTextEntry,
  keyboardType,
  name,
  id,
  "aria-label": ariaLabel,
  maxLength,
  ref,
}: InputProps<T> & { ref?: React.ForwardedRef<InputRefObject> }): JSX.Element {
  const stringValue: string | undefined =
    value !== undefined ? String(value) : undefined;
  const stringDefaultValue: string | undefined =
    defaultValue !== undefined ? String(defaultValue) : undefined;

  const nativeRef = React.useRef<TextInputInstance>(null);

  const pickFiles = async (): Promise<void> => {
    if (disabled || readOnly || !onChange) {
      return;
    }
    try {
      // The OS chooser filters on MIME types. Extensions are checked by the
      // caller against the picked files as on web.
      const mimeTypes = accept
        ?.split(",")
        .filter((entry) => entry.includes("/"));
      const options = { mimeTypes: mimeTypes?.length ? mimeTypes : undefined };
      const selection = multiple
        ? await LocalFile.pickFileAsync({ ...options, multipleFiles: true })
        : await LocalFile.pickFileAsync(options);
      if (selection.canceled) {
        return;
      }
      const picked = await Promise.all(
        (Array.isArray(selection.result)
          ? selection.result
          : [selection.result]
        ).map(readPickedFile),
      );
      const files: FileList = Object.assign(picked, {
        item: (index: number) => picked[index] ?? null,
      });
      const typedValue = parseNativeInputValue<T>(type, picked[0]?.name ?? "");
      const target: InputEventTarget<T> = { value: typedValue, name, files };
      onChange({
        target,
        currentTarget: createInputGenericTarget(typedValue),
        preventDefault: (): void => undefined,
        stopPropagation: (): void => undefined,
        bubbles: true,
        cancelable: true,
        defaultPrevented: false,
        eventPhase: 0,
        isTrusted: true,
        timeStamp: Date.now(),
        type: "change",
      });
    } catch (error) {
      onFileReadError?.(
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  };

  React.useImperativeHandle(ref, (): InputRefObject => {
    const input = createInputRefObject(nativeRef.current, stringValue);
    return type === "file"
      ? { ...input, click: () => void pickFiles() }
      : input;
  });

  // Map web input type to React Native keyboard type
  const resolvedKeyboardType =
    React.useMemo((): InputProps<T>["keyboardType"] => {
      if (keyboardType) {
        return keyboardType;
      }
      switch (type) {
        case "email":
          return "email-address";
        case "tel":
          return "phone-pad";
        case "number":
          return "numeric";
        default:
          return "default";
      }
    }, [type, keyboardType]);

  // Map web input type to React Native secure text entry
  const resolvedSecureTextEntry = React.useMemo((): boolean => {
    if (secureTextEntry !== undefined) {
      return secureTextEntry;
    }
    return type === "password";
  }, [type, secureTextEntry]);

  const handleChangeText = React.useCallback(
    (text: string) => {
      onChangeText?.(text);

      if (onChange) {
        const typedValue = parseNativeInputValue<T>(type, text);

        const changeEvent: InputChangeEvent<T> = {
          target: {
            value: typedValue,
            name,
            files: null,
          },
          currentTarget: createInputGenericTarget<T>(typedValue),
          preventDefault: (): void => {
            // No-op for React Native
          },
          stopPropagation: (): void => {
            // No-op for React Native
          },
          bubbles: true,
          cancelable: true,
          defaultPrevented: false,
          eventPhase: 0,
          isTrusted: true,
          timeStamp: Date.now(),
          type: "change",
        };
        onChange(changeEvent);
      }
    },
    [onChange, onChangeText, name, type],
  );

  const handleBlur = React.useCallback((): void => {
    if (!onBlur) {
      return;
    }

    const focusEvent: InputFocusEvent<T> = {
      target: createInputGenericTarget<T>(value),
      currentTarget: createInputGenericTarget<T>(value),
      preventDefault: (): void => {
        // No-op for React Native
      },
      stopPropagation: (): void => {
        // No-op for React Native
      },
      bubbles: true,
      cancelable: true,
      defaultPrevented: false,
      eventPhase: 0,
      isTrusted: true,
      timeStamp: Date.now(),
      type: "blur",
    };
    onBlur(focusEvent);
  }, [onBlur, value]);

  const handleFocus = React.useCallback((): void => {
    if (!onFocus) {
      return;
    }

    const focusEvent: InputFocusEvent<T> = {
      target: createInputGenericTarget<T>(value),
      currentTarget: createInputGenericTarget<T>(value),
      preventDefault: (): void => {
        // No-op for React Native
      },
      stopPropagation: (): void => {
        // No-op for React Native
      },
      bubbles: true,
      cancelable: true,
      defaultPrevented: false,
      eventPhase: 0,
      isTrusted: true,
      timeStamp: Date.now(),
      type: "focus",
    };
    onFocus(focusEvent);
  }, [onFocus, value]);

  if (type === "file") {
    return <></>;
  }

  const nativeStyle = style ? convertCSSToTextStyle(style) : undefined;
  const disabledStyle = disabled ? { opacity: 0.5 } : undefined;

  return (
    <StyledTextInput
      ref={nativeRef}
      placeholderTextColor="hsl(var(--muted-foreground))"
      value={stringValue}
      defaultValue={stringDefaultValue}
      placeholder={placeholder}
      onChangeText={handleChangeText}
      onBlur={handleBlur}
      onFocus={handleFocus}
      editable={editable ?? (!disabled && !readOnly)}
      secureTextEntry={resolvedSecureTextEntry}
      keyboardType={resolvedKeyboardType}
      autoCapitalize={autoCapitalize}
      autoCorrect={autoCorrect === "on"}
      maxLength={maxLength}
      scrollEnabled={false}
      nativeID={id}
      accessibilityLabel={ariaLabel}
      {...applyStyleType({
        nativeStyle: disabledStyle
          ? { ...nativeStyle, ...disabledStyle }
          : nativeStyle,
        className: cn(
          "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm",
          className,
        ),
      })}
    />
  );
}

Input.displayName = "Input";
