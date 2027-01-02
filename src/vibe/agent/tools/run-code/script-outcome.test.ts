import { createHash } from "node:crypto";

import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  dimensionedOutcomeKey,
  scriptDimension,
} from "next-vibe/logger/outcome-dimension";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  countScriptException,
  missesFile,
  missesLoadedFile,
  missingModuleTag,
  sandboxGap,
  sandboxGapCaller,
  sandboxGapNote,
  scriptWebAddresses,
  scriptCause,
} from "./script-outcome";

const trace = (line: string): string =>
  `Traceback (most recent call last):\n  File "<exec>", line 1\n${line}\n`;

describe("run_code script outcome", () => {
  it("separates the script's own exceptions from gaps of the sandbox", () => {
    expect(scriptCause(trace("AssertionError: 1 != 2"))).toBe("assertion");
    expect(scriptCause(trace("SyntaxError: invalid syntax"))).toBe("syntax");
    expect(scriptCause(trace("KeyError: 'x'"))).toBe("raised");
    expect(sandboxGap(trace("AssertionError"))).toBeNull();
    for (const [line, gap] of [
      ["OSError: [Errno 138] emscripten does not support processes.", "process"],
      ["RuntimeError: can't start new thread", "thread"],
      ["OSError: cannot open resource", "font"],
      ["ModuleNotFoundError: No module named 'cryptography'", "module"],
      [
        "urllib.error.URLError: <urlopen error [Errno 23] Host is unreachable>",
        "network",
      ],
    ] as const) {
      expect(sandboxGap(trace(line))?.kind).toBe(gap);
      expect(scriptCause(trace(line))).toBe("sandbox");
    }
  });

  it("distinguishes missing roots and submodules without logging private names", () => {
    // A missing web client is answered like a missing network: use fetch-url.
    for (const module of ["requests", "httpx", "urllib3.util"]) {
      expect(
        sandboxGap(trace(`ModuleNotFoundError: No module named '${module}'`)),
      ).toEqual({ kind: "network" });
    }
    expect(sandboxGap(trace("ModuleNotFoundError: No module named 'pypdf.crypto'")))
      .toEqual({
        kind: "module",
        knownMissingModule: "pypdf",
        missingImportScope: "submodule",
      });
    expect(sandboxGap(trace("ModuleNotFoundError: No module named 'private_helper'")))
      .toEqual({
        kind: "module",
        knownMissingModule: null,
        missingImportScope: "root",
      });
  });

  it("tags an unnamed module so a public package name can be matched", () => {
    const tag = missingModuleTag(
      trace("ModuleNotFoundError: No module named 'private_helper.tools'"),
    );
    expect(tag).toBe(
      createHash("sha256")
        .update("private_helper")
        .digest("base64url")
        .slice(0, 12),
    );
    expect(missingModuleTag(trace("KeyError: 'x'"))).toBeNull();
  });

  it("names a package Pyodide indexes although the sandbox does not hold it", () => {
    expect(
      sandboxGap(trace("ModuleNotFoundError: No module named 'shapely'")),
    ).toEqual({
      kind: "module",
      knownMissingModule: "shapely",
      missingImportScope: "root",
    });
  });

  it("reads a missing module above the help Pyodide adds", () => {
    const error = trace(
      [
        "ModuleNotFoundError: No module named 'tkinter'",
        "The module 'tkinter' is removed from the Python standard library in the Pyodide distribution due to browser limitations.",
        "See https://pyodide.org/en/stable/usage/loading-packages.html for more details.",
      ].join("\n"),
    );
    expect(scriptCause(error)).toBe("sandbox");
    for (const name of ["tkinter", "_multiprocessing"]) {
      expect(sandboxGap(error.replaceAll("tkinter", name))).toEqual({
        kind: "module",
        knownMissingModule: name,
        missingImportScope: "root",
      });
    }
  });

  it("tells a missing package from a loaded file that was not found", () => {
    const error = trace("ModuleNotFoundError: No module named 'helper'");
    expect(missesLoadedFile(error, ["/documents/app/helper.py"])).toBe(true);
    expect(missesLoadedFile(error, ["/documents/app/my_helper.py"])).toBe(false);
    expect(missesLoadedFile(trace("KeyError: 'helper'"), ["/a/helper.py"])).toBe(
      false,
    );
  });

  it("names the PDF packages the sandbox has when a script wants another", () => {
    for (const [module, note] of [
      ["fitz", "pdfModule"],
      ["pdfminer.high_level", "pdfModule"],
      ["private_helper", "module"],
      ["requests", "network"],
    ] as const) {
      const gap = sandboxGap(
        trace(`ModuleNotFoundError: No module named '${module}'`),
      );
      expect(gap && sandboxGapNote(gap, false, "")).toBe(note);
      expect(gap && sandboxGapNote(gap, true, "")).toBe(
        note === "network" ? "networkWithoutCortex" : note,
      );
    }
  });

  it("points a script that calls ffmpeg to the media tools", () => {
    const gap = sandboxGap(
      trace("OSError: [Errno 138] emscripten does not support processes."),
    );
    expect(gap && sandboxGapNote(gap, false, "ffmpeg, python3")).toBe(
      "mediaProcess",
    );
    expect(gap && sandboxGapNote(gap, false, "git")).toBe("process");
  });

  it("classifies the initiating traceback frame without retaining paths", () => {
    const header = "Traceback (most recent call last):";
    const frame = (path: string): string => `  File "${path}", line 3, in run`;
    const error = "ModuleNotFoundError: No module named 'private_helper'";
    const script = [
      header,
      frame("<exec>"),
      frame("/lib/python3.13/site-packages/_pyodide/_base.py"),
      frame("<exec>"),
    ];
    const helper = frame("/documents/private_helper.py");
    const stdlib = frame("/lib/python313.zip/importlib/__init__.py");
    const packageFrame = frame("/lib/python3.13/site-packages/example/helper.py");
    expect(sandboxGapCaller([...script, error].join("\n"))).toBe("script");
    expect(sandboxGapCaller([...script, stdlib, error].join("\n"))).toBe(
      "standard-library",
    );
    expect(
      sandboxGapCaller([...script, packageFrame, stdlib, error].join("\n")),
    ).toBe("installed-package");
    expect(sandboxGapCaller([...script, helper, error].join("\n"))).toBe(
      "other-python-file",
    );
    expect(sandboxGapCaller([...script, error, header, helper, error].join("\n")))
      .toBeNull();
    expect(sandboxGapCaller(error)).toBeNull();
  });

  it("recognizes the exact file a script did not find", () => {
    const error = trace(
      "FileNotFoundError: [Errno 44] No such file or directory: '/documents/a.json'",
    );
    expect(missesFile(error, "/documents/a.json")).toBe(true);
    expect(missesFile(error, "/documents/a.jso")).toBe(false);
    expect(missesFile(null, "/documents/a.json")).toBe(false);
  });

  it("counts an exception by cause and model, and no other result", () => {
    const info = mock<EndpointLogger["info"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), info };
    const count = (target: string, ok: boolean): void =>
      countScriptException({
        target,
        result: { result: { ok, error: ok ? null : trace("AssertionError") } },
        model: "some-model-1.5",
        logger,
      });
    count("run_code", true);
    count("fetch-url", false);
    expect(info).not.toHaveBeenCalled();
    count("run_code", false);
    expect(info).toHaveBeenCalledTimes(1);
    const outcome = OperationalOutcome.RUN_CODE_SCRIPT_EXCEPTION;
    expect(
      dimensionedOutcomeKey(
        outcome,
        scriptDimension("assertion", "some-model-1.5"),
      ),
    ).toBe(`${outcome} [script: assertion, some-model-1.5]`);
    expect(
      dimensionedOutcomeKey(outcome, "script: free text, some-model"),
    ).toBeNull();
  });
});

it("names the web addresses a script wrote out whole, and no fragments", () => {
  expect(
    scriptWebAddresses(
      'import urllib.request\nurl = "https://example.com/a?b=1"\n' +
        "urllib.request.urlopen('https://example.com/a?b=1')\n" +
        'urllib.request.urlopen(f"https://example.com/{page}")\n',
    ),
  ).toEqual(["https://example.com/a?b=1"]);
  expect(scriptWebAddresses("print(1)")).toEqual([]);
});
