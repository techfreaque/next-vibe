"use client";

import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import type { ComponentProps, JSX } from "react";

import signupEndpoints from "@/user/public/signup/definition";
import SharedSignUp from "@/user/public/signup/page-form";

const SignUpForm = lazyWidget(() =>
  import("./sign-up-form").then((m) => ({ default: m.SignUpForm })),
);

/** The shared sign-up with the short form of this site. */
const endpoint = {
  ...signupEndpoints.POST,
  fields: { ...signupEndpoints.POST.fields, render: SignUpForm },
};

/** An endpoint holds functions, so only a client component can hand it on. */
export function SignUp(
  props: Omit<ComponentProps<typeof SharedSignUp>, "endpoint">,
): JSX.Element {
  return <SharedSignUp {...props} endpoint={endpoint} />;
}
