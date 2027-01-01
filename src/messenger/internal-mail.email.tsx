import { Body } from "@react-email/body";
import { Button } from "@react-email/button";
import { Container } from "@react-email/container";
import { Head } from "@react-email/head";
import { Html } from "@react-email/html";
import { Preview } from "@react-email/preview";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { htmlLang } from "next-vibe/core/i18n/core/language-utils";
import type { CSSProperties, JSX } from "react";

import { EmailLogo } from "./providers/email/smtp-client/components/email-image.email";

interface InternalMailFigure {
  label: string;
  value: string;
  comparison?: string;
}

/** One thing the reader can do, with everything needed to do it. */
interface InternalMailStep {
  title: string;
  text: string;
  command?: string;
  link?: { label: string; href: string };
  /** Stands last, so that nobody runs it in place of the command. */
  undo?: string;
}

type InternalMailCell = string | { label: string; href: string };

export interface InternalMailContent {
  locale: CountryLanguage;
  headline: string;
  figures?: readonly InternalMailFigure[];
  progress?: { fraction: number; label: string };
  chart?: {
    title: string;
    summary: string;
    bars: readonly { label: string; value: number; description: string }[];
  };
  tables?: readonly {
    title: string;
    columns: readonly string[];
    rows: readonly (readonly InternalMailCell[])[];
  }[];
  sections?: readonly { title: string; paragraphs: readonly string[] }[];
  cause?: { title: string; text: string; proof: readonly string[] };
  steps?: { title: string; items: readonly InternalMailStep[] };
  /** What comes next, under the steps. */
  closing?: readonly { title: string; text: string }[];
  action?: { title: string; text: string };
  buttons?: readonly { label: string; href: string }[];
  details?: readonly InternalMailFigure[];
}

const body: CSSProperties = {
  margin: 0,
  padding: "24px 12px",
  backgroundColor: "#f1f5f9",
  color: "#16233a",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontSize: "15px",
  lineHeight: "1.5",
};

const card: CSSProperties = {
  borderRadius: "12px",
  backgroundColor: "#ffffff",
  color: "#16233a",
  padding: "24px 18px",
  maxWidth: "600px",
  overflowWrap: "anywhere",
};

const heading: CSSProperties = { margin: "24px 0 8px", fontSize: "16px" };
const muted: CSSProperties = { color: "#485a72" };
const cell: CSSProperties = {
  padding: "7px 5px",
  borderBottom: "1px solid #d5deeb",
  textAlign: "left",
  verticalAlign: "top",
  overflowWrap: "normal",
  whiteSpace: "pre-line",
};

const darkStyles = `
@media (prefers-color-scheme: dark) {
  .operator-body, .operator-body > table > tbody > tr > td { background-color: #111827 !important; color: #eef4fb !important; }
  .operator-brand img { filter: invert(1); }
  .operator-card { background-color: #1c283b !important; color: #eef4fb !important; }
  .operator-muted { color: #bdcbe0 !important; }
  .operator-link { color: #a9ccff !important; }
  .operator-panel { background-color: #263650 !important; }
  .operator-command { background-color: #1c283b !important; }
  .operator-card td, .operator-card th { border-color: #42526b !important; }
}
`;

const plainFigure = ({
  label,
  value,
  comparison,
}: InternalMailFigure): string =>
  `${label ? `${label}: ` : ""}${value}${comparison ? ` (${comparison})` : ""}`;

function plainCell(value: InternalMailCell): string {
  return typeof value === "string" ? value : `${value.label} (${value.href})`;
}

