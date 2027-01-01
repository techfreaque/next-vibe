import { expect, test } from "bun:test";
import { set } from "react-hook-form";

import contact from "@/contacts/partner/create/definition";

import { getRootFormErrorMessage, INVALID_HIDDEN_FIELD_ERROR } from "../widgets/interactive/form-alert/root-error";
import { createFormResolver } from "./form-resolver";
import { flattenFormErrors } from "./serialize-form-errors";

test("an empty form answers with sentences, also for messages a schema names by key", async () => {
  const resolve = createFormResolver(contact.POST, "de-DE");
  const { errors } = await resolve(
    { companyId: "00000000-0000-4000-8000-000000000001", name: "" },
    undefined,
    { fields: {}, shouldUseNativeValidation: false },
  );
  const said = flattenFormErrors(errors);
  expect(said.find(({ field }) => field === "name")?.message).toBe(
    "Trag den Namen ein.",
  );
  expect(said.filter(({ message }) => !message.includes(" "))).toEqual([]);

  // A field nobody can see is named with its reason, not with "reload".
  set(errors, "root", { type: INVALID_HIDDEN_FIELD_ERROR, message: "Name" });
  expect(String(getRootFormErrorMessage(errors, "de-DE"))).toBe("Prüfe „Name“. Trag den Namen ein.");
});
