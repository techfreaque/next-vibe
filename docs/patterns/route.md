# Route Handler Patterns

Route handlers (`route.ts`) are thin wrappers that connect HTTP endpoints to repository methods. They should contain **no business logic** and **no type definitions**.

## Core Principles

### 1. Routes Are Pass-Through Only

Routes should **only** call repository methods and return their results. No logic, no transformations, no type handling.

```typescript
// ✅ CORRECT - Non-async: Direct pass-through (no async/await)
export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ user, logger }) =>
      ChatFavoritesRepository.getFavorites(user, logger),
  },
});
```

```typescript
// ✅ CORRECT - Async: Use async handler with await
export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, logger }) =>
      await browserRepository.executeTool(data, logger),
  },
});
```

**Rule: Non-async repository methods use direct arrow functions without async/await. Async repository methods use async handlers with await.**

```typescript
// ❌ WRONG - Logic in route handler
export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ user }) => {
      const userId = user.id;

      // ❌ Business logic doesn't belong here
      if (userId) {
        const skills = await repository.getAllSkills(userId);
        return success({ skills });
      }

      const defaultSkills = repository.getDefaultSkills();
      return success({ skills: defaultSkills });
    },
  },
});
```

### 2. No Type Imports

Routes should not import types from definition files. Types are handled by the repository.

```typescript
// ❌ WRONG - Importing types in route
import type { MyRequestOutput, MyResponseOutput } from "./definition";
```

```typescript
// ✅ CORRECT - No type imports, just pass data through
import definitions from "./definition";
import { MyRepository } from "./repository";

// ✅ CORRECT - For repository folder structure
import { MyRepository } from "./repository/index";
// or simply (index is resolved automatically)
import { MyRepository } from "./repository";
```

### 3. Pass Only What Repository Needs

Don't destructure and rebuild objects. Pass handler parameters directly.

```typescript
// ✅ CORRECT - Pass parameters directly
handler: ({ data, user, logger, urlPathParams }) =>
  MyRepository.update(data, urlPathParams, user, logger),

// ❌ WRONG - Unnecessary destructuring and rebuilding
handler: async ({ data, user, logger, urlPathParams }) => {
  const { id } = urlPathParams;
  const { name, email } = data;
  return MyRepository.update({ name, email }, id, user, logger);
},
```

### 4. No Response Building

Repositories return `ResponseType<T>`. Routes just pass it through.

```typescript
// ❌ WRONG - Building response in route
handler: async ({ data, user }) => {
  const result = await repository.create(data);
  return success({ id: result.id, message: "Created" });
},

// ✅ CORRECT - Repository handles response
handler: ({ data, user, logger }) =>
  MyRepository.create(data, user, logger),
```

## File Structure

```typescript
/**
 * [Feature Name] API Route Handler
 * Handles [HTTP methods] requests for [feature]
 */

import { endpointsHandler } from "next-vibe/core/route/multi";
import { Methods } from "next-vibe/core/definition/enums";

import definitions from "./definition";
import { MyRepository } from "./repository";

export const { GET, POST, PATCH, DELETE, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ user, logger }) => MyRepository.list(user, logger),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger }) =>
      MyRepository.create(data, user, logger),
  },
});
```

## Email Integration

Email rendering is configured in the route, but the repository handles the data flow.

```typescript
export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: [
      {
        render: renderWelcomeMail,
        ignoreErrors: false,
      },
      {
        render: renderAdminNotificationMail,
        ignoreErrors: false,
      },
    ],
    handler: ({ data, user, logger }) =>
      MyRepository.submit(data, user, logger),
  },
});
```

## URL Path Parameters

Pass `urlPathParams` to repository when the endpoint has dynamic segments.

```typescript
// Path: /api/[locale]/items/[id]/route.ts
export const { GET, PATCH, DELETE, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ user, logger, urlPathParams }) =>
      ItemRepository.getById(urlPathParams, user, logger),
  },
  [Methods.PATCH]: {
    email: undefined,
    handler: ({ data, user, logger, urlPathParams }) =>
      ItemRepository.update(data, urlPathParams, user, logger),
  },
  [Methods.DELETE]: {
    email: undefined,
    handler: ({ user, logger, urlPathParams }) =>
      ItemRepository.delete(urlPathParams, user, logger),
  },
});
```

## Handler Parameters

