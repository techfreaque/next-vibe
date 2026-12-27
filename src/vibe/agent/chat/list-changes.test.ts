import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { describe, expect, it } from "vitest";

import { scopedTranslation } from "./threads/i18n";
import {
  addRow,
  changeRow,
  removeRows,
  type RowList,
  saveListChanges,
} from "./list-changes";

interface Row {
  id: string;
  title: string;
}

const { t } = scopedTranslation.scopedT("en-US");
const refused = fail({
  message: t("get.errors.server.title"),
  errorType: ErrorResponseTypes.INTERNAL_ERROR,
});
const gone = fail({
  message: t("get.errors.notFound.title"),
  errorType: ErrorResponseTypes.NOT_FOUND,
});

function list(ids: string[]): RowList<Row> & { rows: Row[]; loads: number } {
  const state = {
    rows: ids.map((id) => ({ id, title: id })),
    loads: 0,
    update: (change: (rows: Row[]) => Row[]): void => {
      state.rows = change(state.rows);
    },
    refetch: async (): Promise<void> => {
      state.loads += 1;
    },
  };
  return state;
}

const titles = (rows: Row[]): string[] => rows.map((row) => row.title);

describe("saveListChanges", () => {
  it("shows a rename at once and takes it back when the save is refused", async () => {
    const chats = list(["a", "b"]);
    await saveListChanges(
      [changeRow(chats, "b", { title: "new" })],
      async () => {
        expect(titles(chats.rows)).toEqual(["a", "new"]);
        return refused;
      },
    );
    expect(titles(chats.rows)).toEqual(["a", "b"]);
    expect(chats.loads).toBe(1);
  });

  it("puts a chat back where it was when the move is refused", async () => {
    const from = list(["a", "b", "c"]);
    const to = list(["x"]);
    await saveListChanges(
      [
        removeRows(from, () => new Set(["b"])),
        addRow(to, { id: "b", title: "b" }),
      ],
      async () => {
        expect(titles(from.rows)).toEqual(["a", "c"]);
        expect(titles(to.rows)).toEqual(["b", "x"]);
        return refused;
      },
    );
    expect(titles(from.rows)).toEqual(["a", "b", "c"]);
    expect(titles(to.rows)).toEqual(["x"]);
  });

  it("keeps what arrived while the refused save was running", async () => {
    const chats = list(["a", "b"]);
    await saveListChanges(
      [removeRows(chats, () => new Set(["a", "b"]))],
      async () => {
        chats.update((rows) => [{ id: "n", title: "n" }, ...rows]);
        return refused;
      },
    );
    expect(titles(chats.rows).toSorted()).toEqual(["a", "b", "n"]);
  });

  it("keeps a saved change without loading the list again", async () => {
    const chats = list(["a"]);
    await saveListChanges([changeRow(chats, "a", { title: "new" })], async () =>
      success({}),
    );
    expect(titles(chats.rows)).toEqual(["new"]);
    expect(chats.loads).toBe(0);
  });

  it("leaves a deleted row out when the server no longer has it", async () => {
    const chats = list(["a", "b"]);
    await saveListChanges(
      [removeRows(chats, () => new Set(["a"]))],
      async () => gone,
      (error) =>
        error.errorType.errorCode === ErrorResponseTypes.NOT_FOUND.errorCode,
    );
    expect(titles(chats.rows)).toEqual(["b"]);
    expect(chats.loads).toBe(1);
  });
});
