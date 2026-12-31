import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { htmlLang } from "next-vibe/core/i18n/core/language-utils";

import { setInterimSpeech } from "./captions";

/** Only the on-device subset of Web Speech. Older implementations with
 * remote-only recognition must fall through to the call's normal STT. */
interface LocalRecognition {
  lang: string;
  processLocally: boolean;
  interimResults: boolean;
  continuous: boolean;
  onresult:
    | ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void)
    | null;
  start: (track: MediaStreamTrack) => void;
  abort: () => void;
}
interface LocalConstructor {
  new (): LocalRecognition;
  available?: (options: {
    langs: string[];
    processLocally: true;
  }) => Promise<string>;
}

interface BrowserPolicy {
  allowsFeature: (feature: string) => boolean;
}

/** Headless Shell exposes the complete Web Speech interface and permits it
 * in featurePolicy, but probing its missing speech service kills the tab.
 * Full headless Chromium includes the browser service and its Chrome runtime. */
function allowsLocalSpeech(): boolean {
  const nav: Navigator & {
    userAgentData?: { brands: ReadonlyArray<{ brand: string }> };
  } = globalThis.navigator;
  const doc: Document & {
    permissionsPolicy?: BrowserPolicy;
    featurePolicy?: BrowserPolicy;
  } = globalThis.document;
  if (
    !globalThis.isSecureContext ||
    nav.userAgentData?.brands.some(({ brand }) => brand === "HeadlessChrome") ||
    (!("chrome" in globalThis) && nav.userAgent.includes("HeadlessChrome/"))
  ) {
    return false;
  }
  return (
    (doc.permissionsPolicy ?? doc.featurePolicy)?.allowsFeature(
      "on-device-speech-recognition",
    ) ?? true
  );
}

/** Never downloads a pack or requests a second microphone. Audio for the
 * final transcript continues through the configured server speech provider. */
export function startLocalTranscript(
  track: MediaStreamTrack,
  locale: CountryLanguage,
): () => void {
  const browser: typeof globalThis & {
    SpeechRecognition?: LocalConstructor;
    webkitSpeechRecognition?: LocalConstructor;
  } = globalThis;
  const Recognition =
    browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  let stopped = false;
  let recognition: LocalRecognition | null = null;
  if (Recognition?.available && allowsLocalSpeech()) {
    const start = async (): Promise<void> => {
      const local = new Recognition();
      if (!("processLocally" in local)) {
        return;
      }
      const lang = htmlLang(locale);
      const status = await Recognition.available?.({
        langs: [lang],
        processLocally: true,
      });
      if (
        stopped ||
        status !== "available" ||
        track.readyState !== "live" ||
        !track.enabled
      ) {
        return;
      }
      recognition = local;
      local.processLocally = true;
      local.lang = lang;
      local.interimResults = true;
      local.continuous = true;
      local.onresult = (event): void => {
        if (!stopped) {
          setInterimSpeech(
            Array.from(
              event.results,
              (result) => result[0]?.transcript.trim() ?? "",
            )
              .filter(Boolean)
              .join(" "),
          );
        }
      };
      local.start(track);
    };
    // Permission policy, unavailable pack, or unsupported audio-track input.
    void start().catch(() => undefined);
  }
  return (): void => {
    stopped = true;
    if (recognition) {
      recognition.onresult = null;
      try {
        recognition.abort();
      } catch {
        // The browser may already have released recognition with the mic track.
      }
    }
  };
}
