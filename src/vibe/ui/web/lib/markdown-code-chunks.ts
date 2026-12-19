/**
 * Line-aligned chunks of a large code block. The markdown CodeBlock
 * highlights blocks over its single-pass limit chunk by chunk with continuous
 * line numbers (prod 2026-12-19 T-158).
 */

/** One line-aligned slice of a code block and the number of its first line. */
export interface CodeChunk {
  startLine: number;
  text: string;
}

/**
 * Split code at line ends into chunks of at most `maxChars` (a single longer
 * line is a chunk of its own). Joining the texts with "\n" gives the code back.
 */
export function splitCodeChunks(code: string, maxChars: number): CodeChunk[] {
  const lines = code.split("\n");
  const chunks: CodeChunk[] = [];
  let current: string[] = [];
  let currentChars = 0;
  let startLine = 1;
  for (const [index, line] of lines.entries()) {
    if (current.length > 0 && currentChars + line.length + 1 > maxChars) {
      chunks.push({ startLine, text: current.join("\n") });
      startLine = index + 1;
      current = [];
      currentChars = 0;
    }
    current.push(line);
    currentChars += line.length + 1;
  }
  chunks.push({ startLine, text: current.join("\n") });
  return chunks;
}
