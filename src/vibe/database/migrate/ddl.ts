/** Drizzle emits one command per breakpoint. Match DDL headers, never text
 * inside a function or a value, and preserve the original SQL for execution. */
const IDENTIFIER = '"(?:[^"]|"")+"|[a-z_][a-z0-9_$]*';
const NAME = `(?:${IDENTIFIER})`;
const RELATION = `${NAME}(?:\\s*\\.\\s*${NAME})?`;
const CREATE_INDEX = new RegExp(
  `^(CREATE\\s+(?:UNIQUE\\s+)?INDEX)\\s+(?:(CONCURRENTLY)\\s+)?(?:IF\\s+NOT\\s+EXISTS\\s+)?(${NAME})\\s+ON\\s+(?:ONLY\\s+)?(${RELATION})(?=\\s|\\()`,
  "i",
);
const ALTER_TABLE = new RegExp(
  `^ALTER\\s+TABLE\\s+(?:IF\\s+EXISTS\\s+)?(?:ONLY\\s+)?(${RELATION})\\s+([\\s\\S]+)`,
  "i",
);
const REWRITE_TABLE = new RegExp(
  `^(?:CLUSTER\\s+(?!ON\\b)|VACUUM\\s+(?:FULL|\\(\\s*FULL\\s*\\))\\s+)(${RELATION})(?=\\s|;|$)`,
  "i",
);
const UNNAMED_INDEX = new RegExp(
  `^CREATE\\s+(?:UNIQUE\\s+)?INDEX\\s+ON\\s+(?:ONLY\\s+)?(${RELATION})(?=\\s|\\()`,
  "i",
);

/** Ignore separators inside quoted literals, function definitions and SQL comments. */
export function migrationStatements(raw: string): string[] {
  const statements: string[] = [];
  let start = 0;
  const tokens =
    /--[^\r\n]*|\/\*[\s\S]*?\*\/|(\$[a-z_0-9]*\$)[\s\S]*?\1|\bE'(?:\\.|''|[^'])*'|'(?:''|[^'])*'|"(?:""|[^"])*"|;/giu;
  for (const token of raw.matchAll(tokens)) {
    if (token[0] === ";") {
      statements.push(raw.slice(start, token.index + 1));
      start = token.index + 1;
    }
  }
  statements.push(raw.slice(start));
  return statements.filter((statement) => ddlStart(statement).trim() !== "");
}

export function ddlStart(statement: string): string {
  return statement.replace(
    /^(?:\s+|--[^\r\n]*(?:\r?\n|$)|\/\*[\s\S]*?\*\/)*/u,
    "",
  );
}

interface IndexDdl {
  name: string;
  relation: string;
  concurrent: boolean;
}

export function readIndexDdl(statement: string): IndexDdl | null {
  const match = CREATE_INDEX.exec(ddlStart(statement));
  if (!match) {
    return null;
  }
  const quotedName = match[3];
  return {
    name: quotedName.startsWith('"')
      ? quotedName.slice(1, -1).replaceAll('""', '"')
      : quotedName.toLowerCase(),
    relation: match[4],
    concurrent: Boolean(match[2]),
  };
}

export function pgliteIndexDdl(statement: string): string {
  if (readIndexDdl(statement)?.concurrent !== true) {
    return statement;
  }
  if (/\bUSING\s+(?:gin|gist|brin|spgist)\b/iu.test(statement)) {
    return "";
  }
  const header = ddlStart(statement);
  return (
    statement.slice(0, statement.length - header.length) +
    header.replace(/^(CREATE\s+(?:UNIQUE\s+)?INDEX)\s+CONCURRENTLY\s+/iu, "$1 ")
  );
}

/** The comma-separated actions of an ALTER TABLE, as they are written. */
function splitActions(sql: string): string[] {
  const text = sql
    .replace(
      /'(?:[^']|'')*'|"(?:[^"]|"")*"|--[^\r\n]*|\/\*[\s\S]*?\*\//gu,
      (token) => (/^['"]/u.test(token) ? token : " "),
    )
    .trimEnd()
    .replace(/;$/u, "");
  // Same length as the text, so that the positions fit both.
  const masked = text.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/gu, (quoted) =>
    "_".repeat(quoted.length),
  );
  const actions: string[] = [];
  let start = 0;
  let depth = 0;
  for (const token of masked.matchAll(/[(),]/gu)) {
    if (token[0] === "(") {
      depth++;
    } else if (token[0] === ")") {
      depth--;
    } else if (depth === 0) {
      actions.push(text.slice(start, token.index).trim());
      start = token.index + 1;
    }
  }
  actions.push(text.slice(start).trim());
  return actions;
}

/** The actions with every quoted name and value masked. */
function alterActions(sql: string): string[] {
  return splitActions(sql).map((action) =>
    action.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/gu, "_"),
  );
}

