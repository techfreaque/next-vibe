"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { silentReplaceState } from "next-vibe/ui/lib/location";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";

import { CALLBACK_URL_PARAM } from "@/user/public/login/callback-url";
import { useLoginPresentation } from "@/user/public/login/presentation-context";
import sharedSignupEndpoints from "@/user/public/signup/definition";

interface SignUpFormProps {
  locale: CountryLanguage;
  initialReferralCode: string | null;
  /** Same-site path validated by the page loader. */
  callbackUrl: string | null;
  user: JwtPayloadType;
  platform: Platform;
}

export default function SignUpForm({
  locale,
  initialReferralCode,
  callbackUrl,
  user,
  platform,
}: SignUpFormProps): React.JSX.Element {
  const logger = useLogger();
  const signupEndpoints =
    useLoginPresentation().endpoints?.signup ?? sharedSignupEndpoints;

  return (
    <EndpointsPage
      logger={logger}
      endpoint={{ POST: signupEndpoints.POST }}
      locale={locale}
      user={user}
      platform={platform}
      endpointOptions={{
        create: {
          initialState: {
            ...(callbackUrl ? { callbackUrl } : {}),
            ...(initialReferralCode
              ? { referralCode: initialReferralCode }
              : {}),
          },
          mutationOptions: {
            onSuccess: ({ responseData }) => {
              if (responseData.redirectTo) {
                return;
              }
              const search = new URLSearchParams({
                pending: responseData.pendingId,
              });
              if (callbackUrl) {
                search.set(CALLBACK_URL_PARAM, callbackUrl);
              }
              // The confirmation step is already on screen. Only the address
              // changes, so a reload finds it again: loading the page a second
              // time made iPhones cancel the step's first status check.
              silentReplaceState(`/${locale}/user/signup?${search.toString()}`);
            },
          },
        },
      }}
    />
  );
}
