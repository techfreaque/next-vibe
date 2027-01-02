/**
 * Stop receipts carry structure only (prod X7QHrD5LbE_lfTEI): known
 * imports by name, other imports only as a count, input extensions counted.
 */

import { describe, expect, it } from "bun:test";

import {
  idleCallEvidence,
  importEvidence,
  inputExtensionCounts,
  programEvidence,
  scriptShapeEvidence,
} from "./stop-evidence";

describe("run stop evidence", () => {
  it("names known imports and only counts the rest", () => {
    const code = [
      "import pandas as pd",
      "import os, sys, secret_client_lib",
      "from matplotlib.pyplot import plot",
      "  from my_private.thing import x",
      "text = 'import fake_in_string'",
    ].join("\n");
    expect(importEvidence(code)).toEqual({
      knownModules: ["matplotlib", "os", "pandas", "sys"],
      otherModuleCount: 2,
    });
  });

  it("names waits that use no CPU without logging the code", () => {
    expect(
      idleCallEvidence(
        ["import time, sys", "name = input('x')", "time.sleep(5)", "sleep (1)"].join("\n"),
      ),
    ).toEqual({ readsStdin: true, sleepCalls: 2 });
    expect(idleCallEvidence("print(sum(range(9)))")).toEqual({
      readsStdin: false,
      sleepCalls: 0,
    });
  });

  it("names standard imports associated with sandbox capability failures", () => {
    const code = [
      "import _thread, multiprocessing, socket, subprocess, threading",
      "from concurrent.futures import ThreadPoolExecutor",
      "from http.client import HTTPConnection",
      "import urllib.request",
      "import private_helper",
    ].join("\n");
    expect(importEvidence(code)).toEqual({
      knownModules: [
        "_thread",
        "concurrent",
        "http",
        "multiprocessing",
        "socket",
        "subprocess",
        "threading",
        "urllib",
      ],
      otherModuleCount: 1,
    });
  });

  it("names only public programs the code starts", () => {
    expect(
      programEvidence(
        `subprocess.run(["ffmpeg", "-i", "/documents/alice.mp4"]); os.system('git log'); run("alice-tool")`,
      ),
    ).toBe("ffmpeg, git");
    expect(programEvidence('print("the git log")')).toBe("");
  });

  it("tells a resent script from new work without logging it", () => {
    const code = "for a in x:\n    while a:\n        pass\n# for later";
    const shape = scriptShapeEvidence(code, "row 1\n");
    expect(shape).toMatchObject({
      codeChars: code.length,
      loopCount: 2,
      printedChars: 6,
    });
    expect(scriptShapeEvidence(code, "").codeTag).toBe(shape.codeTag);
    expect(scriptShapeEvidence(`${code} `, "").codeTag).not.toBe(shape.codeTag);
  });

  it("counts input files per known extension", () => {
    expect(
      inputExtensionCounts([
        "/documents/a.csv",
        "/documents/b.CSV",
        "/documents/c.xlsx",
        "/documents/report-for-alice.weird",
        "/documents/noext",
      ]),
    ).toEqual({ csv: 2, xlsx: 1, other: 2 });
  });
});