export function renderInternalMail({
  locale,
  headline,
  figures = [],
  progress,
  chart,
  tables = [],
  sections = [],
  cause,
  steps,
  closing = [],
  action,
  buttons = [],
  details = [],
}: InternalMailContent): { jsx: JSX.Element; text: string } {
  const populatedFigures = figures.filter(({ value }) => value.trim());
  const populatedDetails = details.filter(({ value }) => value.trim());
  const populatedTables = tables.filter(({ rows }) => rows.length > 0);
  const populatedSections = sections.filter(
    ({ paragraphs }) => paragraphs.length > 0,
  );
  const populatedSteps = steps?.items ?? [];
  const text = [
    headline,
    [progress?.label, ...populatedFigures.map(plainFigure)]
      .filter(Boolean)
      .join("\n"),
    cause &&
      [cause.title, cause.text, ...cause.proof.map((line) => `- ${line}`)].join(
        "\n",
      ),
    populatedSteps.length > 0 && steps?.title,
    ...populatedSteps.map(
      ({ title, text: effect, command, link, undo }, index) =>
        [
          `${index + 1}. ${title}`,
          effect,
          command,
          link && `${link.label}: ${link.href}`,
          undo,
        ]
          .filter(Boolean)
          .join("\n"),
    ),
    ...closing.map(({ title, text: next }) => [title, next].join("\n")),
    action && [action.title, action.text].filter(Boolean).join("\n"),
    buttons.map(({ label, href }) => `${label}: ${href}`).join("\n"),
    chart && [chart.title, chart.summary].join("\n"),
    ...populatedTables.map(({ title, rows, columns }) =>
      [
        title,
        ...rows.map((row) =>
          row
            .map(plainCell)
            .map(
              (value, index) =>
                value &&
                (index === 0 || !columns[index]
                  ? value
                  : `${columns[index]}: ${value}`),
            )
            .filter(Boolean)
            .join(" · "),
        ),
      ].join("\n"),
    ),
    ...populatedSections.map(({ title, paragraphs }) =>
      [title, ...paragraphs].join("\n"),
    ),
    populatedDetails.map(plainFigure).join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n");

  const chartMax = Math.max(
    1,
    ...(chart?.bars.map(({ value }) => value) ?? []),
  );
  const jsx = (
    <Html lang={htmlLang(locale)}>
      <Head>
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
        <style>{darkStyles}</style>
      </Head>
      <Preview>{headline}</Preview>
      <Body className="operator-body" style={body}>
        <Container className="operator-card" style={card}>
          <div className="operator-brand">
            <EmailLogo alt="" />
          </div>
          <h1
            style={{ fontSize: "25px", lineHeight: "1.25", margin: "0 0 16px" }}
          >
            {headline}
          </h1>
          {progress && (
            <div style={{ margin: "0 0 14px" }}>
              <div
                className="operator-panel"
                style={{ backgroundColor: "#e5edf7", borderRadius: "8px" }}
              >
                <div
                  style={{
                    width: `${Math.min(1, Math.max(0, progress.fraction)) * 100}%`,
                    height: "8px",
                    backgroundColor: "#3573d4",
                    borderRadius: "8px",
                  }}
                />
              </div>
              <div
                className="operator-muted"
                style={{ ...muted, fontSize: "13px", marginTop: "5px" }}
              >
                {progress.label}
              </div>
            </div>
          )}
          {populatedFigures.length > 0 && (
            <dl
              className="operator-panel"
              style={{
                backgroundColor: "#edf4fc",
                borderRadius: "8px",
                margin: 0,
                padding: "12px",
              }}
            >
              {populatedFigures.map(({ label, value, comparison }) => (
                <div key={`${label}:${value}`} style={{ margin: "0 0 6px" }}>
                  {label && (
                    <dt style={{ display: "inline", fontWeight: 600 }}>
                      {label}{" "}
                    </dt>
                  )}
                  <dd style={{ display: "inline", margin: 0 }}>
                    <strong>{value}</strong>
                    {comparison && (
                      <span
                        className="operator-muted"
                        style={muted}
                      >{` · ${comparison}`}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {cause && (
            <div>
              <h2 style={heading}>{cause.title}</h2>
              <p style={{ margin: 0 }}>{cause.text}</p>
              {cause.proof.length > 0 && (
                <ul
                  className="operator-muted"
                  style={{
                    ...muted,
                    fontSize: "13px",
                    margin: "6px 0 0",
                    paddingLeft: "18px",
                  }}
                >
                  {cause.proof.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {populatedSteps.length > 0 && <h2 style={heading}>{steps?.title}</h2>}
          {populatedSteps.map(
            ({ title, text: effect, command, link, undo }, index) => (
              <div
                key={title}
                className="operator-panel"
                style={{
                  backgroundColor: "#edf4fc",
                  borderRadius: "8px",
                  marginTop: "8px",
                  padding: "12px",
                }}
              >
                <div
                  style={{ fontWeight: 600 }}
                >{`${index + 1}. ${title}`}</div>
                {effect && <div>{effect}</div>}
                {command && (
                  <div
                    className="operator-command"
                    style={{
                      backgroundColor: "#ffffff",
                      borderRadius: "6px",
                      fontFamily: "ui-monospace, Menlo, Consolas, monospace",
                      fontSize: "13px",
                      marginTop: "8px",
                      overflowWrap: "anywhere",
                      padding: "8px 10px",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {command}
                  </div>
                )}
                {link && (
                  <a
                    className="operator-link"
                    href={link.href}
                    style={{
                      color: "#174e9e",
                      display: "inline-block",
                      fontWeight: 600,
                      marginTop: "8px",
                    }}
                  >
                    {link.label}
                  </a>
                )}
                {undo && (
                  <div
                    className="operator-muted"
                    style={{
                      color: "#4b5d78",
                      fontSize: "13px",
                      marginTop: "8px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {undo}
                  </div>
                )}
              </div>
            ),
          )}
          {closing.map(({ title, text: next }) => (
            <p key={title} style={{ margin: "14px 0 0" }}>
              <strong>{title}</strong>
              <br />
              {next}
            </p>
          ))}
          {action && (
            <div
              className="operator-panel"
              style={{
                backgroundColor: "#edf4fc",
                borderRadius: "8px",
                marginTop: "20px",
                padding: "12px",
              }}
            >
              {action.title && (
                <h2 style={{ ...heading, margin: "0 0 4px" }}>
                  {action.title}
                </h2>
              )}
              {action.text && <p style={{ margin: 0 }}>{action.text}</p>}
            </div>
          )}
          {buttons.map(({ label, href }) => (
            <Button
              key={href}
              href={href}
              style={{
                backgroundColor: "#174e9e",
                color: "#ffffff",
                borderRadius: "7px",
                fontWeight: 600,
                margin: "12px 8px 0 0",
                padding: "9px 13px",
              }}
            >
              {label}
            </Button>
          ))}
          {chart && (
            <div>
              <h2 style={heading}>{chart.title}</h2>
              <table
                role="presentation"
                style={{
                  width: "100%",
                  tableLayout: "fixed",
                  borderSpacing: "2px 0",
                }}
              >
                <tbody>
                  <tr>
                    {chart.bars.map(({ value, description }, index) => (
                      <td
                        key={index}
                        aria-label={description}
                        title={description}
                        style={{ verticalAlign: "bottom", padding: 0 }}
                      >
                        <div
                          style={{
                            height: `${value > 0 ? Math.max(2, Math.round((68 * value) / chartMax)) : 1}px`,
                            backgroundColor: value > 0 ? "#3573d4" : "#8093ac",
                            borderRadius: "2px 2px 0 0",
                          }}
                        />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    {chart.bars.map(({ label }, index) => (
                      <td
                        key={index}
                        className="operator-muted"
                        style={{
                          ...muted,
                          fontSize: "11px",
                          whiteSpace: "nowrap",
                          padding: 0,
                        }}
                      >
                        {label}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
              <p
                className="operator-muted"
                style={{ ...muted, fontSize: "13px", margin: "8px 0 0" }}
              >
                {chart.summary}
              </p>
            </div>
          )}
          {populatedTables.map(({ title, columns, rows }) => (
            <div key={title}>
              <h2 style={heading}>{title}</h2>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                }}
              >
                {columns.length > 0 && (
                  <thead>
                    <tr>
                      {columns.map((column, index) => (
                        <th key={index} scope="col" style={cell}>
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={index}>
                      {row.map((value, column) => (
                        <td key={column} style={cell}>
                          {typeof value === "string" ? (
                            value
                          ) : (
                            <a
                              className="operator-link"
                              href={value.href}
                              style={{ color: "#174e9e" }}
                            >
                              {value.label}
                            </a>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          {populatedSections.map(({ title, paragraphs }) => (
            <div key={title}>
              {title && <h2 style={heading}>{title}</h2>}
              {paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  style={{ margin: "0 0 8px", whiteSpace: "pre-line" }}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
          {populatedDetails.length > 0 && (
            <dl
              className="operator-muted"
              style={{ ...muted, fontSize: "12px", margin: "20px 0 0" }}
            >
              {populatedDetails.map(({ label, value, comparison }) => (
                <div key={`${label}:${value}`}>
                  {label && (
                    <dt style={{ display: "inline", fontWeight: 600 }}>
                      {label}{" "}
                    </dt>
                  )}
                  <dd style={{ display: "inline", margin: 0 }}>
                    {value}
                    {comparison && ` · ${comparison}`}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </Body>
    </Html>
  );
  return { text, jsx };
}
