import { describe, expect, it } from "bun:test";

import { suggestSignupEmail } from "./email-suggestion";

describe("suggestSignupEmail", () => {
  it("suggests the provider for one-keystroke typos of major domains", () => {
    // prod 2026-12-19 mail queue: codes to iclound.com waited for days.
    expect(suggestSignupEmail("ana@iclound.com")).toBe("ana@icloud.com");
    expect(suggestSignupEmail("ana@icluod.com")).toBe("ana@icloud.com");
    expect(suggestSignupEmail("ana@gmial.com")).toBe("ana@gmail.com");
    expect(suggestSignupEmail("ana@gamil.com")).toBe("ana@gmail.com");
    expect(suggestSignupEmail("ana@hotmial.com")).toBe("ana@hotmail.com");
    expect(suggestSignupEmail("ana@outlok.com")).toBe("ana@outlook.com");
    expect(suggestSignupEmail("ana@outlookk.com")).toBe("ana@outlook.com");
    expect(suggestSignupEmail("ana@protonmal.com")).toBe("ana@protonmail.com");
    expect(suggestSignupEmail("ana@gmail.con")).toBe("ana@gmail.com");
    expect(suggestSignupEmail("Ana.B@ICLOUND.COM")).toBe("Ana.B@icloud.com");
    // prod 2027-01-01: the relay gave up on a signup code to 153.com.
    expect(suggestSignupEmail("ana@153.com")).toBe("ana@163.com");
  });

  it("leaves real providers and unrelated domains alone", () => {
    for (const email of [
      "ana@gmail.com",
      "ana@mail.com",
      "ana@live.com",
      "ana@gmx.at",
      "ana@hotmail.de",
      "ana@yahoo.fr",
      "ana@me.com",
      "ana@company.example",
      "ana@ghoat.com",
    ]) {
      expect(suggestSignupEmail(email)).toBeNull();
    }
    expect(suggestSignupEmail("no-at-sign")).toBeNull();
    expect(suggestSignupEmail("a@b@c.com")).toBeNull();
  });
});
