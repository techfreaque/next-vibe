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

function alterActions(sql: string): string[] {
  const masked = sql
    .replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/gu, "_")
    .replace(/--[^\r\n]*|\/\*[\s\S]*?\*\//gu, " ")
    .trimEnd()
    .replace(/;$/u, "");
  const actions: string[] = [];
  let start = 0;
  let depth = 0;
  for (const token of masked.matchAll(/[(),]/gu)) {
    if (token[0] === "(") {
      depth++;
    } else if (token[0] === ")") {
      depth--;
    } else if (depth === 0) {
      actions.push(masked.slice(start, token.index).trim());
      start = token.index + 1;
    }
  }
  actions.push(masked.slice(start).trim());
  return actions;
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
