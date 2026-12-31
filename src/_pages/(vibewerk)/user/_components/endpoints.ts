import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { TParams } from "next-vibe/core/i18n/core/static-types";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";

import loginEndpoints from "@/user/public/login/definition";
import signupEndpoints from "@/user/public/signup/definition";

import { scopedTranslation } from "../i18n";

type OwnKey = typeof scopedTranslation.ScopedTranslationKey;

interface Scope<TKey extends string> {
  readonly ScopedTranslationKey: TKey;
  readonly scopedT: (locale: CountryLanguage) => {
    t: (key: TKey, params?: TParams) => TranslatedKeyType;
  };
}

/** The shared texts, with those of this site in the places it names. */
function withOwnTexts<TKey extends string>(
  shared: Scope<TKey>,
  own: Readonly<Partial<Record<TKey, OwnKey>>>,
): Scope<TKey> {
  return {
    ...shared,
    scopedT: (locale) => {
      const { t: sharedT } = shared.scopedT(locale);
      const { t: ownT } = scopedTranslation.scopedT(locale);
      return {
        t: (key, params): TranslatedKeyType => {
          const ownKey = own[key];
          return ownKey === undefined
            ? sharedT(key, params)
            : ownT(ownKey, params);
        },
      };
    },
  };
}

const loginTexts = withOwnTexts(loginEndpoints.POST.scopedTranslation, {
  title: "signIn.title",
  description: "signIn.intro",
  "actions.submit": "signIn.title",
  "actions.submitting": "signIn.submitting",
  "fields.email.label": "shared.email",
  "fields.email.description": "signIn.emailHint",
  "fields.email.validation.required": "shared.emailMissing",
  "fields.email.validation.invalid": "shared.emailInvalid",
  "fields.password.label": "signIn.password",
  "fields.password.description": "signIn.passwordHint",
  "fields.password.validation.required": "shared.passwordMissing",
  "fields.rememberMe.label": "signIn.remember",
  "footer.createAccount": "signIn.create",
  "twoFactorStep.helper": "signIn.appCode",
  "twoFactorStep.recoveryHelper": "signIn.recoveryCode",
  "errors.pendingEmail": "signIn.pendingEmail",
  "errors.validation.description": "shared.checkInput",
  "errors.unsaved.description": "shared.unsaved",
  "success.description": "signIn.done",
  "success.message": "signIn.done",
});

const signupTexts = withOwnTexts(signupEndpoints.POST.scopedTranslation, {
  "form.title": "signUp.title",
  "form.description": "signUp.intro",
  "fields.privateName.label": "signUp.name",
  "fields.privateName.description": "signUp.nameHint",
  "fields.privateName.placeholder": "signUp.namePlaceholder",
  "fields.privateName.validation.required": "signUp.nameMissing",
  "fields.privateName.validation.maxLength": "signUp.nameTooLong",
  "fields.email.label": "shared.email",
  "fields.email.description": "signUp.emailHint",
  "fields.email.placeholder": "signUp.emailPlaceholder",
  "fields.email.validation.required": "shared.emailMissing",
  "fields.email.validation.invalid": "shared.emailInvalid",
  "fields.password.description": "signUp.passwordHint",
  "fields.password.placeholder": "signUp.passwordPlaceholder",
  "fields.password.validation.required": "shared.passwordMissing",
  "fields.confirmPassword.validation.required": "signUp.repeatMissing",
  "fields.acceptTerms.descriptionPrefix": "signUp.readPrefix",
  "fields.acceptTerms.validation.required": "signUp.termsMissing",
  "confirmation.title": "confirm.title",
  "confirmation.description": "confirm.description",
  "confirmation.suggestion": "confirm.suggestion",
  "confirmation.invalid": "confirm.invalid",
  "confirmation.expired": "confirm.expired",
  "confirmation.microsoftDelay": "confirm.slowMail",
  "errors.validation.description": "shared.checkInput",
  "errors.unsaved.description": "shared.unsaved",
});

const SignUpForm = lazyWidget(() =>
  import("./sign-up-form").then((m) => ({ default: m.SignUpForm })),
);

/** The shared sign-in and sign-up, as this site shows them. */
export const accountEndpoints = {
  login: {
    POST: { ...loginEndpoints.POST, scopedTranslation: loginTexts },
  },
  signup: {
    POST: {
      ...signupEndpoints.POST,
      scopedTranslation: signupTexts,
      fields: { ...signupEndpoints.POST.fields, render: SignUpForm },
    },
    PATCH: { ...signupEndpoints.PATCH, scopedTranslation: signupTexts },
  },
};
