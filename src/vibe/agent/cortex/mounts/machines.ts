import "server-only";

/**
 * The machines below `/ssh`: this computer, saved SSH connections and connected
 * instances. `<label-slug>` in a path is the label in small letters with
 * hyphens, for example "Local Machine" in `/ssh/local-machine`.
 */
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import {
  REMOTE_CONNECTION_METADATA_COLUMNS,
  type RemoteConnectionMetadataRow,
  remoteConnections,
} from "next-vibe/remote-connection/db";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";

import {
  ensureLocalMachine,
  isLocalMachineOffered,
  LOCAL_MACHINE_LABEL,
} from "@/ssh/connections/local-machine";
import { sshConnectionMounts, sshConnections } from "@/ssh/db";
import { ClusterRole, SshAuthType } from "@/ssh/enum";

import { getSessionsForConnection } from "../exec/pool";
import type { VirtualListEntry, VirtualReadResult } from "./resolver";

export { isLocalMachineOffered };

const LOCAL_SLUG = labelToSlug(LOCAL_MACHINE_LABEL);

function isLocal({ authType }: Pick<SshRow, "authType">): boolean {
  return authType === SshAuthType.LOCAL;
}

/** Where the tools find this computer, by the name its owner gave it. */
export async function localMachinePath(userId: string): Promise<string> {
  const local = await ensureLocalMachine(userId);
  return `/ssh/${local ? labelToSlug(local.label) : LOCAL_SLUG}`;
}

export type SshRow = typeof sshConnections.$inferSelect;

type RemoteRow = RemoteConnectionMetadataRow;

/** A machine by the name in its path. */
type Machine =
  | { kind: "ssh"; row: SshRow }
  | { kind: "remote"; row: RemoteRow };

type MountRow = typeof sshConnectionMounts.$inferSelect;

export async function getMountsForConnection(
  connectionId: string,
  userId: string,
): Promise<MountRow[]> {
  return db
    .select()
    .from(sshConnectionMounts)
    .where(
      and(
        eq(sshConnectionMounts.connectionId, connectionId),
        eq(sshConnectionMounts.userId, userId),
      ),
    )
    .orderBy(
      desc(sshConnectionMounts.isDefault),
      asc(sshConnectionMounts.path),
    );
}

/**
 * If the first path segment after the connection slug matches a mount name,
 * return the real filesystem path with the remainder appended.
 * Otherwise return null (use raw path).
 */
export function resolveMountPath(
  mounts: MountRow[],
  segments: string[], // segments after the connection slug
): string | null {
  if (segments.length === 0) {
    return null;
  }
  const mountName = segments[0];
  // Match by m.name first (what the listing displays), then by path's last segment
  const mount = mounts.find((m) => {
    const displayName =
      m.name ?? m.path.split("/").filter(Boolean).at(-1) ?? m.path;
    return displayName === mountName;
  });
  if (!mount) {
    return null;
  }
  const remainder = segments.slice(1);
  return remainder.length === 0
    ? mount.path
    : `${mount.path}/${remainder.join("/")}`;
}

/** "Local Machine" → "local-machine" */
export function labelToSlug(label: string): string {
  return label.toLowerCase().replaceAll(/\s+/g, "-");
}

/** Finds a connection by its id, its label or the name in its path. */
export async function findMachine(
  userId: string,
  name: string,
): Promise<Machine | null> {
  const rows = await db
    .select()
    .from(sshConnections)
    .where(eq(sshConnections.userId, userId));
  const match = rows.find(
    (row) =>
      row.id === name || row.label === name || labelToSlug(row.label) === name,
  );
  if (match && match.authType !== SshAuthType.LOCAL) {
    return { kind: "ssh", row: match };
  }
  if (match || (name === LOCAL_SLUG && !rows.some(isLocal))) {
    const local = await ensureLocalMachine(userId);
    return local && { kind: "ssh", row: local };
  }

  const remoteRows = await db
    .select(REMOTE_CONNECTION_METADATA_COLUMNS)
    .from(remoteConnections)
    .where(
      and(
        eq(remoteConnections.userId, userId),
        eq(remoteConnections.isActive, true),
      ),
    );
  const remoteMatch = remoteRows.find(
    (row) => row.instanceId === name || row.instanceId.toLowerCase() === name,
  );
  return remoteMatch ? { kind: "remote", row: remoteMatch } : null;
}

export async function listMachines(
  userId: string,
): Promise<VirtualListEntry[]> {
  const [sshRows, remoteRows] = await Promise.all([
    db
      .select({
        id: sshConnections.id,
        label: sshConnections.label,
        authType: sshConnections.authType,
        updatedAt: sshConnections.updatedAt,
      })
      .from(sshConnections)
      .where(eq(sshConnections.userId, userId))
      .orderBy(sshConnections.label),
    db
      .select({
        instanceId: remoteConnections.instanceId,
        updatedAt: remoteConnections.updatedAt,
        isActive: remoteConnections.isActive,
        lastSyncedAt: remoteConnections.lastSyncedAt,
      })
      .from(remoteConnections)
      .where(
        and(
          eq(remoteConnections.userId, userId),
          eq(remoteConnections.isActive, true),
        ),
      )
      .orderBy(remoteConnections.instanceId),
  ]);

  const entries: VirtualListEntry[] = [];

  const isOffered = isLocalMachineOffered();
  // Shown before its first use, which saves it: listing writes nothing.
  if (isOffered && !sshRows.some(isLocal)) {
    entries.push({
      name: LOCAL_SLUG,
      path: `/ssh/${LOCAL_SLUG}`,
      nodeType: "dir",
      size: null,
      updatedAt: new Date().toISOString(),
    });
  }
  for (const c of sshRows) {
    if (isLocal(c) && !isOffered) {
      continue;
    }
    entries.push({
      name: labelToSlug(c.label),
      path: `/ssh/${labelToSlug(c.label)}`,
      nodeType: "dir" as const,
      size: null,
      updatedAt: c.updatedAt.toISOString(),
    });
  }

  for (const r of remoteRows) {
    const health = RemoteConnectionRepository.getConnectionHealth(r);
    const slug = r.instanceId.toLowerCase();
    entries.push({
      name: `${slug} [${health}]`,
      path: `/ssh/${slug}`,
      nodeType: "dir" as const,
      size: null,
      updatedAt: r.updatedAt.toISOString(),
    });
  }

  return entries;
}

