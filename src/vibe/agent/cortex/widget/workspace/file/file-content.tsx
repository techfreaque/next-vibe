"use client";

import { linkedFileIds } from "next-vibe/agent/cortex/_shared/file-link";
import {
  noteHeader,
  splitFrontmatter,
} from "next-vibe/agent/cortex/_shared/text-utils";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Markdown } from "next-vibe/ui/components/markdown";
import {
  MarkdownEditor,
  type ToolbarAction,
} from "next-vibe/ui/components/markdown-editor";
import { Pre } from "next-vibe/ui/components/pre";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import {
  Textarea,
  type TextareaRefObject,
} from "next-vibe/ui/components/textarea";
import { type JSX, useEffect, useRef, useState } from "react";

/** The header of a note and its text, so that both together are the file again. */
export function splitHeader(content: string): [header: string, body: string] {
  const found = noteHeader(content);
  const body = (found?.body ?? content).replace(found ? /^\n+/ : "", "");
  return [content.slice(0, content.length - body.length), body];
}

export function isNote(path: string): boolean {
  return /\.md$/i.test(path) || !/\.[a-z0-9]{1,8}$/i.test(path);
}

/**
 * Formatting the visual editor cannot keep: tables, code blocks, pictures,
 * check lists, raw HTML, links by id and other ways to write a list. Such a
 * note is edited as text, so nothing gets lost.
 */
const ONLY_AS_TEXT =
  /^\s*\||^\s*(?:```|~~~)|^ {4,}\S|^\t|!\[|^\s*[-*+] \[[ xX]\]|<\/?[a-z!]|^\s*[*+] |\[\^|\\$| {2}$/m;

export function canEditFormatted(body: string): boolean {
  return !ONLY_AS_TEXT.test(body) && linkedFileIds(body).length === 0;
}

/** Rows a table shows before it says how many follow. */
const TABLE_ROWS = 200;

/** Comma or semicolon separated values with quoted cells. */
function parseTable(content: string): string[][] {
  const [firstLine = ""] = content.split("\n");
  const separator =
    firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < content.length; index += 1) {
    const sign = content[index];
    if (quoted) {
      if (sign === '"' && content[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (sign === '"') {
        quoted = false;
      } else {
        cell += sign;
      }
    } else if (sign === '"') {
      quoted = true;
    } else if (sign === separator || sign === "\n") {
      rows.at(-1)?.push(cell.replace(/\r$/, ""));
      cell = "";
      if (sign === "\n") {
        rows.push([]);
      }
    } else {
      cell += sign;
    }
  }
  if (cell !== "") {
    rows.at(-1)?.push(cell);
  }
  return rows.filter((row) => row.length > 0);
}

/** A file as it reads: a formatted note, a table, or plain text. */
export function FileText({
  path,
  title,
  content,
  locale,
}: {
  path: string;
  /** Shown above already: a first heading that says the same is left out. */
  title: string;
  content: string;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  if (/\.csv$/i.test(path)) {
    const [head = [], ...rows] = parseTable(content);
    return (
      <Div className="flex flex-col gap-2">
        <Div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {head.map((cell, index) => (
                  // oxlint-disable-next-line react/no-array-index-key -- columns have no id
                  <TableHead key={index}>{cell}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, TABLE_ROWS).map((row, index) => (
                // oxlint-disable-next-line react/no-array-index-key -- rows have no id
                <TableRow key={index}>
                  {row.map((cell, column) => (
                    // oxlint-disable-next-line react/no-array-index-key -- columns have no id
                    <TableCell key={column}>{cell}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Div>
        {rows.length > TABLE_ROWS ? (
          <Div className="text-xs text-muted-foreground">
            {t("file.tableCut", { shown: TABLE_ROWS, total: rows.length })}
          </Div>
        ) : null}
      </Div>
    );
  }
  if (!isNote(path)) {
    return (
      <Pre className="whitespace-pre-wrap font-mono text-sm leading-6 [overflow-wrap:anywhere]">
        {content}
      </Pre>
    );
  }
  const { body } = splitFrontmatter(content);
  const [, heading = ""] = /^# (.*)\n?/.exec(body) ?? [];
  const isRepeated =
    heading.trim().toLocaleLowerCase(locale) ===
    title.trim().toLocaleLowerCase(locale);
  return (
    <Div className="max-w-none [overflow-wrap:anywhere]">
      <Markdown
        content={isRepeated ? body.replace(/^# .*\n?/, "").trim() : body}
      />
    </Div>
  );
}

/** What a note needs. The rest is one press away. */
const BASICS: ToolbarAction[] = [
  "heading2",
  "bold",
  "italic",
  "bulletList",
  "link",
];
const REST: ToolbarAction[] = [
  "heading1",
  "heading3",
  "strike",
  "orderedList",
  "blockquote",
  "code",
  "horizontalRule",
];

/** The same file to write in: with a toolbar where nothing can get lost, as text otherwise. */
export function FileEditor({
  path,
  title,
  focus,
  below,
  content,
  asText,
  locale,
  onChange,
}: {
  path: string;
  title: string;
  /** The person asked to write: the cursor is in the text. */
  focus: boolean;
  /** Height of what stays at the top of the page. */
  below: number;
  content: string;
  asText: boolean;
  locale: CountryLanguage;
  onChange: (content: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [showHeader, setShowHeader] = useState(false);
  const field = useRef<TextareaRefObject | null>(null);
  useEffect(() => {
    if (focus) {
      field.current?.focus();
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- once, when the writing begins
  }, []);
  const [header, body] = splitHeader(content);
  const lastLine = body.endsWith("\n") ? "\n" : "";
  if (isNote(path) && !asText) {
    return (
      <MarkdownEditor
        value={body}
        onChange={(next) =>
          onChange(`${header}${next.replace(/\n+$/, "")}${lastLine}`)
        }
        placeholder={t("file.placeholder")}
        minRows={3}
        page={{ top: below }}
        toolbar={BASICS}
        more={{ actions: REST, label: t("toolbar.more") }}
        label={`${t("file.text")}: ${title}`}
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- the person pressed "Edit"
        autoFocus={focus}
        toolbarLabels={{
          bold: t("toolbar.bold"),
          italic: t("toolbar.italic"),
          strike: t("toolbar.strike"),
          link: t("toolbar.link"),
          linkPrompt: t("toolbar.linkPrompt"),
          heading1: t("toolbar.heading1"),
          heading2: t("toolbar.heading2"),
          heading3: t("toolbar.heading3"),
          bulletList: t("toolbar.bulletList"),
          orderedList: t("toolbar.orderedList"),
          blockquote: t("toolbar.blockquote"),
          code: t("toolbar.code"),
          horizontalRule: t("toolbar.horizontalRule"),
        }}
      />
    );
  }
  const withHeader = header === "" || !isNote(path) || showHeader;
  return (
    <Div className="flex flex-col gap-2">
      {header !== "" && isNote(path) ? (
        <Button
          type="button"
          variant="link"
          size="unset"
          aria-expanded={showHeader}
          onClick={() => setShowHeader(!showHeader)}
          className="self-start text-xs font-normal"
        >
          {t(showHeader ? "file.hideHeader" : "file.showHeader")}
        </Button>
      ) : null}
      <Textarea
        ref={field}
        value={withHeader ? content : body}
        minRows={6}
        maxRows={100_000}
        aria-label={`${t("file.text")}: ${title}`}
        placeholder={t("file.placeholder")}
        onChangeText={(next) =>
          onChange(withHeader ? next : `${header}${next}`)
        }
        className="px-4 py-3 font-mono text-sm leading-6"
      />
    </Div>
  );
}
