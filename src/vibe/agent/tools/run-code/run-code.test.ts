/**
 * run_code end to end: the sandbox is isolated (no network, no host files,
 * no JS escape, no environment), files round-trip between Python and the
 * Cortex (xlsx, docx, pdf as stored files; csv as text), an uploaded xlsx is
 * readable, fetch save-as-file downloads raw files from a local server
 * (through the save lane directly: the endpoint schema refuses local URLs),
 * a run writes a usage row, other people's files stay unreachable and an
 * incognito run keeps its files lead-owned and out of the Cortex.
 */

import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, symlink } from "node:fs/promises";
import { constants, getPriority, homedir } from "node:os";
import { join } from "node:path";

import { and, eq, inArray, or } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import { workspaceBinaryPointer } from "../../cortex/_shared/workspace-files";
import { cortexNodes } from "../../cortex/db";
import { enqueueBilledEmbedding } from "../../cortex/embeddings/auto-embed";
import fetchDefinition from "../fetch-url-content/definition";
import { scopedTranslation as fetchTranslation } from "../fetch-url-content/i18n";
import { FetchUrlSaveRepository } from "../fetch-url-content/save-file";
import { RUN_CODE_ALIAS, RUN_CODE_CAPACITY, RUN_CODE_LIMITS } from "./constants";
import { extractCortexPathLiterals } from "./cortex-mount";
import runCodeDefinition from "./definition";
import { runCodeOvertimeCredits } from "./repository";
import { preparePackages } from "./sandbox/packages";
import { runInSandbox, shutdownSandboxPool } from "./sandbox/pool";

const logger = createEndpointLogger(false, defaultLocale);
const headless = (): ReturnType<typeof makeHeadlessContext> =>
  makeHeadlessContext(undefined, undefined, "UTC");

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

