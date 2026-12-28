import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Účet",
  title: "Over si e-mail",
  titleShort: "Overiť e-mail",
  description:
    "Potvrď e-mailovú adresu odkazom, ktorý sme ti poslali. Ak chceš nový odkaz, zavolaj nástroj bez tokenu.",
  tag: "verify-email",
  token: {
    label: "Overovací token",
    description:
      "Token z odkazu v overovacom e-maile. Ak chceš nový e-mail, nechaj pole prázdne.",
    placeholder: "Token z e-mailu",
  },
  response: {
    verified: "Overené",
    message: "Stav",
    email: "E-mail",
    emailChanged: "E-mailová adresa sa zmenila",
  },
  widget: {
    heroTitle: "Potvrď e-mail",
    heroDescription: "Jediným kliknutím overíš svoju adresu.",
    confirmButton: "Overiť môj e-mail",
    confirming: "Overuje sa…",
    doneTitle: "E-mail overený",
    doneDescription: "E-mailová adresa je potvrdená. Hotovo.",
    resend: "Poslať nový odkaz",
    continue: "Pokračovať",
    changedTitle: "E-mailová adresa sa zmenila",
    changedDescription:
      "Odteraz sa prihlasuj s adresou {{email}}. Pôvodná adresa sa už nepoužíva.",
  },
  accountChallenge: {
    settings: "Nastavenia účtu",
    prompt:
      "Zadaj šesťmiestny kód, ktorý sme poslali na {{email}}. Platí 30 minút. Adresu môžeš potvrdiť aj odkazom z e-mailu a potom sa znova prihlásiť.",
    mail: "Potvrď e-mailovú adresu odkazom nižšie. Pri prihlásení môžeš do 30 minút použiť aj tento kód.",
    notice:
      "Over svoju e-mailovú adresu {{email}}. Účet môžeš zatiaľ používať ďalej.",
    undeliverable:
      "E-mail na adresu {{email}} sa nepodarilo doručiť. Ak si prihlásený, skontroluj adresu v nastaveniach. Inak kontaktuj podporu.",
    invalid:
      "Kód je nesprávny alebo mu vypršala platnosť. Skontroluj najnovší e-mail alebo si vyžiadaj nový kód.",
    paced:
      "Tvoj poskytovateľ pošty od nás práve dostáva veľa správ. Skús to znova o minútu.",
    cooldown: "Pred vyžiadaním ďalšieho e-mailu počkaj päť minút.",
    dismiss: "Zavrieť",
  },
  creditsPrompt: {
    titleCredits:
      "Potvrď e-mail a získaj až {{count}} kreditov zadarmo mesačne",
    descriptionCredits:
      "Otvor odkaz, ktorý sme ti poslali. Neprišiel? Nechaj si poslať nový.",
    title: "Potvrdiť e-mail",
    description: "Otvor odkaz z e-mailu a skontroluj si dostupné kredity.",
    resend: "Poslať odkaz znova",
    sending: "Odosiela sa…",
    sent: "Odkaz sme poslali na {{email}}. Skontroluj aj priečinok so spamom.",
  },
  email: {
    subject: "Potvrď e-mailovú adresu pre {{appName}}",
    title: "Potvrď e-mail",
    previewText: "Potvrď e-mailovú adresu a dokonči vytvorenie účtu.",
    greeting: "Ahoj, {{name}},",
    body: "Po potvrdení môžeš s účtom využiť až {{credits}} bezplatných kreditov mesačne. Platobnú kartu nepotrebuješ.",
    newsletter:
      "Tento odkaz potvrdí aj odber noviniek. Po prihlásení si môžeš overiť, či tvoj účet dostal bonus.",
    button: "Potvrdiť e-mail",
    reminder: {
      subject: "Tvoj e-mail stále čaká na potvrdenie",
      previewText: "Klikni na odkaz a potvrď svoju adresu.",
      body: "Over svoj účet v {{appName}} cez odkaz nižšie. Potom sa prihlás a skontroluj si zostatok kreditov.",
    },
    expiry:
      "Počet dní platnosti odkazu: {{days}}. Ak si si účet nevytvoril, tento e-mail môžeš ignorovať.",
    signoff: "Tím {{appName}}",
  },
  changedNotice: {
    subject: "E-mailová adresa tvojho účtu {{appName}} sa zmenila",
    title: "Tvoja e-mailová adresa sa zmenila",
    previewText: "Tvoj účet {{appName}} už túto adresu nepoužíva.",
    greeting: "Ahoj, {{name}},",
    body: "tvoj účet {{appName}} odteraz používa adresu {{email}}. Adresou {{oldEmail}} sa už neprihlásiš a e-maily k účtu ti budú chodiť na novú adresu.",
    notYouTitle: "Nebol si to ty?",
    notYou:
      "K tvojmu účtu sa možno dostal niekto iný. Odpovedz na tento e-mail alebo hneď napíš našej podpore, aby sme zmenu preverili a účet zabezpečili.",
    button: "Kontaktovať podporu",
    signoff: "Tím {{appName}}",
  },
  emailTemplates: {
    name: "Overenie e-mailovej adresy",
    description:
      "E-mail na overenie adresy účtu sa odosiela po registrácii alebo na požiadanie",
    category: "Účet",
  },
  errors: {
    emailTaken:
      "Adresu už používa iný účet. Tvoja e-mailová adresa sa nezmenila.",
    invalidToken:
      "Overovací odkaz je neplatný alebo mu vypršala platnosť. V nastaveniach si vyžiadaj nový.",
    userNotFound: "Účet sa nenašiel.",
    failed: "E-mail sa nepodarilo overiť.",
    needLogin: "Ak chceš nový overovací e-mail, prihlás sa.",
    validation: {
      title: "Chyba kontroly údajov",
      description: "Skontroluj zadané údaje a skús to znova",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihlás sa a vyžiadaj si nový overovací e-mail",
    },
    server: {
      title: "Chyba servera",
      description: "Overenie zlyhalo pre chybu servera",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neočakávaná chyba",
    },
    network: {
      title: "Chyba siete",
      description: "Sieťové pripojenie zlyhalo",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáš na to oprávnenie",
    },
    notFound: {
      title: "Nenájdené",
      description: "Nepodarilo sa nájsť účet",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máš neuložené zmeny",
    },
    conflict: {
      title: "Konflikt údajov",
      description: "Vyskytol sa konflikt",
    },
  },
  success: {
    title: "Hotovo",
    description: "Stav overenia e-mailu sa aktualizoval",
    verified: "Tvoj e-mail je overený.",
    alreadyVerified: "Tvoj e-mail už je overený.",
    emailChanged: "Hotovo. Tvoja nová e-mailová adresa je {{email}}.",
    sent: "Overovací e-mail sme poslali. Skontroluj si schránku.",
  },
};
