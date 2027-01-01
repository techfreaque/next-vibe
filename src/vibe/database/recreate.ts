import "server-only";

import { Client, escapeIdentifier } from "pg";

import { isLoopbackDatabaseUrl } from "./effective-url";

/** In every PostgreSQL server, and never the database of an app. */
const MAINTENANCE_DATABASE = "template1";

function maintenanceClient(databaseUrl: string): Client {
  const url = new URL(databaseUrl);
  url.pathname = `/${MAINTENANCE_DATABASE}`;
  return new Client({
    connectionString: url.toString(),
    application_name: "vibe-dev-setup",
    connectionTimeoutMillis: 5000,
  });
}

/** Whether the server of this URL answers, also before its database exists. */
export async function databaseServerAnswers(
  databaseUrl: string,
): Promise<boolean> {
  const client = maintenanceClient(databaseUrl);
  try {
    await client.connect();
    return true;
  } catch {
    return false;
  } finally {
    // A connection that never opened has nothing to close.
    await client.end().catch(() => undefined);
  }
}

/**
 * Replaces the one database a URL names with an empty one. The server and its
 * other databases stay: several projects, tests and copies can share it.
 * Returns false for a server on another machine, which is never ours to empty.
 */
export async function recreateDatabase(databaseUrl: string): Promise<boolean> {
  const name = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));
  if (!isLoopbackDatabaseUrl(databaseUrl) || !name) {
    return false;
  }
  const client = maintenanceClient(databaseUrl);
  await client.connect();
  try {
    const database = escapeIdentifier(name);
    await client.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
    await client.query(`CREATE DATABASE ${database} TEMPLATE template0`);
  } finally {
    await client.end();
  }
  return true;
}