Available parameters from the endpoint handler:

| Parameter       | Description                                         |
| --------------- | --------------------------------------------------- |
| `data`          | Request body (POST/PUT/PATCH) or query params (GET) |
| `user`          | JWT payload (`JwtPayloadType`)                      |
| `logger`        | `EndpointLogger` instance                           |
| `urlPathParams` | URL path parameters (e.g., `{ id: "..." }`)         |
| `locale`        | User's locale (`CountryLanguage`)                   |
| `request`       | Next.js `NextRequest` object                        |
| `platform`      | Platform detection (`Platform`)                     |

## Common Violations

### Importing i18n / Scoped Translations in Routes

Routes must **never** import scoped translations. The handler already provides `t` automatically - it is scoped to the endpoint's own `scopedTranslation`. Just destructure `t` from the handler params and pass it to the repository.

```typescript
// ❌ WRONG - Route importing its own i18n just to get t
import { scopedTranslation as importScopedTranslation } from "@/leads/import/i18n";

handler: async ({ user, urlPathParams, logger, locale }) => {
  const { t } = importScopedTranslation.scopedT(locale);
  return await ImportRepository.stopJob(user.id, urlPathParams.jobId, logger, t);
},

// ✅ CORRECT - t is already provided by the handler, no import needed
handler: ({ user, urlPathParams, logger, t }) =>
  ImportRepository.stopJob(user.id, urlPathParams.jobId, logger, t),
```

The `t` in handler params is already scoped to the endpoint's `scopedTranslation`. No import needed.

### Business Logic in Routes

```typescript
// ❌ WRONG
handler: async ({ user, data }) => {
  if (!user.id) {
    return fail({ message: "Unauthorized", errorType: ErrorResponseTypes.UNAUTHORIZED });
  }
  const task = categoryToTask(data.category);
  const result = await repository.create({ ...data, task });
  return success({ id: result.id });
},

// ✅ CORRECT - Move all logic to repository
handler: ({ data, user, logger }) =>
  MyRepository.create(data, user, logger),
```

### Conditional Repository Calls

```typescript
// ❌ WRONG
handler: async ({ user }) => {
  if (user.id) {
    return await repository.getForUser(user.id);
  }
  return await repository.getPublic();
},

// ✅ CORRECT - Single repository method handles the logic
handler: ({ user, logger }) =>
  MyRepository.get(user, logger),
```

### Importing Response Helpers

```typescript
// ❌ WRONG - Route shouldn't import response helpers
import { success, fail } from "next-vibe/shared/types/response.schema";

// ✅ CORRECT - Only import what's needed for routing
import { endpointsHandler } from "next-vibe/core/route/multi";
import { Methods } from "next-vibe/core/definition/enums";
```

## Known Exceptions to `endpointsHandler()`

Three routes legitimately bypass `endpointsHandler()` and export raw Next.js handler functions. Do not "fix" these:

| File                                             | Reason                                                                                        |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `payment/providers/stripe/webhook/route.ts`      | Stripe requires raw body + `headers()` for signature verification - cannot use parsed request |
| `payment/providers/nowpayments/webhook/route.ts` | Same as Stripe - raw webhook with signature verification                                      |
| `tracking/pixel/route.ts`                        | Returns 1×1 GIF binary - not a JSON endpoint                                                  |
| `manifest/route.ts`                              | Returns web app manifest JSON with custom Content-Type headers                                |

All other `route.ts` files MUST use `endpointsHandler()`.

## Reference Examples

**Clean route files:**

- `next-vibe/agent/chat/favorites/route.ts` - GET and POST
- `next-vibe/agent/chat/favorites/[id]/route.ts` - GET, PATCH, DELETE with urlPathParams
- `src/user/public/login/route.ts` - POST with multiple parameters

---

## See Also

- [Repository Patterns](repository.md) - Business logic implementation
- [Definition Patterns](definition.md) - Endpoint schema definitions
- [Email Patterns](email.md) - Email integration

## Returning a text document

Register the route with `endpointsHandler` as usual. If the definition
declares `http.text`, return `success({ body })` with the document as a string.
The shared HTTP handler writes the string and the declared headers.
Document-not-found responses use the translated message as the plain-text
404 body. Other errors use the framework's normal error response.

The structured success value remains available to tool callers. Use the
existing file and streaming response types for downloads or live streams.
