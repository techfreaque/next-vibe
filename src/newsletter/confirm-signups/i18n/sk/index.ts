import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Potvrdiť novinky z registrácie",
  description:
    "Potvrdí odber noviniek ľuďom, ktorí ho zaškrtli pri registrácii a potvrdili adresu, ale nikdy neklikli na odkaz v e-maile. Nič neodosiela.",
  failed: "Beh zastavila chyba. Spusti ho znova: hotové ostáva hotové.",
  otherRun: "Iný beh ešte pracuje. Počkaj, kým skončí.",
  complete: "Hotovo.",
  dryRun: "Iba náhľad",
  dryRunHelp: "Spočíta ľudí a nič nezmení.",
  undoRun: "Vrátiť beh späť",
  undoRunHelp: "Vlož názov behu a jeho ľudia budú znova nepotvrdení.",
  limit: "Najviac",
  limitHelp: "Koľko ľudí tento beh potvrdí.",
  run: "Beh",
  found: "Nájdení ľudia",
  changed: "Zmenení ľudia",
  heldWave: "Vynechané: automatické registrácie",
  heldBanned: "Vynechané: zablokované účty",
  heldSuppressed: "Vynechané: odhlásení, sťažnosti alebo blokovaní",
  heldUndeliverable: "Vynechané: nedoručiteľná adresa",
  heldOtherAddress: "Vynechané: iná adresa než v účte",
};
