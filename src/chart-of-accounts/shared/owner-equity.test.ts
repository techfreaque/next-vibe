import { describe, expect, it } from "vitest";

import { AccountSubtype, AccountType } from "../enum";
import { atNodes } from "../templates/at";
import { deNodes } from "../templates/de";
import { skNodes } from "../templates/sk";
import { standardNodes } from "../templates/standard";
import {
  ownerFundingKind,
  pickOwnerContributionAccount,
  pickOwnerDrawingAccount,
} from "./owner-equity";

describe("opening funding account labels", () => {
  it.each([
    { country: "Germany", nodes: deNodes },
    { country: "Austria", nodes: atNodes },
    { country: "Slovakia", nodes: skNodes },
  ])(
    "$country distinguishes subscribed capital from additional contributions",
    ({ nodes }) => {
      const founding = nodes.find(({ nameDe }) => nameDe === "Stammkapital");
      const extra = nodes.find(({ nameDe }) =>
        nameDe?.endsWith("Kapitalrücklagen"),
      );
      expect(founding && ownerFundingKind(founding)).toBe("foundingMoney");
      expect(extra && ownerFundingKind(extra)).toBe("additionalMoney");
    },
  );

  it("uses the original account name when translated and keeps custom labels neutral", () => {
    const capital = standardNodes.find(({ name }) => name === "Share Capital");
    expect(
      capital &&
        ownerFundingKind({
          ...capital,
          name: "Eigenmittel",
          officialName: capital.name,
        }),
    ).toBe("foundingMoney");
    expect(
      ownerFundingKind({
        name: "Owners’ funds",
        subtype: AccountSubtype.SHARE_CAPITAL,
      }),
    ).toBe("ownerFunds");
  });
});

describe("owner equity account selection", () => {
  it("picks German SKR04 1800 Privatentnahmen and 1890 Privateinlagen separately", () => {
    const accounts = [
      {
        id: "cap",
        code: "0800",
        name: "Stammkapital",
        type: AccountType.EQUITY,
        subtype: AccountSubtype.SHARE_CAPITAL,
      },
      {
        id: "ret",
        code: "0860",
        name: "Gewinnvortrag",
        type: AccountType.EQUITY,
        subtype: AccountSubtype.RETAINED_EARNINGS,
      },
      {
        id: "draw",
        code: "1800",
        name: "Privatentnahmen",
        type: AccountType.EQUITY,
        subtype: AccountSubtype.OTHER,
      },
      {
        id: "contrib",
        code: "1890",
        name: "Privateinlagen",
        type: AccountType.EQUITY,
        subtype: AccountSubtype.OTHER,
      },
    ];

    expect(pickOwnerDrawingAccount(accounts)?.id).toBe("draw");
    expect(pickOwnerContributionAccount(accounts)?.id).toBe("contrib");
  });

  it("falls back to the single plain owner equity account when contributions and drawings share one account", () => {
    const accounts = [
      {
        id: "owner",
        code: "3100",
        name: "Owner drawings",
        type: AccountType.EQUITY,
        subtype: AccountSubtype.OTHER,
      },
    ];

    expect(pickOwnerDrawingAccount(accounts)?.id).toBe("owner");
    expect(pickOwnerContributionAccount(accounts)?.id).toBe("owner");
  });

  it("picks the Slovak sole trader account, not a statutory reserve", () => {
    const accounts = skNodes.map((node) => ({ ...node, id: node.code }));
    expect(pickOwnerDrawingAccount(accounts)?.id).toBe("491");
    expect(pickOwnerContributionAccount(accounts)?.id).toBe("491");
  });

  it("returns undefined for corporations with only share capital and retained earnings", () => {
    const accounts = [
      {
        id: "cap",
        code: "0800",
        name: "Stammkapital",
        type: AccountType.EQUITY,
        subtype: AccountSubtype.SHARE_CAPITAL,
      },
      {
        id: "ret",
        code: "0860",
        name: "Gewinnvortrag",
        type: AccountType.EQUITY,
        subtype: AccountSubtype.RETAINED_EARNINGS,
      },
    ];

    expect(pickOwnerDrawingAccount(accounts)).toBeUndefined();
    expect(pickOwnerContributionAccount(accounts)).toBeUndefined();
  });
});
