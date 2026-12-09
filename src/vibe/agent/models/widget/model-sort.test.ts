import { describe, expect, test } from "bun:test";

import { ChatModelId } from "../../ai-stream/models";
import {
  ContentLevel,
  IntelligenceLevel,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import {
  CONTENT_GROUP_ORDER,
  DEFAULT_MODEL_SORT,
  getSecondarySortOptions,
  modelSortReducer,
  type ModelSortState,
  resolveFiltersSwitchSort,
  resolveInitialModelSort,
  selectionsMatch,
} from "./model-sort";

describe("modelSortReducer", () => {
  test("default sort is Content DESC (Uncensored > Open > Mainstream), then Intelligence DESC", () => {
    expect(DEFAULT_MODEL_SORT).toEqual({
      sortBy: ModelSortField.CONTENT,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.INTELLIGENCE,
      sortDirection2: ModelSortDirection.DESC,
    });
    expect([...CONTENT_GROUP_ORDER]).toEqual([
      ContentLevel.UNCENSORED,
      ContentLevel.OPEN,
      ContentLevel.MAINSTREAM,
    ]);
  });

  test("selecting an inactive primary sort switches in one step with field default direction", () => {
    const start: ModelSortState = {
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    };

    // Switch primary to Content: preserves non-colliding secondary (Price ASC)
    const toContent = modelSortReducer(start, {
      type: "selectPrimary",
      field: ModelSortField.CONTENT,
    });
    expect(toContent).toEqual({
      sortBy: ModelSortField.CONTENT,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    });

    // Switch primary to Price (collides with secondary Price): clears secondary, Price defaults ASC
    const toPrice = modelSortReducer(toContent, {
      type: "selectPrimary",
      field: ModelSortField.PRICE,
    });
    expect(toPrice).toEqual({
      sortBy: ModelSortField.PRICE,
      sortDirection: ModelSortDirection.ASC,
      sortBy2: undefined,
      sortDirection2: undefined,
    });
  });

  test("clicking the active primary sort toggles its direction without altering secondary", () => {
    const toggledOnce = modelSortReducer(DEFAULT_MODEL_SORT, {
      type: "selectPrimary",
      field: ModelSortField.CONTENT,
    });
    expect(toggledOnce).toEqual({
      sortBy: ModelSortField.CONTENT,
      sortDirection: ModelSortDirection.ASC,
      sortBy2: ModelSortField.INTELLIGENCE,
      sortDirection2: ModelSortDirection.DESC,
    });

    const toggledTwice = modelSortReducer(toggledOnce, {
      type: "selectPrimary",
      field: ModelSortField.CONTENT,
    });
    expect(toggledTwice).toEqual(DEFAULT_MODEL_SORT);
  });

  test("selecting a secondary sort keeps primary unchanged and uses field default direction", () => {
    const toPrice = modelSortReducer(DEFAULT_MODEL_SORT, {
      type: "selectSecondary",
      field: ModelSortField.PRICE,
    });
    expect(toPrice).toEqual({
      sortBy: ModelSortField.CONTENT,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    });

    const backToIntelligence = modelSortReducer(toPrice, {
      type: "selectSecondary",
      field: ModelSortField.INTELLIGENCE,
    });
    expect(backToIntelligence).toEqual({
      sortBy: ModelSortField.CONTENT,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.INTELLIGENCE,
      sortDirection2: ModelSortDirection.DESC,
    });
  });

  test("clicking the active secondary sort toggles only its direction", () => {
    const withPriceSecondary = modelSortReducer(DEFAULT_MODEL_SORT, {
      type: "selectSecondary",
      field: ModelSortField.PRICE,
    });

    const toggled = modelSortReducer(withPriceSecondary, {
      type: "selectSecondary",
      field: ModelSortField.PRICE,
    });
    expect(toggled).toEqual({
      sortBy: ModelSortField.CONTENT,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.DESC,
    });
  });

  test("selecting secondary equal to primary or when primary is unset is a no-op", () => {
    expect(
      modelSortReducer(DEFAULT_MODEL_SORT, {
        type: "selectSecondary",
        field: ModelSortField.CONTENT,
      }),
    ).toBe(DEFAULT_MODEL_SORT);

    const empty: ModelSortState = {
      sortBy: undefined,
      sortDirection: undefined,
      sortBy2: undefined,
      sortDirection2: undefined,
    };
    expect(
      modelSortReducer(empty, {
        type: "selectSecondary",
        field: ModelSortField.PRICE,
      }),
    ).toBe(empty);
  });

  test("removing secondary chip clears only secondary; removing primary promotes secondary or clears all", () => {
    const withoutSecondary = modelSortReducer(DEFAULT_MODEL_SORT, {
      type: "removeSecondary",
    });
    expect(withoutSecondary).toEqual({
      sortBy: ModelSortField.CONTENT,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: undefined,
      sortDirection2: undefined,
    });

    const promoted = modelSortReducer(DEFAULT_MODEL_SORT, {
      type: "removePrimary",
    });
    expect(promoted).toEqual({
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: undefined,
      sortDirection2: undefined,
    });

    const cleared = modelSortReducer(promoted, { type: "removePrimary" });
    expect(cleared).toEqual({
      sortBy: undefined,
      sortDirection: undefined,
      sortBy2: undefined,
      sortDirection2: undefined,
    });

    const restored = modelSortReducer(cleared, { type: "resetDefault" });
    expect(restored).toEqual(DEFAULT_MODEL_SORT);
  });

  test("THEN options exclude only the active primary sort field", () => {
    expect(
      getSecondarySortOptions(ModelSortField.CONTENT).map((o) => o.value),
    ).toEqual([ModelSortField.INTELLIGENCE, ModelSortField.PRICE]);
    expect(
      getSecondarySortOptions(ModelSortField.INTELLIGENCE).map((o) => o.value),
    ).toEqual([ModelSortField.PRICE, ModelSortField.CONTENT]);
    expect(
      getSecondarySortOptions(ModelSortField.PRICE).map((o) => o.value),
    ).toEqual([ModelSortField.INTELLIGENCE, ModelSortField.CONTENT]);
    expect(getSecondarySortOptions(undefined)).toEqual([]);
  });
});

describe("resolveInitialModelSort and selectionsMatch", () => {
  test("defaults to Content DESC then Intelligence DESC for empty and MANUAL selections", () => {
    expect(resolveInitialModelSort(undefined)).toEqual(DEFAULT_MODEL_SORT);
    expect(resolveInitialModelSort(null)).toEqual(DEFAULT_MODEL_SORT);
    expect(
      resolveInitialModelSort({
        selectionType: ModelSelectionType.FILTERS,
      }),
    ).toEqual(DEFAULT_MODEL_SORT);
    // MANUAL skill defaults carrying fallback sortBy still open with Content default for browsing
    expect(
      resolveInitialModelSort({
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GROK_4_7,
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      }),
    ).toEqual(DEFAULT_MODEL_SORT);
  });

  test("preserves explicit sort for saved FILTERS selections", () => {
    expect(
      resolveInitialModelSort({
        selectionType: ModelSelectionType.FILTERS,
        sortBy: ModelSortField.PRICE,
        sortDirection: ModelSortDirection.ASC,
        sortBy2: ModelSortField.CONTENT,
        sortDirection2: ModelSortDirection.DESC,
      }),
    ).toEqual({
      sortBy: ModelSortField.PRICE,
      sortDirection: ModelSortDirection.ASC,
      sortBy2: ModelSortField.CONTENT,
      sortDirection2: ModelSortDirection.DESC,
    });
  });

  test("selectionsMatch treats same manualModelId with different sort or range as distinct", () => {
    const base = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: ChatModelId.CLAUDE_SONNET_5_5,
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
    };
    expect(selectionsMatch(base, { ...base })).toBe(true);
    expect(
      selectionsMatch(base, {
        ...base,
        sortBy: ModelSortField.CONTENT,
      }),
    ).toBe(false);
    expect(
      selectionsMatch(base, {
        ...base,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
      }),
    ).toBe(false);
  });

  test("resolveFiltersSwitchSort starts a new selection's Filter-Based mode from the default sort", () => {
    const skillSort: ModelSortState = {
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.ASC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    };
    expect(
      resolveFiltersSwitchSort({
        current: skillSort,
        newSelection: true,
        fromSkillBased: true,
      }),
    ).toEqual(DEFAULT_MODEL_SORT);
    // Editing an existing selection keeps the skill's sort.
    expect(
      resolveFiltersSwitchSort({
        current: skillSort,
        newSelection: false,
        fromSkillBased: true,
      }),
    ).toBe(skillSort);
    // Manual -> Filter-Based keeps whatever sort the user already set.
    expect(
      resolveFiltersSwitchSort({
        current: skillSort,
        newSelection: true,
        fromSkillBased: false,
      }),
    ).toBe(skillSort);
  });
});
