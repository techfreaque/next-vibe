import { expect, test } from "bun:test";

import {
  allowedContentEdges,
  type ToolPageMeasure,
  toolPageDeviations,
} from "./page-consistency";

const clean: ToolPageMeasure = {
  url: "/en-GLOBAL/tools/users-list",
  viewport: 1440,
  shell: true,
  launcher: false,
  launcherOffset: 0,
  frames: 1,
  panels: 1,
  h1Total: 1,
  h1InPanel: 1,
  headingSkips: [],
  contentLeft: 16,
  boxRight: 1424,
  insetCulprit: "",
  overflowX: false,
  textSizes: [12, 14, 16],
  buttonHeights: [32, 36],
  unavailable: false,
  unnamedButtons: [],
  unlabelledFields: [],
};

test("content may start at the page inset or the centred sheet edge", () => {
  expect(allowedContentEdges(1440)).toEqual([16, 144]);
  expect(allowedContentEdges(390)).toEqual([12]);
});

test("a page on the shared shell has no deviations", () => {
  expect(toolPageDeviations(clean)).toEqual([]);
  expect(
    toolPageDeviations({ ...clean, contentLeft: 144, boxRight: 1296 }),
  ).toEqual([]);
});

test("the old per-widget page layout is reported rule by rule", () => {
  const kinds = toolPageDeviations({
    ...clean,
    panels: 2,
    h1Total: 2,
    h1InPanel: 1,
    headingSkips: ["h1>h3:Totals"],
    contentLeft: 112,
    boxRight: 1328,
    textSizes: [10, 14, 26],
    buttonHeights: [33],
  }).map(({ kind }) => kind);
  expect(kinds).toEqual([
    "control-panel",
    "h1",
    "heading-levels",
    "inset",
    "width",
    "text-size",
    "button-size",
  ]);
});

test("the launcher only needs its sr-only title and a centred grid", () => {
  const launcher = {
    ...clean,
    launcher: true,
    panels: 0,
    h1InPanel: 0,
    contentLeft: 300,
  };
  expect(toolPageDeviations(launcher)).toEqual([]);
  expect(
    toolPageDeviations({ ...launcher, launcherOffset: 40 }).map(
      ({ kind }) => kind,
    ),
  ).toEqual(["launcher-centre"]);
});
