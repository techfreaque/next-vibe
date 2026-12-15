/**
 * Role → JWT payload inference.
 *
 * A leaf module by necessity, not just tidiness. This type is consumed by the
 * messaging providers (`@/messenger/**`, `@/sms/**`), which `handler.ts` in turn
 * reaches through `handler-messaging.ts`. Leaving it in `handler.ts` closes that
 * loop — handler → messaging → messenger → handler — and TypeScript resolves the
 * cycle by giving up on `MethodHandlerConfig`, which silently degrades every
 * route's `handler` parameters to implicit `any`. Keeping it here means the
 * providers depend on the role vocabulary alone and never on the handler.
 *
 * Types only; nothing here exists at runtime.
 */

import type { InferUserType } from "../../identity/auth/types";
import type { UserRoleValue } from "../../identity/roles/enum";

export type InferJwtPayloadTypeFromRoles<
  TRoles extends readonly UserRoleValue[],
> = InferUserType<TRoles>;