export async function renderConnectionSummary(
  conn: SshRow,
  userId: string,
): Promise<VirtualReadResult> {
  const slug = labelToSlug(conn.label);
  const terminals = getSessionsForConnection(slug, userId);
  const mounts = await getMountsForConnection(conn.id, userId);

  const fm = [
    "---",
    `connectionId: "${conn.id}"`,
    `label: "${conn.label}"`,
    `host: "${conn.host}"`,
    `port: ${conn.port}`,
    `username: "${conn.username}"`,
    `authType: "${conn.authType}"`,
    `isDefault: ${conn.isDefault}`,
  ];
  if (conn.clusterRole && conn.clusterRole !== ClusterRole.NONE) {
    fm.push(`clusterRole: "${conn.clusterRole}"`);
  }
  if (conn.fingerprint) {
    fm.push(`fingerprint: "${conn.fingerprint}"`);
  }
  fm.push(
    `created: "${conn.createdAt.toISOString()}"`,
    `updated: "${conn.updatedAt.toISOString()}"`,
    "---",
  );

  const body = [
    `# ${conn.label}`,
    "",
    `**Host:** ${conn.host}${conn.port ? `:${conn.port}` : ""}  **User:** ${conn.username}  **Auth:** ${conn.authType}`,
    "",
    `Browse filesystem: \`cortex-list(path="/ssh/${slug}/")\``,
    `Run commands: \`cortex-exec(path="/ssh/${slug}", command="...")\``,
  ];

  if (mounts.length > 0) {
    body.push("", "## Mounts", "");
    for (const m of mounts) {
      const basename = m.path.split("/").filter(Boolean).at(-1) ?? m.path;
      body.push(
        `- **${basename}** → \`${m.path}\`${m.isDefault ? "  *(default cwd)*" : ""}`,
      );
    }
    body.push(
      "",
      `Use: \`cortex-list(path="/ssh/${slug}/<mount>/")\` to browse a mount.`,
    );
  }

  if (terminals.length > 0) {
    body.push("", "## Active Terminals", "");
    for (const t of terminals) {
      body.push(
        `- **${t.sessionId.slice(0, 8)}** cwd=\`${t.cwd}\` (${t.kind})`,
      );
    }
  }

  if (conn.notes) {
    body.push("", "## Notes", "", conn.notes);
  }

  return {
    content: [...fm, "", ...body].join("\n").trimEnd(),
    nodeType: "file",
    updatedAt: conn.updatedAt.toISOString(),
  };
}

export function renderRemoteConnectionSummary(
  conn: RemoteRow,
  userId: string,
): VirtualReadResult {
  const health = RemoteConnectionRepository.getConnectionHealth(conn);
  const slug = conn.instanceId.toLowerCase();
  const terminals = getSessionsForConnection(slug, userId);

  const fm = [
    "---",
    `type: "remote"`,
    `instanceId: "${conn.instanceId}"`,
    `remoteUrl: "${conn.remoteUrl}"`,
    `transportMode: "${conn.transportMode}"`,
    `health: "${health}"`,
    `isDefault: false`,
  ];
  if (conn.lastSyncedAt) {
    fm.push(`lastSyncedAt: "${conn.lastSyncedAt.toISOString()}"`);
  }
  if (conn.wsConnectedAt) {
    fm.push(`wsConnectedAt: "${conn.wsConnectedAt.toISOString()}"`);
  }
  if (conn.capabilitiesVersion) {
    fm.push(`capabilitiesVersion: "${conn.capabilitiesVersion}"`);
  }
  fm.push(
    `created: "${conn.createdAt.toISOString()}"`,
    `updated: "${conn.updatedAt.toISOString()}"`,
    "---",
  );

  const body = [
    `# ${conn.instanceId} (remote)`,
    "",
    `**URL:** ${conn.remoteUrl}  **Transport:** ${conn.transportMode}  **Health:** ${health}`,
    "",
    `Run commands: \`cortex-exec(path="/ssh/${slug}", command="...")\``,
    "",
    "Filesystem browsing is not available for remote connections.",
    "Use `cortex-exec` to run `ls`, `cat`, etc. on the remote machine.",
  ];

  if (terminals.length > 0) {
    body.push("", "## Active Terminals", "");
    for (const t of terminals) {
      body.push(
        `- **${t.sessionId.slice(0, 8)}** cwd=\`${t.cwd}\` (${t.kind})`,
      );
    }
  }

  return {
    content: [...fm, "", ...body].join("\n").trimEnd(),
    nodeType: "file",
    updatedAt: conn.updatedAt.toISOString(),
  };
}
