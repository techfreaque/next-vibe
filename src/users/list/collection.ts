import type { SenseTableRow } from "next-vibe/dataflow/views/table/schema";
import { collectionScopeKey } from "next-vibe/unified-ui/templates/collection/model";

import type { UserListRequestOutput, UserListRow } from "./definition";
import { UsersAudience, UsersDirectoryAudience } from "./enum";

export const userCollectionColumnFields = {
  name: "privateName",
  email: "email",
  joined: "createdAt",
  active: "lastActiveAt",
  credits: "creditBalance",
  spent: "creditsSpent",
  paid: "totalPaidUsd",
  plan: "plan",
  source: "source",
  id: "id",
} as const satisfies Record<string, keyof UserListRow>;

export const userCollectionColumns = Object.keys(userCollectionColumnFields);

export function userCollectionRow(
  row: Pick<
    UserListRow,
    | "id"
    | "privateName"
    | "publicName"
    | "email"
    | "createdAt"
    | "lastActiveAt"
    | "creditBalance"
    | "creditsSpent"
    | "totalPaidUsd"
    | "plan"
    | "source"
  >,
): SenseTableRow {
  return {
    key: row.id,
    cells: {
      id: row.id,
      name: row.privateName || row.publicName || row.email,
      email: row.email,
      joined: new Date(row.createdAt).toISOString(),
      active:
        row.lastActiveAt === null
          ? null
          : new Date(row.lastActiveAt).toISOString(),
      credits: row.creditBalance,
      spent: row.creditsSpent,
      paid: row.totalPaidUsd.toFixed(2),
      plan: row.plan,
      source: row.source,
    },
  };
}

export function userCollectionScope(input: UserListRequestOutput): string {
  return collectionScopeKey(input, ["collection", "page", "limit"]);
}

/** The account tool accepts the full ID as request data. */
export function userCollectionDestination(row: Pick<UserListRow, "id">): {
  userId: string;
} {
  return { userId: row.id };
}

export function effectiveUserAudience({
  audience,
  search,
}: Pick<UserListRequestOutput, "audience" | "search">):
  | (typeof UsersAudience)[keyof typeof UsersAudience]
  | undefined {
  return audience === UsersDirectoryAudience.DEFAULT
    ? search
      ? UsersAudience.ALL
      : UsersAudience.HUMANS
    : audience;
}