describe("run_code sandbox isolation", () => {
  afterAll(() => {
    shutdownSandboxPool();
  });

  it("says when the program itself starts, once, before its result", async () => {
    let starts = 0;
    const outcome = await runInSandbox(
      {
        code: "print(1)",
        cwd: "/work",
        files: [],
        writableRoots: [],
        onCodeStart: () => {
          starts++;
        },
      },
      logger,
    );
    expect(outcome).toMatchObject({ ok: true, result: { stdout: "1" } });
    expect(starts).toBe(1);
  }, 35_000);

  it("loads SciPy on demand alongside NumPy and Pillow", async () => {
    const outcome = await runInSandbox(
      {
        code: [
          "from PIL import Image",
          "import numpy as np",
          "from scipy.ndimage import maximum_filter",
          'pixels = np.asarray(Image.new("L", (2, 2), 7))',
          "print(maximum_filter(pixels, size=2).tolist())",
        ].join("\n"),
        cwd: "/work",
        files: [],
        writableRoots: [],
      },
      logger,
    );
    expect(outcome).toMatchObject({
      ok: true,
      result: { ok: true, stdout: "[[7, 7], [7, 7]]" },
    });
  }, 35_000);

  it("loads the packages a mounted helper file imports, also through another one (prod IggRodsw)", async () => {
    const file = (path: string, source: string): { path: string; bytes: Buffer } => ({
      path,
      bytes: Buffer.from(source),
    });
    const outcome = await runInSandbox(
      {
        code: [
          "import sys",
          'sys.path.insert(0, "/documents")',
          "import seal",
          'print(seal.pages(), "lxml" in sys.modules)',
        ].join("\n"),
        cwd: "/work",
        files: [
          file("/documents/seal.py", "import paper\ndef pages():\n    return paper.sealed()"),
          file(
            "/documents/paper.py",
            [
              "import io, pypdf, cryptography",
              "def sealed():",
              "    writer = pypdf.PdfWriter()",
              "    writer.add_blank_page(72, 72)",
              '    writer.encrypt("fixture", algorithm="AES-256")',
              "    data = io.BytesIO()",
              "    writer.write(data)",
              '    return len(pypdf.PdfReader(data, password="fixture").pages)',
            ].join("\n"),
          ),
          file("/documents/unused.py", "import lxml"),
        ],
        writableRoots: [],
      },
      logger,
    );
    expect(outcome).toMatchObject({
      ok: true,
      result: { ok: true, error: null, stdout: "1 False" },
    });
  }, 35_000);

  it("decrypts AES through Crypto (prod QO6FV-rK)", async () => {
    const outcome = await runInSandbox(
      {
        code: [
          "import base64, json",
          "from Crypto.Cipher import AES",
          "key = bytes(16)",
          'sealed, tag = AES.new(key, AES.MODE_GCM, nonce=bytes(12)).encrypt_and_digest(json.dumps({"a": 1}).encode())',
          "plain = AES.new(key, AES.MODE_GCM, nonce=bytes(12)).decrypt_and_verify(sealed, tag)",
          "print(base64.b64encode(plain).decode())",
        ].join("\n"),
        cwd: "/work",
        files: [],
        writableRoots: [],
      },
      logger,
    );
    expect(outcome).toMatchObject({
      ok: true,
      result: { ok: true, error: null, stdout: "eyJhIjogMX0=" },
    });
  }, 35_000);

  it("writes a PDF with a table and Polish letters through reportlab (prod gQs0aIKW)", async () => {
    const outcome = await runInSandbox(
      {
        code: [
          "import io, os, matplotlib, pypdf",
          "from reportlab.lib.pagesizes import A4",
          "from reportlab.lib.styles import ParagraphStyle",
          "from reportlab.pdfbase import pdfmetrics",
          "from reportlab.pdfbase.ttfonts import TTFont",
          "from reportlab.platypus import Paragraph, SimpleDocTemplate, Table",
          'font = os.path.join(matplotlib.get_data_path(), "fonts/ttf/DejaVuSans.ttf")',
          'pdfmetrics.registerFont(TTFont("DejaVuSans", font))',
          "data = io.BytesIO()",
          "SimpleDocTemplate(data, pagesize=A4).build([",
          '    Paragraph("Zażółć gęślą jaźń", ParagraphStyle("body", fontName="DejaVuSans")),',
          '    Table([["Item", "Price"], ["Tea", "4"]]),',
          "])",
          "print(pypdf.PdfReader(data).pages[0].extract_text())",
        ].join("\n"),
        cwd: "/work",
        files: [],
        writableRoots: [],
      },
      logger,
    );
    expect(outcome).toMatchObject({ ok: true, result: { ok: true } });
    const text = outcome.ok ? outcome.result.stdout : "";
    expect(text).toContain("Zażółć gęślą jaźń");
    expect(text).toContain("Price");
  }, 35_000);

  it("says that a long printout has a gap, not the file (T-285)", async () => {
    const outcome = await runInSandbox(
      {
        code: 'for i in range(1000):\n    print(f"{i:04d}" + "x" * 45)',
        cwd: "/work",
        files: [],
        writableRoots: [],
      },
      logger,
    );
    const lines = outcome.ok ? outcome.result.stdout.split("\n") : [];
    const gap = lines.findIndex((line) => line.startsWith("[..."));
    // Every line is 49 characters and its line break.
    const missing = 1000 - (lines.length - 1);
    expect(missing).toBeGreaterThan(0);
    expect(lines[gap]).toBe(
      `[... ${missing * 50} characters of this printout left out here. Files are not affected. ...]`,
    );
    expect(lines[0]?.slice(0, 5)).toBe("0000x");
    expect(lines.at(-1)?.slice(0, 5)).toBe("0999x");
  }, 35_000);

  it("marks no gap while the whole printout fits (T-285)", async () => {
    const outcome = await runInSandbox(
      {
        code: 'for i in range(300):\n    print(f"{i:04d}" + "x" * 45)',
        cwd: "/work",
        files: [],
        writableRoots: [],
      },
      logger,
    );
    const lines = Array.from(
      { length: 300 },
      (_, line) => `${String(line).padStart(4, "0")}${"x".repeat(45)}`,
    );
    expect(outcome).toMatchObject({
      ok: true,
      result: { stdout: lines.join("\n"), stdoutTruncated: false },
    });
  }, 35_000);

  it("has no network, no host files, no JS globals and no environment", async () => {
    const hostPaths = [
      "/etc/passwd",
      "/proc/self/environ",
      join(homedir(), ".profile"),
      join(process.cwd(), ".env"),
      join(process.cwd(), "package.json"),
    ];
    const outcome = await runInSandbox(
      {
        code: `
import os, sys, socket, urllib.request
checks = {}
try:
    urllib.request.urlopen("http://example.com", timeout=3)
    checks["urllib"] = "OPEN"
except Exception as e:
    checks["urllib"] = "blocked"
try:
    socket.create_connection(("1.1.1.1", 80), timeout=3)
    checks["socket"] = "OPEN"
except Exception:
    checks["socket"] = "blocked"
try:
    from pyodide.http import pyfetch
    import asyncio
    await pyfetch("http://example.com")
    checks["pyfetch"] = "OPEN"
except Exception:
    checks["pyfetch"] = "blocked"
for path in ${JSON.stringify(hostPaths)}:
    try:
        open(path).read()
        checks[path] = "OPEN"
    except Exception:
        checks[path] = "blocked"
import js
exposed = [n for n in ["process", "require", "fetch", "globalThis", "Bun", "eval", "Function", "WebSocket"] if hasattr(js, n)]
checks["js"] = "empty" if not exposed else "EXPOSED " + ",".join(exposed)
try:
    import pyodide_js
    checks["pyodide_js"] = "OPEN"
except Exception:
    checks["pyodide_js"] = "blocked"
try:
    from pyodide.ffi import to_js
    to_js({}).constructor.constructor("return 1")()
    checks["function"] = "OPEN"
except Exception:
    checks["function"] = "blocked"
try:
    from pyodide.code import run_js
    run_js("1")
    checks["run_js"] = "OPEN"
except Exception:
    checks["run_js"] = "blocked"
checks["env"] = sorted(os.environ.keys())
print(checks)
`,
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(outcome.ok, outcome.ok ? "" : outcome.detail).toBe(true);
    if (!outcome.ok) {
      return;
    }
    expect(outcome.result.error).toBeNull();
    const printed = outcome.result.stdout;
    expect(printed).not.toContain("OPEN");
    expect(printed).not.toContain("EXPOSED");
    expect(printed).toContain("'js': 'empty'");
    expect(printed).toContain("'env': ['HOME', 'MPLBACKEND', 'TZ']");
  }, 120_000);

  it("answers input() with end of file instead of waiting to the wall limit (prod nqkr6-keFEX14kHj)", async () => {
    const outcome = await runInSandbox(
      {
        code: "import sys\ntry:\n    input('name? ')\nexcept EOFError:\n    print('eof')\nprint(repr(sys.stdin.read()))",
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(outcome.ok, outcome.ok ? "" : outcome.detail).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.error).toBeNull();
      expect(outcome.result.stdout).toContain("eof");
      expect(outcome.result.stdout).toContain("''");
      expect(outcome.wallMs).toBeLessThan(10_000);
    }
  }, 60_000);

  it("answers a server socket and a shell command instead of losing the run (prod EOJb9jB9, gI7tmy3M)", async () => {
    const outcome = await runInSandbox(
      {
        code: `
import os, socket, subprocess
from http.server import BaseHTTPRequestHandler, HTTPServer
print("kept")
s = socket.socket()
s.bind(("127.0.0.1", 8000))
for name, call in {
    "listen": lambda: s.listen(1),
    "http": lambda: HTTPServer(("", 8001), BaseHTTPRequestHandler),
    "subprocess": lambda: subprocess.run(["ls"]),
}.items():
    try:
        call()
        print(name, "OPEN")
    except OSError:
        print(name, "refused")
print("system", os.waitstatus_to_exitcode(os.system("ls")))
`,
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.error).toBeNull();
      expect(outcome.result.stdout).toBe(
        "kept\nlisten refused\nhttp refused\nsubprocess refused\nsystem 127",
      );
      expect(outcome.result.stderr).toContain("has no shell");
    }
  }, 60_000);

  it("runs a Python script that subprocess.run names, without a process (prod gYwTReZF)", async () => {
    const outcome = await runInSandbox(
      {
        code: `
import os, subprocess, sys
os.makedirs("/tmp/tool")
open("/tmp/tool/helper.py", "w").write("WORD = 'first'")
open("/tmp/tool/main.py", "w").write(
    "import os, sys, helper\\nprint(helper.WORD, sys.argv[1], os.environ.get('MARK'), sys.stdin.read())\\n"
    "print('warn', file=sys.stderr)\\nsys.exit(int(sys.argv[2]))"
)
def child(code, **kwargs):
    return subprocess.run([sys.executable, "/tmp/tool/main.py", "arg", code], **kwargs)
done = child("0", capture_output=True, text=True, env={"MARK": "m"}, input="in")
print(done.returncode, repr(done.stdout), repr(done.stderr))
open("/tmp/tool/helper.py", "w").write("WORD = 'second one'")
merged = child("3", stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
print(merged.returncode, merged.stdout, merged.stderr)
try:
    child("2", capture_output=True, check=True)
except subprocess.CalledProcessError as error:
    print("check", error.returncode)
print(subprocess.check_output(["python3", "-c", "print(1 + 1)"]))
failed = subprocess.run(["python", "-c", "1/0"], capture_output=True, text=True)
print(failed.returncode, failed.stderr.splitlines()[-1])
print("MARK" in os.environ, "helper" in sys.modules, sys.argv[:1] != ["/tmp/tool/main.py"])
child("0")
`,
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(outcome.ok, outcome.ok ? "" : outcome.detail).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.error).toBeNull();
      expect(outcome.result.stdout).toBe(
        [
          "0 'first arg m in\\n' 'warn\\n'",
          "3 b'second one arg None \\nwarn\\n' None",
          "check 2",
          "b'2\\n'",
          "1 ZeroDivisionError: division by zero",
          "False False True",
          "second one arg None ",
        ].join("\n"),
      );
      expect(outcome.result.stderr).toBe("warn");
    }
  }, 60_000);

  it("keeps a missing module of a child script a gap of the run", async () => {
    const outcome = await runInSandbox(
      {
        code: 'import subprocess, sys\nsubprocess.run([sys.executable, "-c", "import tkinter"], capture_output=True)',
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.error).toContain("ModuleNotFoundError");
    }
  }, 60_000);

  it("returns a Python error as a result, not a failure", async () => {
    const outcome = await runInSandbox(
      { code: "1/0", cwd: "/work", files: [], writableRoots: ["/documents"] },
      logger,
    );
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.ok).toBe(false);
      expect(outcome.result.error).toContain("ZeroDivisionError");
    }
  }, 120_000);

  it("keeps stdout and files from a program that calls sys.exit(0)", async () => {
    const outcome = await runInSandbox(
      {
        code: [
          "import sys",
          "from pathlib import Path",
          "Path('/documents/done.txt').write_text('done')",
          "print('finished')",
          "sys.exit(0)",
        ].join("\n"),
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.result.ok).toBe(true);
      expect(outcome.result.error).toBeNull();
      expect(outcome.result.stdout).toContain("finished");
      expect(outcome.result.files).toMatchObject([
        {
          path: "/documents/done.txt",
          bytes: Buffer.from("done"),
        },
      ]);
    }
  }, 60_000);

  it("returns nonzero exits in the program and a separate asyncio task as Python errors", async () => {
    const programs = [
      "import asyncio, sys\nawait asyncio.sleep(0)\nsys.exit(3)",
      "import asyncio, sys\nasync def main():\n    sys.exit(3)\nawait asyncio.create_task(main())",
    ];
    for (const code of programs) {
      const outcome = await runInSandbox(
        { code, cwd: "/work", files: [], writableRoots: ["/documents"] },
        logger,
      );
      expect(outcome.ok).toBe(true);
      if (outcome.ok) {
        expect(outcome.result.ok).toBe(false);
        expect(outcome.result.error).toContain("SystemExit: 3");
      }
    }

    const escapedError = await runInSandbox(
      {
        code: [
          "import asyncio",
          "async def boom():",
          "    raise RuntimeError('background task boom')",
          "task = asyncio.create_task(boom())",
          "await asyncio.sleep(0)",
          "await task",
        ].join("\n"),
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(escapedError.ok).toBe(true);
    if (escapedError.ok) {
      expect(escapedError.result.ok).toBe(false);
      expect(escapedError.result.error).toContain(
        "RuntimeError: background task boom",
      );
    }
  }, 60_000);

  it("writes byte-identical xlsx files under a fixture run's fixed clock", async () => {
    // openpyxl stamps created/modified into docProps/core.xml; with the real
    // clock the compressed size drifted (5309/5310/5311 bytes) and the
    // content-addressed embedding recording of the file missed on replay.
    const fixedClockMs = Date.UTC(2026, 0, 1);
    const writeXlsx = async (): Promise<string> => {
      const outcome = await runInSandbox(
        {
          code: [
            "import time, pandas as pd",
            'pd.DataFrame({"state": ["Lagos", "Kano"], "shops": [2, 1]}).to_excel("/documents/t.xlsx", index=False)',
            "print(time.time())",
          ].join("\n"),
          cwd: "/work",
          files: [],
          writableRoots: ["/documents"],
          fixedClockMs,
        },
        logger,
      );
      expect(outcome.ok).toBe(true);
      if (!outcome.ok) {
        return "";
      }
      expect(outcome.result.stdout.trim()).toBe(`${fixedClockMs / 1000}.0`);
      const [file] = outcome.result.files;
      expect(file?.path).toBe("/documents/t.xlsx");
      return file?.bytes.toString("base64") ?? "";
    };
    const first = await writeXlsx();
    // Cross a second boundary: the core.xml stamp has second resolution.
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 1_100);
    });
    const second = await writeXlsx();
    expect(first.length).toBeGreaterThan(0);
    expect(second).toBe(first);
  }, 120_000);

  it("stops a run past the memory limit", async () => {
    const outcome = await runInSandbox(
      {
        code: "chunks = [bytearray(100 * 1024 * 1024) for _ in range(40)]",
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.kind).toBe("memory-limit");
    }
  }, 120_000);

  it("finds Cortex path literals in code", () => {
    expect(
      extractCortexPathLiterals(
        'pd.read_csv("/documents/data/a.csv"); open(\'/uploads/documents/x-0b6e8f2a-4c1d-4e9f-8a7b-3c5d7e9f1a2b/s-xlsx.md\'); "/etc/passwd"',
      ).toSorted(),
    ).toEqual([
      "/documents/data/a.csv",
      "/uploads/documents/x-0b6e8f2a-4c1d-4e9f-8a7b-3c5d7e9f1a2b/s-xlsx.md",
    ]);
  });

  it("bills only CPU time past the included seconds", () => {
    expect(runCodeOvertimeCredits(5)).toBe(0);
    expect(runCodeOvertimeCredits(20)).toBe(0);
    expect(runCodeOvertimeCredits(70)).toBe(1);
  });

  it("queues runs past the server's capacity and runs them in order", async () => {
    expect(RUN_CODE_CAPACITY.concurrentRuns).toBe(1);
    const positions: number[] = [];
    const run = (label: string): ReturnType<typeof runInSandbox> =>
      runInSandbox(
        {
          code: `import time\ntime.sleep(1)\nprint("${label}")`,
          cwd: "/work",
          files: [],
          writableRoots: ["/documents"],
        },
        logger,
        (position) => positions.push(position),
      );
    const [first, second] = await Promise.all([run("first"), run("second")]);
    expect(positions).toEqual([1]);
    expect(first.ok && first.result.stdout).toBe("first");
    expect(second.ok && second.result.stdout).toBe("second");
    expect(second.timing.slotWaitMs).toBeGreaterThan(0);
    expect(second.timing).toMatchObject({
      assetsMs: expect.any(Number),
      bootMs: expect.any(Number),
    });
  }, 120_000);

  it("boots an interpreter for every waiting run instead of one after the other", async () => {
    const run = (): ReturnType<typeof runInSandbox> =>
      runInSandbox(
        {
          code: 'print("short")',
          cwd: "/work",
          files: [],
          writableRoots: ["/documents"],
        },
        logger,
      );
    const outcomes = await Promise.all([run(), run(), run()]);
    expect(outcomes.every((outcome) => outcome.ok)).toBe(true);
    // The waiting runs find interpreters that booted together with the first
    // one (prod 2026-12-27: each paid its own 4.4 s boot).
    const boots = outcomes.map(({ timing }) => timing.bootMs ?? 0);
    const longest = Math.max(...boots);
    expect(boots[2]).toBeLessThan(longest / 2);
  }, 120_000);

  it("computes at a lower priority than the server", async () => {
    const run = runInSandbox(
      {
        code: 'print("short")',
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    const sandboxPriorities = async (): Promise<number[]> => {
      const found: number[] = [];
      for (const task of await readdir("/proc/self/task")) {
        const pids = await readFile(`/proc/self/task/${task}/children`, "utf8");
        for (const pid of pids.split(" ").filter(Boolean)) {
          // Another child may end between the list and this line.
          try {
            const command = await readFile(`/proc/${pid}/cmdline`, "utf8");
            if (command.includes("pyodide")) {
              found.push(getPriority(Number(pid)));
            }
          } catch {
            continue;
          }
        }
      }
      return found;
    };
    const priorities = await sandboxPriorities();
    expect((await run).ok).toBe(true);
    const seen = [...priorities, ...(await sandboxPriorities())];
    expect(seen.length).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(
      new Set([constants.priority.PRIORITY_BELOW_NORMAL]),
    );
  }, 60_000);

  it("stops a running run when its caller leaves and frees the slot", async () => {
    const caller = new AbortController();
    const started = Date.now();
    const leaving = runInSandbox(
      {
        code: "import time\ntime.sleep(60)",
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
      undefined,
      caller.signal,
    );
    await new Promise((resolve) => setTimeout(resolve, 2_000));
    caller.abort();
    const outcome = await leaving;
    expect(outcome.ok).toBe(false);
    expect(!outcome.ok && outcome.kind).toBe("cancelled");
    expect(Date.now() - started).toBeLessThan(15_000);
    // The only slot is free again: the next run starts without a queue.
    const positions: number[] = [];
    const next = await runInSandbox(
      {
        code: 'print("next")',
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
      (position) => positions.push(position),
    );
    expect(positions).toEqual([]);
    expect(next.ok && next.result.stdout).toBe("next");
  }, 120_000);

  it("ends a direct HTTP call at its answer deadline, before the server drops the connection", async () => {
    // How long the sandbox needs to reach the code depends on the machine, so
    // the deadline grows until a run gets there. Every run ends at its own.
    let phase: string | null | undefined;
    for (let seconds = 6; phase !== "code" && seconds <= 96; seconds *= 2) {
      const answerBy = Date.now() + seconds * 1000;
      const outcome = await runInSandbox(
        {
          code: 'import time\nprint("step 1")\ntime.sleep(280)',
          cwd: "/work",
          files: [],
          writableRoots: ["/documents"],
          answerBy,
        },
        logger,
      );
      expect(!outcome.ok && outcome.kind).toBe("wall-limit");
      // Timers may fire a millisecond early.
      expect(Date.now()).toBeGreaterThanOrEqual(answerBy - 5);
      if (!outcome.ok) {
        phase = outcome.runnerPhase;
        if (phase === "code") {
          expect(outcome.printedTail).toBe("step 1\n");
          const { files, packages, code, collect } =
            outcome.cpuAtPhaseStartMs ?? {};
          expect(files).toBeGreaterThanOrEqual(0);
          expect(packages).toBeGreaterThanOrEqual(files ?? Infinity);
          expect(code).toBeGreaterThanOrEqual(packages ?? Infinity);
          expect(collect).toBeUndefined();
        }
      }
    }
    expect(phase).toBe("code");
  }, 240_000);

  it("expires a queued direct HTTP call without waiting for the active run", async () => {
    const caller = new AbortController();
    const busy = runInSandbox(
      {
        code: "import time\ntime.sleep(60)",
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
      undefined,
      caller.signal,
    );
    const positions: number[] = [];
    const answerBy = Date.now() + 2_000;
    const waiting = runInSandbox(
      {
        code: 'print("must not run")',
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
        answerBy,
      },
      logger,
      (position) => positions.push(position),
    );
    // Bound the old behavior while letting both processes clean up.
    let safetyTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      const outcome = await Promise.race([
        waiting,
        new Promise<null>((resolve) => {
          safetyTimer = setTimeout(() => resolve(null), 8_000);
        }),
      ]);
      expect(positions).toEqual([1]);
      expect(outcome).toMatchObject({
        ok: false,
        kind: "wall-limit",
        cpuSeconds: 0,
        timing: { slotWaitMs: expect.any(Number) },
      });
    } finally {
      clearTimeout(safetyTimer);
      caller.abort();
      await Promise.all([busy, waiting]);
    }
    const next = await runInSandbox(
      {
        code: 'print("next")',
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
      (position) => positions.push(position),
    );
    expect(positions).toEqual([1]);
    expect(next.ok && next.result.stdout).toBe("next");
  }, 35_000);

  it("drops a queued run whose caller leaves, without taking a slot", async () => {
    const busy = runInSandbox(
      {
        code: 'import time\ntime.sleep(3)\nprint("busy")',
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    await new Promise((resolve) => setTimeout(resolve, 200));
    const caller = new AbortController();
    const positions: number[] = [];
    const queued = runInSandbox(
      {
        code: 'print("never")',
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
      (position) => positions.push(position),
      caller.signal,
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    caller.abort();
    const dropped = await queued;
    expect(positions).toEqual([1]);
    expect(!dropped.ok && dropped.kind).toBe("cancelled");
    expect(!dropped.ok && dropped.cpuSeconds).toBe(0);
    const done = await busy;
    expect(done.ok && done.result.stdout).toBe("busy");
  }, 120_000);

  it("never downloads packages where downloads are off (prod servers)", async () => {
    const root = join(
      process.cwd(),
      ".tmp",
      `run-code-bake-${crypto.randomUUID()}`,
    );
    await mkdir(root, { recursive: true });
    await symlink(
      join(process.cwd(), "node_modules"),
      join(root, "node_modules"),
    );
    try {
      const missing = await preparePackages({ root, allowDownload: false });
      expect(missing.ok).toBe(false);
      if (!missing.ok) {
        expect(missing.reason).toContain("bake-packages.ts");
      }
      // The dev copy is complete, so a server with baked wheels starts.
      const baked = await preparePackages({
        root: process.cwd(),
        allowDownload: false,
      });
      expect(baked.ok).toBe(true);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("streams multi-chunk input and output files without stalling the event loop", async () => {
    const inputSize = 1_500_000;
    const outputBlockBytes = 1024 * 1024;
    const outputBlocks = RUN_CODE_LIMITS.outputFileBytes / outputBlockBytes - 1;
    const outputTailBytes = outputBlockBytes - 1;
    const outputSize = outputBlocks * outputBlockBytes + outputTailBytes;
    const inputBytes = new Uint8Array(inputSize);
    for (let i = 0; i < inputSize; i++) {
      inputBytes[i] = (i * 31 + 17) & 0xff;
    }
    const emptyBytes = new Uint8Array(0);
    const expectedInputHash = createHash("sha256")
      .update(inputBytes)
      .digest("hex");

    let maxLagMs = 0;
    let lastTick = performance.now();
    let lastCpu = process.cpuUsage();
    const ticker = setInterval(() => {
      const now = performance.now();
      const { user, system } = process.cpuUsage(lastCpu);
      // A late tick while this process had no processor is the machine's load, not a stall.
      const lag = Math.min(now - lastTick - 20, (user + system) / 1000);
      if (lag > maxLagMs) {
        maxLagMs = lag;
      }
      lastTick = now;
      lastCpu = process.cpuUsage();
    }, 20);

    let outcome: Awaited<ReturnType<typeof runInSandbox>>;
    try {
      outcome = await runInSandbox(
        {
          code: `
import hashlib
data = open("/documents/large.bin", "rb").read()
empty = open("/documents/empty.bin", "rb").read()
print(len(data), hashlib.sha256(data).hexdigest(), len(empty))
block = bytes(range(256)) * ${outputBlockBytes / 256}
for name in ("out.bin", "out-second.bin"):
    with open("/documents/" + name, "wb") as file:
        for _ in range(${outputBlocks}):
            file.write(block)
        file.write(block[:${outputTailBytes}])
open("/documents/out-empty.bin", "wb").write(b"")
open("/documents/overflow.bin", "wb").write(b"123")
`,
          cwd: "/work",
          files: [
            { path: "/documents/large.bin", bytes: inputBytes },
            { path: "/documents/empty.bin", bytes: emptyBytes },
            { path: "/documents/out-second.bin", bytes: emptyBytes },
          ],
          writableRoots: ["/documents"],
        },
        logger,
      );
    } finally {
      clearInterval(ticker);
    }

    expect(outcome.ok).toBe(true);
    if (!outcome.ok) {
      return;
    }
    expect(outcome.result.error).toBeNull();
    expect(outcome.result.stdout.trim()).toBe(
      `${String(inputSize)} ${expectedInputHash} 0`,
    );
    expect(maxLagMs).toBeLessThan(250);

    const expectedBlock = Buffer.alloc(outputBlockBytes);
    for (let i = 0; i < expectedBlock.length; i++) {
      expectedBlock[i] = i & 0xff;
    }
    const expectedHash = createHash("sha256");
    for (let i = 0; i < outputBlocks; i++) {
      expectedHash.update(expectedBlock);
    }
    const expectedDigest = expectedHash
      .update(expectedBlock.subarray(0, outputTailBytes))
      .digest("hex");
    for (const path of ["/documents/out.bin", "/documents/out-second.bin"]) {
      const file = outcome.result.files.find((output) => output.path === path);
      expect(file?.created).toBe(path === "/documents/out.bin");
      expect(file?.bytes.byteLength).toBe(outputSize);
      if (file) {
        expect(createHash("sha256").update(file.bytes).digest("hex")).toBe(
          expectedDigest,
        );
      }
    }
    const outEmpty = outcome.result.files.find(
      (f) => f.path === "/documents/out-empty.bin",
    );
    expect(outEmpty?.bytes.byteLength).toBe(0);
    expect(outEmpty?.created).toBe(true);
    expect(outcome.result.skipped).toEqual([
      { path: "/documents/overflow.bin", size: 3, reason: "total-too-large" },
    ]);
  }, 120_000);
});

describe("run_code with Cortex", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const stored: { fileId: string; threadId: string }[] = [];
  let ownXlsxUrl = "";
  let strangerFileUrl = "";
  let server: ReturnType<typeof Bun.serve> | undefined;

  beforeAll(async () => {
    owner = await createE2ECreditUser("run-code-owner", 100);
    stranger = await createE2ECreditUser("run-code-stranger", 100);

    // An "uploaded" spreadsheet: a chat attachment stored for the owner.
    const made = await runInSandbox(
      {
        code: `
import pandas as pd
pd.DataFrame({"shop": ["Ade Mart", "Bola Stores"], "state": ["Lagos", "Oyo"]}).to_excel("/documents/upload.xlsx", index=False)
`,
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    expect(made.ok).toBe(true);
    const built = made.ok ? made.result.files[0] : undefined;
    expect(built).toBeDefined();
    const xlsx = built?.bytes ?? Buffer.alloc(0);
    const chatThreadId = crypto.randomUUID();
    const upload = await getStorageAdapter().uploadFile(xlsx, {
      filename: "shops.xlsx",
      mimeType: XLSX_MIME,
      threadId: chatThreadId,
      userId: owner.user.id,
    });
    ownXlsxUrl = upload.url;
    stored.push({ fileId: upload.fileId, threadId: chatThreadId });

    const strangerThreadId = crypto.randomUUID();
    const strangerFile = await getStorageAdapter().uploadFile(xlsx, {
      filename: "private.xlsx",
      mimeType: XLSX_MIME,
      threadId: strangerThreadId,
      userId: stranger.user.id,
    });
    strangerFileUrl = strangerFile.url;
    stored.push({ fileId: strangerFile.fileId, threadId: strangerThreadId });

    const csv =
      "name,state,lat,lon\nAde Mart,Lagos,6.45,3.39\nBola Stores,Oyo,7.38,3.93\n";
    server = Bun.serve({
      port: 0,
      hostname: "127.0.0.1",
      fetch(request) {
        const path = new URL(request.url).pathname;
        if (path === "/robots.txt") {
          return new Response("User-agent: *\nDisallow: /private/\n", {
            headers: { "content-type": "text/plain" },
          });
        }
        if (path === "/data/shops.csv") {
          return new Response(csv, {
            headers: { "content-type": "text/csv; charset=utf-8" },
          });
        }
        if (path === "/export") {
          return new Response(xlsx, {
            headers: {
              "content-type": "application/octet-stream",
              "content-disposition": 'attachment; filename="export.xlsx"',
            },
          });
        }
        if (path === "/private/secret.csv") {
          return new Response("a,b\n1,2\n");
        }
        return new Response("not found", { status: 404 });
      },
    });
  }, 180_000);

  afterAll(async () => {
    void server?.stop(true);
    for (const file of stored) {
      await getStorageAdapter()
        .deleteFile(file.fileId, file.threadId)
        .catch(() => undefined);
    }
    for (const account of [owner, stranger]) {
      if (!account) {
        continue;
      }
      // Text saves queue a billed embedding; let it settle before the
      // account is deleted, or its charge races the deletion.
      await new Promise((resolve) => setTimeout(resolve, 0));
      await enqueueBilledEmbedding(`user:${account.user.id}`, () =>
        Promise.resolve(),
      );
      const nodes = await db
        .select({
          frontmatter: cortexNodes.frontmatter,
          path: cortexNodes.path,
          nodeType: cortexNodes.nodeType,
        })
        .from(cortexNodes)
        .where(eq(cortexNodes.userId, account.user.id));
      for (const node of nodes) {
        const pointer = workspaceBinaryPointer(node);
        const ref = pointer ? parseStorageFileRef(pointer.mediaUrl) : null;
        if (ref) {
          await getStorageAdapter()
            .deleteFile(ref.filename.split(".")[0] ?? "", ref.threadId)
            .catch(() => undefined);
        }
      }
      await account.remove();
    }
    shutdownSandboxPool();
  });

  it("round-trips xlsx, docx and pdf through the Cortex", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const created = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: `
import os, pandas as pd, docx
from pypdf import PdfWriter
os.makedirs("/documents/rt", exist_ok=True)
pd.DataFrame({"a": [1, 2, 3]}).to_excel("/documents/rt/table.xlsx", index=False)
d = docx.Document(); d.add_paragraph("Hello from run_code"); d.save("/documents/rt/letter.docx")
w = PdfWriter(); w.add_blank_page(width=200, height=200); w.write("/documents/rt/page.pdf")
pd.DataFrame({"a": [1]}).to_csv("/documents/rt/small.csv", index=False)
open("/work/scratch.txt", "w").write("temp")
print("made")
`,
      },
      user: owner.user,
      toolExecutionContext: headless(),
    });
    expect(created.success, created.success ? "" : created.message).toBe(true);
    if (!created.success) {
      return;
    }
    expect(created.data.ok).toBe(true);
    const paths = created.data.outputFiles.map((file) => file.path).toSorted();
    expect(paths).toEqual([
      "/documents/rt/letter.docx",
      "/documents/rt/page.pdf",
      "/documents/rt/small.csv",
      "/documents/rt/table.xlsx",
    ]);
    expect(created.data.notes.join("\n")).toContain("/work/scratch.txt");
    const xlsx = created.data.outputFiles.find((f) => f.path.endsWith(".xlsx"));
    expect(xlsx?.mimeType).toBe(XLSX_MIME);
    expect(xlsx?.downloadUrl).toContain("download=true");

    const nodes = await db
      .select()
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, owner.user.id),
          inArray(cortexNodes.path, paths),
        ),
      );
    const csvNode = nodes.find((node) => node.path.endsWith(".csv"));
    expect(csvNode?.content).toBe("a\n1\n");
    for (const node of nodes.filter((n) => !n.path.endsWith(".csv"))) {
      expect(workspaceBinaryPointer(node)).not.toBeNull();
    }

    // A fresh run reads the stored files back from their paths.
    const read = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: `
import pandas as pd, docx
from pypdf import PdfReader
print(int(pd.read_excel("/documents/rt/table.xlsx")["a"].sum()))
print(docx.Document("/documents/rt/letter.docx").paragraphs[0].text)
print(len(PdfReader("/documents/rt/page.pdf").pages))
print(open("/documents/rt/small.csv").read().strip())
`,
      },
      user: owner.user,
      toolExecutionContext: headless(),
    });
    expect(read.success, read.success ? "" : read.message).toBe(true);
    if (read.success) {
      expect(read.data.error).toBeNull();
      expect(read.data.stdout).toBe("6\nHello from run_code\n1\na\n1");
      expect(read.data.outputFiles).toEqual([]);
    }
  }, 240_000);

  it("reads an uploaded xlsx and bills the run", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const res = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: `
import pandas as pd
df = pd.read_excel("/inputs/shops.xlsx")
print(",".join(df["state"]))
`,
        files: [ownXlsxUrl],
      },
      user: owner.user,
      toolExecutionContext: headless(),
    });
    expect(res.success, res.success ? "" : res.message).toBe(true);
    if (res.success) {
      expect(res.data.error).toBeNull();
      expect(res.data.stdout).toBe("Lagos,Oyo");
    }

    const wallets = await db
      .select({ id: creditWallets.id })
      .from(creditWallets)
      .where(
        or(
          eq(creditWallets.userId, owner.user.id),
          eq(creditWallets.leadId, owner.user.leadId),
        ),
      );
    const rows = await db
      .select({
        feature: creditTransactions.feature,
        amount: creditTransactions.amount,
      })
      .from(creditTransactions)
      .where(
        and(
          inArray(
            creditTransactions.walletId,
            wallets.map(({ id }) => id),
          ),
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          eq(creditTransactions.feature, RUN_CODE_ALIAS),
        ),
      );
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.amount < 0)).toBe(true);
  }, 240_000);

  it("never opens another user's files", async () => {
    if (!owner || !stranger) {
      expect.unreachable("users not created");
    }
    const res = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: `
import os
print(sorted(os.listdir("/inputs")) if os.path.exists("/inputs") else [])
print(os.path.exists("/documents/rt/table.xlsx"))
`,
        files: [strangerFileUrl],
      },
      user: owner.user,
      toolExecutionContext: headless(),
    });
    expect(res.success, res.success ? "" : res.message).toBe(true);
    if (res.success) {
      expect(res.data.stdout).toBe("[]\nTrue");
      expect(res.data.notes.join("\n")).toContain(strangerFileUrl);
    }

    // The stranger's sandbox has no trace of the owner's Cortex.
    const theirs = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: 'import os\nprint(os.path.exists("/documents/rt/table.xlsx"), os.path.exists("/documents/rt/small.csv"))',
      },
      user: stranger.user,
      toolExecutionContext: headless(),
    });
    expect(theirs.success).toBe(true);
    if (theirs.success) {
      expect(theirs.data.stdout).toBe("False False");
    }
  }, 240_000);

  it("shows a queued run on the tool card while the sandbox is busy", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const busy = runInSandbox(
      {
        code: "import time\ntime.sleep(3)",
        cwd: "/work",
        files: [],
        writableRoots: ["/documents"],
      },
      logger,
    );
    // Let the first run take the only slot.
    await new Promise((resolve) => setTimeout(resolve, 200));
    const partials: WidgetData[] = [];
    const queued = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: { code: 'print("after the queue")' },
      user: owner.user,
      toolExecutionContext: {
        ...headless(),
        emitPartialToolResult: (partial: WidgetData): Promise<void> => {
          partials.push(partial);
          return Promise.resolve();
        },
      },
    });
    await busy;
    expect(partials).toEqual([{ queuePosition: 1 }]);
    expect(queued.success && queued.data.stdout).toBe("after the queue");
  }, 120_000);

  it("charges no base price for a run whose caller left", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const { user } = owner;
    const usageRows = async (): Promise<number> => {
      const wallets = await db
        .select({ id: creditWallets.id })
        .from(creditWallets)
        .where(
          or(
            eq(creditWallets.userId, user.id),
            eq(creditWallets.leadId, user.leadId),
          ),
        );
      const rows = await db
        .select({ id: creditTransactions.id })
        .from(creditTransactions)
        .where(
          and(
            inArray(
              creditTransactions.walletId,
              wallets.map(({ id }) => id),
            ),
            eq(creditTransactions.type, CreditTransactionType.USAGE),
            eq(creditTransactions.feature, RUN_CODE_ALIAS),
          ),
        );
      return rows.length;
    };
    const before = await usageRows();
    const caller = new AbortController();
    const started = Date.now();
    const pending = sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: { code: "import time\ntime.sleep(60)" },
      user,
      toolExecutionContext: makeHeadlessContext(
        caller.signal,
        undefined,
        "UTC",
      ),
    });
    setTimeout(() => caller.abort(), 2_000);
    const res = await pending;
    expect(res.success).toBe(false);
    expect(Date.now() - started).toBeLessThan(20_000);
    // A 2 s sleep uses no CPU past the included seconds: nothing to settle.
    expect(await usageRows()).toBe(before);
  }, 120_000);

  it("keeps incognito files lead-owned and out of the Cortex", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const res = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: `
import os, pandas as pd
df = pd.read_excel("/inputs/shops.xlsx")
df.to_csv("/outputs/incognito.csv", index=False)
os.makedirs("/documents", exist_ok=True)
open("/documents/leak.txt", "w").write("x")
`,
        files: [ownXlsxUrl, "/documents/rt/small.csv"],
      },
      user: owner.user,
      toolExecutionContext: {
        ...makeHeadlessContext(undefined, crypto.randomUUID(), "UTC"),
        rootFolderId: DefaultFolderId.INCOGNITO,
      },
    });
    expect(res.success, res.success ? "" : res.message).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.error).toBeNull();
    expect(res.data.outputFiles.map((f) => f.path)).toEqual([
      "/outputs/incognito.csv",
    ]);
    expect(res.data.notes.join("\n")).toContain("/documents/rt/small.csv");
    expect(res.data.notes.join("\n")).toContain("/documents/leak.txt");
    const ref = parseStorageFileRef(res.data.outputFiles[0]?.downloadUrl ?? "");
    expect(ref).not.toBeNull();
    if (ref) {
      const fileId = ref.filename.split(".")[0] ?? "";
      stored.push({ fileId, threadId: ref.threadId });
      const metadata = await getStorageAdapter().getFileMetadata(
        fileId,
        ref.threadId,
      );
      expect(metadata?.leadId).toBe(owner.user.leadId);
    }
    const leaked = await db
      .select({ id: cortexNodes.id })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, owner.user.id),
          inArray(cortexNodes.path, [
            "/documents/leak.txt",
            "/outputs/incognito.csv",
          ]),
        ),
      );
    expect(leaked).toEqual([]);
  }, 240_000);

  it("fetch saveTo downloads raw files into the Cortex for run_code", async () => {
    if (!owner || !server) {
      expect.unreachable("setup missing");
    }
    const base = `http://127.0.0.1:${String(server.port)}`;
    const { t: fetchT } = fetchTranslation.scopedT(defaultLocale);
    const csv = await FetchUrlSaveRepository.saveToFile({
      url: `${base}/data/shops.csv`,
      saveTo: "/documents/fetched/",
      user: owner.user,
      locale: defaultLocale,
      logger,
      t: fetchT,
      platform: Platform.NEXT_API,
      toolExecutionContext: headless(),
      fetchImpl: globalThis.fetch,
    });
    expect(csv.success, csv.success ? "" : csv.message).toBe(true);
    if (csv.success) {
      expect(csv.data.savedPath).toBe("/documents/fetched/shops.csv");
      expect(csv.data.savedMimeType).toBe("text/csv");
    }

    const binary = await FetchUrlSaveRepository.saveToFile({
      url: `${base}/export`,
      saveTo: "/documents/fetched/",
      user: owner.user,
      locale: defaultLocale,
      logger,
      t: fetchT,
      platform: Platform.NEXT_API,
      toolExecutionContext: headless(),
      fetchImpl: globalThis.fetch,
    });
    expect(binary.success, binary.success ? "" : binary.message).toBe(true);
    if (binary.success) {
      expect(binary.data.savedPath).toBe("/documents/fetched/export.xlsx");
      expect(binary.data.savedMimeType).toBe(XLSX_MIME);
    }

    const robots = await FetchUrlSaveRepository.saveToFile({
      url: `${base}/private/secret.csv`,
      saveTo: "/documents/fetched/",
      user: owner.user,
      locale: defaultLocale,
      logger,
      t: fetchT,
      platform: Platform.NEXT_API,
      toolExecutionContext: headless(),
      fetchImpl: globalThis.fetch,
    });
    expect(robots.success).toBe(false);

    const guest = await FetchUrlSaveRepository.saveToFile({
      url: `${base}/data/shops.csv`,
      saveTo: "/documents/fetched/",
      user: {
        isPublic: true,
        leadId: owner.user.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      locale: defaultLocale,
      logger,
      t: fetchT,
      platform: Platform.NEXT_API,
      toolExecutionContext: headless(),
      fetchImpl: globalThis.fetch,
    });
    expect(guest.success).toBe(false);
    if (!guest.success) {
      expect(guest.message).toBe(fetchT("get.errors.saveTo.needsAccount"));
    }

    const outside = await sendTestRequest({
      endpoint: fetchDefinition.GET,
      data: { url: "https://example.com/shops.csv", saveTo: "/threads/x.csv" },
      user: owner.user,
      toolExecutionContext: headless(),
    });
    expect(outside.success).toBe(false);

    const processed = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: `
import pandas as pd
a = pd.read_csv("/documents/fetched/shops.csv")
b = pd.read_excel("/documents/fetched/export.xlsx")
a.sort_values("state").to_excel("/documents/fetched/sorted.xlsx", index=False)
print(len(a), len(b))
`,
      },
      user: owner.user,
      toolExecutionContext: headless(),
    });
    expect(processed.success, processed.success ? "" : processed.message).toBe(
      true,
    );
    if (processed.success) {
      expect(processed.data.error).toBeNull();
      expect(processed.data.stdout).toBe("2 2");
      expect(processed.data.outputFiles.map((f) => f.path)).toEqual([
        "/documents/fetched/sorted.xlsx",
      ]);
    }
  }, 240_000);
});
