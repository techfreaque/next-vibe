/**
 * How a command and its result travel through a persistent shell.
 *
 * A terminal shows what is typed into it, so the marks around the output are
 * typed in two halves and only the shell prints them whole. The command itself
 * travels encoded: quotes, tabs and very long lines arrive as they were
 * written, and a syntax error stays inside the command.
 */

const MARK = "__VIBE_";
const LINE_LENGTH = 76;

/** Named by the mark a local terminal prints when its shell is gone. */
export const SHELL_ID = "SHELL";

export interface TerminalResult {
  output: string;
  /** Null while the command runs. */
  end: { exitCode: number; cwd: string } | null;
  /** The start was pushed out of the buffer: only the last part is here. */
  startMissing: boolean;
}

function quote(value: string): string {
  return `'${value.replaceAll("'", String.raw`'\''`)}'`;
}

/** The shell line that reports the last exit code and the folder. */
export function endLine(id: string): string {
  return String.raw`printf '\n%s%s:%s:%s:__\n' ${MARK} END_${id} "$?" "$PWD"`;
}

/** What to type so that the shell runs the command and reports its result. */
export function commandInput(
  id: string,
  command: string,
  workingDir: string | undefined,
): string {
  const encoded = Buffer.from(command, "utf8")
    .toString("base64")
    .replaceAll(new RegExp(`.{${LINE_LENGTH}}`, "g"), "$&\n");
  const steps = [
    ...(workingDir ? [`cd ${quote(workingDir)}`] : []),
    `__vibe_command=$(printf %s '${encoded}' | base64 -d)`,
    `eval "$__vibe_command"`,
  ];
  const begin = String.raw`printf '%s%s\n' ${MARK} BEGIN_${id}`;
  // The leading space keeps it out of most shell histories.
  return ` ${begin}; ${steps.join(" && ")}; ${endLine(id)}\n`;
}

/** Reads the result of a command from everything the terminal printed. */
export function readResult(id: string, printed: string): TerminalResult {
  const begin = `${MARK}BEGIN_${id}`;
  const beginAt = printed.indexOf(begin);
  const body =
    beginAt === -1
      ? printed
      : printed.slice(beginAt + begin.length).replace(/^\r?\n/, "");
  const end = new RegExp(`\\r?\\n${MARK}END_${id}:(\\d+):(.*?):__`).exec(body);
  return {
    output: end ? body.slice(0, end.index) : body,
    end: end ? { exitCode: Number(end[1]), cwd: end[2] ?? "" } : null,
    startMissing: beginAt === -1,
  };
}
