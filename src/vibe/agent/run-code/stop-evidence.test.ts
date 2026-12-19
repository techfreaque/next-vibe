/**
 * Stop receipts carry structure only (prod X7QHrD5LbE_lfTEI): known
 * imports by name, other imports only as a count, input extensions counted.
 */

import { describe, expect, it } from "bun:test";

import { importEvidence, inputExtensionCounts } from "./stop-evidence";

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
