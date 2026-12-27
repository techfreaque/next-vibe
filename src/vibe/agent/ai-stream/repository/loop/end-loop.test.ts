/**
 * When a tool call's endLoop ends the turn (end-loop.ts): the rule on its own,
 * without the SDK. The same cases run through the real loop in
 * turn-limits.test.ts.
 */
import { describe, expect, it } from "bun:test";

import { EndLoopLedger, type EndLoopVerdict } from "./end-loop";

interface Step {
  text?: boolean;
  calls: Array<{
    tool: string;
    wrapped?: string;
    endLoop?: boolean;
    rejected?: boolean;
    failed?: boolean;
  }>;
}

const rename = { tool: "execute-tool", wrapped: "rename-thread", endLoop: true };
const edit = { tool: "execute-tool", wrapped: "cortex-edit" };

it("closes after automatic naming without an explicit endLoop", () => {
  const ledger = new EndLoopLedger();
  ledger.recordCall("rename", "execute-tool", "rename-thread");
  expect(ledger.canCloseAfterRename()).toBe(false);
  ledger.recordText(true);
  expect(ledger.canCloseAfterRename()).toBe(true);
  ledger.rejectCall("rename");
  expect(ledger.canCloseAfterRename()).toBe(false);
  expect(ledger.hasCompletedAnswer()).toBe(true);
  ledger.finishStep();
  expect(ledger.hasCompletedAnswer()).toBe(true);
  ledger.recordCall("edit", edit.tool, edit.wrapped);
  expect(ledger.hasCompletedAnswer()).toBe(false);
});

function run(
  steps: Step[],
  turn = { needsAnswer: true, forcedAnswerStepUsed: false },
): EndLoopVerdict | null {
  const ledger = new EndLoopLedger();
  let verdict: EndLoopVerdict | null = null;
  steps.forEach((step, stepIndex) => {
    if (stepIndex > 0) {
      ledger.finishStep();
    }
    ledger.recordText(step.text ?? false);
    step.calls.forEach((call, index) => {
      const id = `${stepIndex}-${index}`;
      ledger.recordCall(id, call.tool, call.wrapped);
      if (call.endLoop) {
        ledger.requestEndLoop(id);
      }
      if (call.rejected) {
        ledger.rejectCall(id);
      }
      if (call.failed) {
        ledger.failCall(id);
      }
    });
    verdict = ledger.verdict(turn);
  });
  return verdict;
}

describe("a silent call's endLoop", () => {
  it("ends the turn once the answer is written", () => {
    expect(run([{ text: true, calls: [rename] }])).toBe("stop");
    expect(run([{ calls: [edit] }, { text: true, calls: [rename] }])).toBe("stop");
    // The answer rode an earlier step together with the catalog lookup.
    expect(
      run([{ text: true, calls: [{ tool: "tool-help" }] }, { calls: [rename] }]),
    ).toBe("stop");
  });

  it("does not take text from before an acting tool for the answer", () => {
    expect(run([{ text: true, calls: [edit] }, { calls: [rename] }])).toBe(
      "owes-answer",
    );
    expect(
      run([{ text: true, calls: [edit] }, { calls: [edit] }, { calls: [rename] }]),
    ).toBe("owes-answer");
  });

  it("does not end a step that also acted or had a call refused", () => {
    expect(run([{ text: true, calls: [edit, rename] }])).toBe("read-results");
    expect(run([{ text: true, calls: [rename, edit] }])).toBe("read-results");
    expect(
      run([{ text: true, calls: [{ tool: "tool-help", rejected: true }, rename] }]),
    ).toBe("read-results");
  });

  it("holds for every silent tool, direct, wrapped or relayed", () => {
    for (const call of [
      { tool: "rename-thread", endLoop: true },
      { tool: "execute-tool", wrapped: "thea__rename-thread", endLoop: true },
      { tool: "tool-help", endLoop: true },
    ]) {
      expect(run([{ text: true, calls: [edit] }, { calls: [call] }])).toBe(
        "owes-answer",
      );
      expect(run([{ text: true, calls: [call] }])).toBe("stop");
    }
  });

  it("keeps the tools for one more step, then asks for text only", () => {
    expect(run([{ calls: [rename] }])).toBe("owes-answer");
    expect(run([{ calls: [rename] }, { calls: [rename] }])).toBe("force-answer");
    // Work in between starts over.
    expect(
      run([{ calls: [rename] }, { calls: [edit] }, { calls: [rename] }]),
    ).toBe("owes-answer");
    expect(
      run([{ calls: [rename] }], { needsAnswer: true, forcedAnswerStepUsed: true }),
    ).toBe("stop");
  });

  it("closes a background task that owes no prose", () => {
    const background = { needsAnswer: false, forcedAnswerStepUsed: false };
    expect(run([{ calls: [edit] }, { calls: [rename] }], background)).toBe("stop");
    expect(run([{ calls: [edit, rename] }], background)).toBe("read-results");
  });

  it("does not count when the call was refused", () => {
    expect(run([{ text: true, calls: [{ ...rename, rejected: true }] }])).toBeNull();
  });
});

describe("an acting tool's endLoop", () => {
  it("ends the turn, alone or next to other calls", () => {
    const final = { ...edit, endLoop: true };
    expect(run([{ calls: [final] }])).toBe("stop");
    expect(run([{ calls: [edit, final, rename] }])).toBe("stop");
    expect(run([{ calls: [{ ...final, rejected: true }] }])).toBeNull();
  });

  it("does not end the turn on an action that failed", () => {
    const failed = { ...edit, endLoop: true, failed: true };
    expect(run([{ calls: [failed] }])).toBeNull();
    expect(run([{ text: true, calls: [failed, rename] }])).toBe("read-results");
    // Another action of the step succeeded and was meant as the last one.
    expect(run([{ calls: [failed, { ...edit, endLoop: true }] }])).toBe("stop");
    // A rename that failed owes the user nothing.
    expect(run([{ text: true, calls: [{ ...rename, failed: true }] }])).toBe(
      "stop",
    );
  });
});

it("a queued user message owes its own answer, whichever side sees it first", () => {
  const turn = { needsAnswer: true, forcedAnswerStepUsed: false };
  for (const injectedFirst of [true, false]) {
    const ledger = new EndLoopLedger();
    ledger.recordText(true);
    ledger.recordCall("a", "rename-thread", undefined);
    if (injectedFirst) {
      ledger.startUserTurn(1);
      ledger.finishStep();
    } else {
      ledger.finishStep();
      ledger.startUserTurn(1);
    }
    ledger.recordCall("b", "rename-thread", undefined);
    ledger.requestEndLoop("b");
    expect(ledger.verdict(turn)).toBe("owes-answer");
    ledger.finishStep();
    ledger.recordText(true);
    ledger.recordCall("c", "rename-thread", undefined);
    ledger.requestEndLoop("c");
    expect(ledger.verdict(turn)).toBe("stop");
  }
});