export function blockingDdl(statement: string): {
  relation: string;
  alternative: string;
  plainIndex?: true;
} | null {
  const header = ddlStart(statement);
  const index = readIndexDdl(header);
  const indexedTable = index?.concurrent
    ? undefined
    : (index?.relation ?? UNNAMED_INDEX.exec(header)?.[1]);
  if (indexedTable) {
    return {
      relation: indexedTable,
      alternative: "Put CREATE INDEX CONCURRENTLY in its own migration.",
      plainIndex: true,
    };
  }
  const rewrite = REWRITE_TABLE.exec(header);
  if (rewrite) {
    return {
      relation: rewrite[1],
      alternative: "Schedule the table rewrite separately from the deploy.",
    };
  }
  const alter = ALTER_TABLE.exec(header);
  if (!alter) {
    return null;
  }
  // SQL values and quoted identifiers cannot introduce ALTER TABLE actions.
  const actions = alterActions(alter[2]);
  const addConstraint =
    /^ADD\s+(?:CONSTRAINT\s+(?:_|\w+)\s+)?(?:FOREIGN\s+KEY|CHECK|PRIMARY\s+KEY|UNIQUE|EXCLUDE)\b/iu;
  if (
    actions.some(
      (clause) =>
        addConstraint.test(clause) &&
        !/\bNOT\s+VALID$/iu.test(clause) &&
        !/^ADD\s+(?:CONSTRAINT\s+(?:_|\w+)\s+)?UNIQUE\s+USING\s+INDEX\b/iu.test(
          clause,
        ),
    )
  ) {
    return {
      relation: alter[1],
      alternative:
        "Add foreign keys and checks as NOT VALID, then validate separately. Attach unique constraints to a concurrently built index.",
    };
  }
  if (
    actions.some(
      (action) =>
        /\b(?:ALTER\s+(?:COLUMN\s+)?(?:_|\w+)\s+(?:(?:SET\s+DATA\s+)?TYPE|SET\s+NOT\s+NULL)|SET\s+(?:LOGGED|UNLOGGED|TABLESPACE|ACCESS\s+METHOD)|GENERATED\s+ALWAYS\s+AS\s*\()/iu.test(
          action,
        ) ||
        /^ADD\s+(?:COLUMN\s+)?(?:_|\w+)\s+[\s\S]*\bDEFAULT\s+\(*\s*(?!now\s*\()[a-z_][a-z0-9_.]*\s*\(/iu.test(
          action,
        ),
    )
  ) {
    return {
      relation: alter[1],
      alternative:
        "Use a separate column, a batched backfill and a metadata-only swap.",
    };
  }
  return null;
}

/**
 * A DO block that commits after each batch, so that a backfill never holds the
 * rows of one batch until the last one is done. It cannot run in a transaction.
 */
export function commitsItself(statement: string): boolean {
  const body = statement
    .replace(/--[^\r\n]*|\/\*[\s\S]*?\*\//gu, " ")
    .trimStart();
  return /^DO\b[\s\S]*\bCOMMIT\s*;/iu.test(body);
}

/** Says that no running or kept version uses what the file takes away, and why. */
const CONTRACT = /^\s*--\s*contract:\s*\S/imu;
const COLUMN = `(${NAME})`;
const ADD_COLUMN = new RegExp(
  `^ADD\\s+(?:COLUMN\\s+)?(?:IF\\s+NOT\\s+EXISTS\\s+)?(?!CONSTRAINT\\b|PRIMARY\\b|FOREIGN\\b|UNIQUE\\b|CHECK\\b|EXCLUDE\\b)${COLUMN}\\s`,
  "iu",
);
const SET_NOT_NULL = new RegExp(
  `^ALTER\\s+(?:COLUMN\\s+)?${COLUMN}\\s+SET\\s+NOT\\s+NULL\\b`,
  "iu",
);
const CREATE_TABLE = new RegExp(
  `^CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?(${RELATION})`,
  "iu",
);
const DROP_TABLE = new RegExp(
  `^DROP\\s+TABLE\\s+(?:IF\\s+EXISTS\\s+)?(${RELATION})`,
  "iu",
);
/** Groups by the key and ON CONFLICT need it, so a swapped key breaks queries. */
const DROP_KEY =
  /^DROP\s+CONSTRAINT\s+(?:IF\s+EXISTS\s+)?"?\w+_(?:pkey|pk|unique)\b/iu;

const bareName = (name: string): string =>
  name.replace(/^(?:"public"|public)\s*\.\s*/iu, "").replaceAll('"', "");

/**
 * Statements that break the version before, which runs on the same database
 * during a rollout and after a way back. Each answer names the table and what
 * the statement does to it.
 */
export function breaksVersionBefore(sql: string): string[] {
  if (CONTRACT.test(sql)) {
    return [];
  }
  const created = new Set<string>();
  const problems: string[] = [];
  for (const statement of migrationStatements(
    sql.replaceAll("--> statement-breakpoint", ""),
  )) {
    const header = ddlStart(statement);
    const table = CREATE_TABLE.exec(header)?.[1];
    if (table) {
      created.add(bareName(table));
      continue;
    }
    const dropped = DROP_TABLE.exec(header)?.[1];
    if (dropped && !created.has(bareName(dropped))) {
      problems.push(`${bareName(dropped)}: drops the table`);
    }
    const alter = ALTER_TABLE.exec(header);
    if (!alter || created.has(bareName(alter[1]))) {
      continue;
    }
    for (const action of splitActions(alter[2])) {
      const problem = breakingAction(action);
      if (problem) {
        problems.push(`${bareName(alter[1])}: ${problem}`);
      }
    }
  }
  return problems;
}

function breakingAction(action: string): string | null {
  if (/^RENAME\s+(?!CONSTRAINT\b)/iu.test(action)) {
    return `renames (${action})`;
  }
  if (/^DROP\s+(?!CONSTRAINT\b)/iu.test(action)) {
    return `drops a column (${action})`;
  }
  if (DROP_KEY.test(action)) {
    return `drops a key (${action})`;
  }
  const added = ADD_COLUMN.exec(action)?.[1];
  if (
    added &&
    /\bNOT\s+NULL\b/iu.test(action) &&
    !/\bDEFAULT\b|\bGENERATED\b|\s(?:small|big)?serial\b/iu.test(action)
  ) {
    return `adds ${added} as NOT NULL without a default`;
  }
  const required = SET_NOT_NULL.exec(action)?.[1];
  return required ? `makes ${required} required` : null;
}
