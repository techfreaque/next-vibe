# Database Patterns

> **NextVibe Framework** ([GPL-3.0-only for the core under `src/vibe/`](../../LICENSING.md)) - Drizzle ORM patterns and database architecture
>
> **For Developers & AI:** Opinionated patterns for database schemas, enums, and migrations

**Golden Rule: Use `db.ts` for database schemas.**

---

## Table of Contents

1. [File Organization](#file-organization)
2. [Database Schema Structure](#database-schema-structure)
3. [Enum Integration](#enum-integration)
4. [Relations](#relations)
5. [Querying Data](#querying-data)
6. [Migration Patterns](#migration-patterns)
7. [Common Patterns](#common-patterns)
8. [Anti-Patterns](#anti-patterns)
9. [Validation Workflow](#validation-workflow)

---

## File Organization

### The Recursive Pattern

**Key Principle:** `db.ts` and `enum.ts` files live **at the level where they're needed**, not necessarily at every folder level.

### Pattern 1: Flat Structure

For simple endpoints without sub-resources:

```
contact/
├── db.ts              # Database tables
├── enum.ts            # Enums
├── definition.ts      # API validation
├── repository.ts      # Database operations
├── route.ts           # Route handler
├── email.tsx          # Email template (if needed)
├── hooks.ts           # Client hooks (if needed)
├── seeds.ts           # Seed data (if needed)
└── i18n/              # Translations
```

**Real Example:** `src/contact/`

### Pattern 2: Hierarchical Structure

For complex domains with sub-resources:

```
leads/
├── db.ts              # Main tables (leads, emailCampaigns, etc.)
├── enum.ts            # Domain-wide enums
├── repository.ts      # Core domain operations
├── seeds.ts
├── list/
│   ├── definition.ts  # List endpoint validation
│   ├── repository.ts  # List-specific queries
│   ├── route.ts
│   └── hooks.ts
├── import/
│   ├── db.ts          # Import-specific tables (if needed)
│   ├── definition.ts
│   ├── repository.ts
│   └── route.ts
└── campaigns/
    └── campaign-starter/
        └── campaign-starter-config/
            ├── db.ts   # Campaign config tables
            └── ...
```

**Real Example:** `src/leads/`

### Pattern 3: Nested Schemas

For sub-resources with their own database concerns:

```
chat/
├── db.ts              # Chat tables (folders, threads, messages)
├── enum.ts            # Chat enums
├── repository.ts
├── skills/
│   ├── db.ts          # Custom skills table (separate concern)
│   ├── definition.ts
│   ├── repository.ts
│   └── route.ts
├── threads/
│   ├── definition.ts  # No db.ts - uses parent chat/db.ts
│   ├── repository.ts
│   └── [threadId]/
│       └── permissions/
│           ├── definition.ts
│           ├── repository.ts
│           └── route.ts
└── folders/
    └── [id]/
        └── permissions/
            └── ...
```

**Real Example:** `next-vibe/agent/chat/`

**Decision Guide:**

- Need new database tables? → Create `db.ts` at that level
- Reusing parent tables? → No `db.ts` needed, import from parent
- Need domain-specific enums? → Create `enum.ts` at that level
- Reusing parent enums? → Import from parent `enum.ts`

### File Responsibilities

**db.ts (Database Layer):**

- Drizzle table definitions (`pgTable`)
- Text columns with enum constraints (NOT `pgEnum`)
- Zod insert/select schemas (`createInsertSchema`, `createSelectSchema`)
- Table relations (`relations`)
- Database-specific types and exports
- Type interfaces for JSONB columns

**enum.ts (Enum Definitions):**

- Application enums using `createEnumOptions`
- Database enum arrays (`EnumNameDB` as const arrays)
- Export enum objects, options, values, and DB arrays

**definition.ts (API Validation):**

- Request/response schemas using field functions
- API-level validation logic
- NO database schemas

**repository.ts (Data Access):**

- Database operations (queries, mutations)
- Business logic
- Imports tables from `db.ts`

---

## Database Schema Structure

### Basic Table Definition

```typescript
/**
 * Leads Database Schema
 * Drizzle ORM schema definitions for lead management
 */

import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

// Import types and enums
import { users } from "../user/db";
import { LeadStatus, LeadStatusDB, LeadSourceDB } from "./enum";

/**
 * NOTE: Using text() with enum constraint instead of pgEnum() because translation keys
 * exceed PostgreSQL's 63-byte enum label limit. Type safety is maintained through
 * Drizzle's enum constraint and Zod validation.
 */

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").unique(),
  businessName: text("business_name").notNull(),
  contactName: text("contact_name"),

  // Enum fields - use text() with enum constraint
  status: text("status", { enum: LeadStatusDB })
    .notNull()
    .default(LeadStatus.NEW),
  source: text("source", { enum: LeadSourceDB }),

  // Foreign key
  convertedUserId: uuid("converted_user_id").references(() => users.id),

  // Metadata
  metadata: jsonb("metadata")
    .$type<Record<string, string | number | boolean | null>>()
    .notNull()
    .default({}),

  // Timestamps (always include these)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Zod schemas for validation
export const selectLeadSchema = createSelectSchema(leads);
export const insertLeadSchema = createInsertSchema(leads);

// Types
export type Lead = z.infer<typeof selectLeadSchema>;
export type NewLead = z.infer<typeof insertLeadSchema>;
```

**Key Points:**

- Always use `text("field", { enum: EnumDB })` for enum fields
- Never use `pgEnum()` - translation keys exceed PostgreSQL's 63-byte limit
- Always include `createdAt` and `updatedAt` timestamps
- Use `createInsertSchema` and `createSelectSchema` for Zod schemas
- Export both schema types (`Select*` and `Insert*`)

### Column Types Reference

```typescript
// Common imports
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// UUID primary key (standard pattern)
id: uuid("id").primaryKey().defaultRandom();

// Text columns
name: text("name").notNull();
description: text("description"); // nullable

// Varchar with length
email: varchar("email", { length: 255 }).notNull().unique();

// Integer
count: integer("count").default(0);
emailsSent: integer("emails_sent").notNull().default(0);

// Boolean
isActive: boolean("is_active").default(true);
published: boolean("published").default(false).notNull();

// JSONB (typed)
metadata: jsonb("metadata").$type<Record<string, unknown>>().default({});

// Timestamps
createdAt: timestamp("created_at").defaultNow().notNull();
updatedAt: timestamp("updated_at").defaultNow().notNull();
deletedAt: timestamp("deleted_at"); // soft delete

// Enum (text with constraint)
status: text("status", { enum: StatusDB }).notNull().default(Status.ACTIVE);

// Foreign key
userId: uuid("user_id")
  .notNull()
  .references(() => users.id, { onDelete: "cascade" });

// Self-referencing foreign key (requires AnyPgColumn)
parentId: uuid("parent_id").references((): AnyPgColumn => chatFolders.id, {
  onDelete: "cascade",
});
```

### JSONB Type Safety

```typescript
// Define interface for JSONB structure
interface ThreadMetadata {
  temperature?: number;
  maxTokens?: number;
  customSettings?: {
    key: string;
    value: string | number | boolean;
  }[];
}

// Use in table definition
metadata: jsonb("metadata").$type<ThreadMetadata>().default({});
```

---

## Enum Integration

### Step 1: Define Enum in enum.ts

```typescript
// enum.ts
import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { scopedTranslation } from "./i18n";

/**
 * Lead Status Enum
 * Defines the possible states of a lead
 */
export const {
  enum: LeadStatus,
  options: LeadStatusOptions,
  Value: LeadStatusValue,
} = createEnumOptions(scopedTranslation, {
  // ← pass scopedTranslation, use short scoped keys
  NEW: "enums.leadStatus.new",
  PENDING: "enums.leadStatus.pending",
  CAMPAIGN_RUNNING: "enums.leadStatus.campaignRunning",
  SIGNED_UP: "enums.leadStatus.signedUp",
  BOUNCED: "enums.leadStatus.bounced",
  INVALID: "enums.leadStatus.invalid",
});

/**
 * Database enum array for Drizzle - explicit, as const
 */
export const LeadStatusDB = [
  LeadStatus.NEW,
  LeadStatus.PENDING,
  LeadStatus.CAMPAIGN_RUNNING,
  LeadStatus.SIGNED_UP,
  LeadStatus.BOUNCED,
  LeadStatus.INVALID,
] as const;
```

### Step 2: Use in db.ts

```typescript
// db.ts
import { LeadStatus, LeadStatusDB } from "./enum";

// Use text() with enum constraint - NOT pgEnum()
export const leads = pgTable("leads", {
  status: text("status", { enum: LeadStatusDB })
    .notNull()
    .default(LeadStatus.NEW),
});
```

**Why text() instead of pgEnum()?**

PostgreSQL enum labels have a 63-byte limit. Our enum values are the scoped translation keys (e.g. `"enums.leadStatus.campaignRunning"`) which can exceed this limit. Using `text()` with `{ enum: EnumDB }` provides the same type safety through Drizzle's validation while avoiding the database limitation.

---

## Relations

### One-to-Many Relations

```typescript
import { relations } from "drizzle-orm";

export const leadsRelations = relations(leads, ({ one, many }) => ({
  convertedUser: one(users, {
    fields: [leads.convertedUserId],
    references: [users.id],
  }),
  emailCampaigns: many(emailCampaigns),
  engagements: many(leadEngagements),
}));

export const emailCampaignsRelations = relations(emailCampaigns, ({ one }) => ({
  lead: one(leads, {
    fields: [emailCampaigns.leadId],
    references: [leads.id],
  }),
}));
```

### Self-Referencing Relations

```typescript
export const chatFoldersRelations = relations(chatFolders, ({ one, many }) => ({
  parent: one(chatFolders, {
    fields: [chatFolders.parentId],
    references: [chatFolders.id],
    relationName: "folderHierarchy", // Required for self-reference
  }),
  children: many(chatFolders, {
    relationName: "folderHierarchy", // Must match
  }),
}));
```

### Many-to-Many Relations

```typescript
// Junction table
export const usersToGroups = pgTable("users_to_groups", {
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  groupId: uuid("group_id")
    .notNull()
    .references(() => groups.id, { onDelete: "cascade" }),
});

// Relations
export const usersToGroupsRelations = relations(usersToGroups, ({ one }) => ({
  user: one(users, {
    fields: [usersToGroups.userId],
    references: [users.id],
  }),
  group: one(groups, {
    fields: [usersToGroups.groupId],
    references: [groups.id],
  }),
}));
```

---

## Querying Data

### Standard Query Pattern

Use `db.select().from()` - **NOT** `db.query`:

```typescript
// repository.ts
import { db } from "next-vibe/database";
import { leads } from "./db";
import { and, desc, eq, gte, lte } from "drizzle-orm";

// Build query
let query = db.select().from(leads);

// Add conditions
const conditions = [];
if (userId) {
  conditions.push(eq(leads.userId, userId));
}
if (status) {
  conditions.push(eq(leads.status, status));
}

if (conditions.length > 0) {
  query = query.where(and(...conditions)) as typeof query;
}

// Add ordering
query = query.orderBy(desc(leads.createdAt));

// Execute
const results = await query;
```

### Insert Operations

```typescript
import { db } from "next-vibe/database";
import { leads } from "./db";

// Single insert
await db.insert(leads).values({
  email: "test@example.com",
  businessName: "Test Co",
  status: LeadStatus.NEW,
});

// Multiple inserts
await db.insert(leads).values([
  { email: "test1@example.com", businessName: "Test 1" },
  { email: "test2@example.com", businessName: "Test 2" },
]);

// Insert with returning
const [newLead] = await db
  .insert(leads)
  .values({ email: "test@example.com", businessName: "Test" })
  .returning();
```

### Update Operations

```typescript
// Update with where clause
await db
  .update(leads)
  .set({ status: LeadStatus.SIGNED_UP, updatedAt: new Date() })
  .where(eq(leads.id, leadId));
```

### Row Locks

Lock a row you are about to update with `FOR NO KEY UPDATE`, not `FOR UPDATE`:

```typescript
const [wallet] = await tx
  .select()
  .from(creditWallets)
  .where(eq(creditWallets.id, walletId))
  .for("no key update");
```

`FOR NO KEY UPDATE` still serializes every writer of that row. `FOR UPDATE` also blocks the `KEY SHARE` lock that every foreign-key check takes, so each insert that references the row (a link, a transaction row, a message) waits for your whole transaction. Example: on 2026-12-19, lead engagements held `FOR UPDATE` on a guest lead, which stalled same-IP `lead_lead_links` inserts by up to 1.5 s.

Keep `FOR UPDATE` only when the transaction deletes the row, changes a unique key column (`leads.email`, `users.stripe_customer_id`, ...), or must keep new foreign-key edges out on purpose (guest media cleanup locks a lead component so no account can link to it during the cleanup). In each of those cases, add a comment saying which one applies.

### Delete Operations

```typescript
// Hard delete
await db.delete(leads).where(eq(leads.id, leadId));

// Soft delete (preferred)
await db
  .update(leads)
  .set({ deletedAt: new Date() })
  .where(eq(leads.id, leadId));
```

---

## Migration Patterns

### Creating Migrations

```bash
# Generate migration from schema changes
vibe db:generate

# Apply migrations
vibe db:migrate
```

### Migration File Structure

Migrations are auto-generated in `drizzle/` directory:

```sql
-- Example: drizzle/0001_add_leads_table.sql
CREATE TABLE IF NOT EXISTS "leads" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" text UNIQUE,
  "business_name" text NOT NULL,
  "status" text NOT NULL DEFAULT 'app.api.leads.enums.leadStatus.new',
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
```

### The version before must keep running

During a rollout two versions run on one database, and after a way back the old one runs on the new database for days. A migration therefore only adds:

- A renamed field keeps its column: `vehicleId: uuid("vehicle_asset_id")`.
- A new column is nullable or has a default. If the old version's rows need more than a default, a `BEFORE INSERT` trigger fills them (`drizzle/20270101100359_fleet_vehicle_of_its_own.sql`).
- A primary key or unique constraint stays: old queries name it in `ON CONFLICT` and group by it.
- A new foreign key must accept every row the old version still writes.
- Columns, tables and keys go in a later release, when no server and no image kept for rollback uses them. That file says so: `-- contract: <reason>`.

`vibe dgen` and `src/vibe/database/migrate/journal.test.ts` report renames, drops, dropped keys and required columns without a default. They cannot see the foreign key: run the old version's own functions on the migrated database when a constraint changes.

### Indexes and constraints on populated tables

Use one `CREATE INDEX CONCURRENTLY` as the last statement of a journaled
migration. PostgreSQL builds the index outside the migration transaction
while ordinary reads and writes continue. The runner commits any preceding
statements together with a record of the unfinished build. On a rerun it
rebuilds its invalid index or records its completed one. It refuses an
unrelated index with the same name.

The PostgreSQL migration check rejects plain index builds on populated
tables. It rejects locking table changes on tables with at least 10,000 rows
or 64 MiB of allocated storage. Add check and foreign-key constraints with
`NOT VALID`, then validate in a separate migration. Build unique indexes
concurrently before attaching unique constraints. Stage data rewrites in
new columns with a batched backfill. Fresh databases can create indexes with
their tables. Embedded PGlite uses ordinary index syntax for supported types.

### Database fixtures

Use `createTestDatabase()` from
`next-vibe/tooling/testing/testing-suite/test-database` for repository tests
that need an isolated PGlite database. It restores the app's migrated schema
into a writable copy for each suite. Seed the rows the test needs and close the
client in teardown. The CI runner shares one schema snapshot across its test
workers.

For upgrade tests, use `migrateTestDatabase(pg, beforeTag)` to build the schema
preceding the migration, insert historical rows, then run the migration under
test. The shared helper adapts the SQL the same way the app does on PGlite.

### Changing a database function's signature (expand, then contract)

Database functions (`defineDbFunction`) are deployed with `CREATE OR REPLACE` at every start. A new parameter list is a new overload: the old one stays and old servers keep calling it. Two servers run different builds during a rolling deploy, and `:rollback` images run old code again, so a signature changes in two releases:

1. **Expand (release N):** add the new signature and move every caller to it. The old overload stays in Postgres.
2. **Contract (release N+2 at the earliest):** drop the old overload in a migration, in a commit made only after release N+1 runs on every node and the image kept for rollback is N+1 or newer (check with `vibe ops-deploy --mode=verify`, node revisions). A migration runs when the first node starts, so dropping earlier breaks the node that still runs the old code. The migration is a hand-written SQL file with its journal entry and snapshot (as `drizzle/20261202062325_drop_legacy_credits_pool_balance.sql` did), and names the exact old signature:

```sql
DROP FUNCTION IF EXISTS public.credits_get_pool_balance(uuid, uuid, numeric);
```

That statement is the pending contract step of `getPoolBalance` (the month became a fourth parameter, `p_period_id`, in 14bdaf700b). Before writing it, grep the repo (`src`, `scripts`, `ha`, `drizzle`) for `credits_get_pool_balance`: only `src/credits/db-functions.ts` and old migrations may name it.

---

## Common Patterns

### Timestamps Pattern

Always include these on every table:

```typescript
createdAt: timestamp("created_at").defaultNow().notNull(),
updatedAt: timestamp("updated_at").defaultNow().notNull(),
```

### Soft Delete Pattern

```typescript
deletedAt: (timestamp("deleted_at"),
  // In queries - filter out deleted records
  (query = query.where(isNull(leads.deletedAt))));
```

### Indexes Pattern

```typescript
import { index, uniqueIndex } from "drizzle-orm/pg-core";

export const chatFolders = pgTable(
  "chat_folders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    rootFolderId: text("root_folder_id").notNull(),
    rolesView: jsonb("roles_view").$type<string[]>(),
  },
  (table) => ({
    // Regular indexes
    userIdIdx: index("chat_folders_user_id_idx").on(table.userId),
    rootFolderIdIdx: index("chat_folders_root_folder_id_idx").on(
      table.rootFolderId,
    ),

    // Unique indexes
    emailIdx: uniqueIndex("users_email_idx").on(table.email),

    // GIN indexes for JSONB array containment queries
    rolesViewIdx: index("chat_folders_roles_view_idx").using(
      "gin",
      table.rolesView,
    ),
  }),
);
```

### Foreign Keys Pattern

```typescript
// Cascade delete (child deleted when parent deleted)
leadId: uuid("lead_id")
  .notNull()
  .references(() => leads.id, { onDelete: "cascade" }),

// Set null (reference cleared when parent deleted)
folderId: uuid("folder_id").references(() => chatFolders.id, {
  onDelete: "set null",
}),

// Restrict (prevent parent deletion if children exist)
organizationId: uuid("organization_id")
  .notNull()
  .references(() => organizations.id, { onDelete: "restrict" }),
```

---

## Anti-Patterns

### ❌ Don't Create schema.ts Files

```typescript
// ❌ WRONG - Deprecated pattern
// schema.ts
export const leads = pgTable("leads", {...});

// ✅ CORRECT - Use db.ts
// db.ts
export const leads = pgTable("leads", {...});
```

### ❌ Don't Use pgEnum()

```typescript
// ❌ WRONG - Exceeds PostgreSQL 63-byte limit
export const statusEnum = pgEnum("status", [
  "app.api.leads.enums.status.new",
  "app.api.leads.enums.status.pending",
]);

// ✅ CORRECT - Use text() with enum constraint
import { LeadStatus, LeadStatusDB } from "./enum";

export const leads = pgTable("leads", {
  status: text("status", { enum: LeadStatusDB })
    .notNull()
    .default(LeadStatus.NEW),
});
```

### ❌ Don't Use Hardcoded Enum Arrays

```typescript
// ❌ WRONG
status: text("status", { enum: ["NEW", "PENDING"] });

// ✅ CORRECT - Import from enum.ts
import { LeadStatusDB } from "./enum";
status: text("status", { enum: LeadStatusDB });
```

### ❌ Don't Mix Database and API Schemas

```typescript
// ❌ WRONG - API validation in db.ts
// db.ts
export const createLeadSchema = z.object({
  email: z.email(),
  businessName: z.string().min(1),
});

// ✅ CORRECT - API validation in definition.ts, database schemas in db.ts
// db.ts - only Drizzle schemas
export const insertLeadSchema = createInsertSchema(leads);
export const selectLeadSchema = createSelectSchema(leads);

// definition.ts - API validation
export const createLeadRequest = objectField({
  email: textField({ ... }),
  businessName: textField({ ... }),
});
```

### ❌ Don't Use db.query Pattern

```typescript
// ❌ WRONG
const user = await db.query.users.findFirst({
  where: eq(users.id, userId),
});

// ✅ CORRECT - Use query builder
const [user] = await db.select().from(users).where(eq(users.id, userId));
```

---

## Quick Checklist

Before committing database code:

- [ ] All database code in `db.ts` files at appropriate level
- [ ] No `schema.ts` files (deprecated)
- [ ] Enums use `text("field", { enum: EnumDB })` - NOT `pgEnum()`
- [ ] EnumDB arrays exported from `enum.ts` as const
- [ ] Tables have `createInsertSchema`/`createSelectSchema`
- [ ] Types exported (Select*and Insert*)
- [ ] Relations defined when needed
- [ ] Timestamps (`createdAt`, `updatedAt`) included
- [ ] Foreign keys have proper `onDelete` actions
- [ ] No API validation in database files
- [ ] JSONB fields are typed with `.$type<T>()`
- [ ] Indexes added for commonly queried fields
- [ ] Queries use `db.select().from()` pattern
- [ ] `vibe check` passes with 0 errors

---

## See Also

- [Enum Patterns](enum.md) - Enum integration with database
- [Repository Patterns](repository.md) - Database operations in repositories
