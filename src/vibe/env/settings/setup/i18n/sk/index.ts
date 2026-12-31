import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Nastavenie {{appName}}",
    description: "Úvodné nastavenie vlastnej inštancie.",
  },
  stepOf: "Krok {{current}} z {{total}}",
  back: "Obnovený",
  continue: "Pokračovať",
  getKey: "Získať kľúč",
  restart: {
    title: "Používajú sa nové nastavenia",
    reload: "Obnoviť stránku",
  },
  welcome: {
    title: "Vaša inštancia je spustená.",
    inProgress:
      "Nastavenie tejto inštancie už začalo. Dokončite ho po prihlásení ako správca.",
    start: "Spustiť nastavenie",
    signIn: "Prihlásiť sa ako správca",
  },
  readOnly: {
    title: "Nastavenia sú tu iba na čítanie",
    body: "Inštancia preberá nastavenia z prostredia nasadenia. Upravte ich priamo v danom prostredí a potom inštanciu reštartujte.",
  },
  admin: {
    title: "Vytvorte správcu",
    shippedPassword:
      "Táto inštalácia mala ešte pôvodné heslo. Ktokoľvek si ho môže nájsť, preto už neplatí. Nastavte si vlastné a pokračujte. Vaše údaje zostanú.",
    body: "Tento účet spravuje celú inštaláciu. Zvoľte si vlastný e-mail a vlastné heslo.",
    code: "Jednorazový kód",
    codeHint:
      "Nájdete ho v logu servera spolu s odkazom na túto stránku. Pri každom spustení je nový.",
    email: "E-mail",
    password: "Heslo",
    confirm: "Zopakujte heslo",
    save: "Uložiť a pokračovať",
    saving: "Vytvára sa účet",
    created: "Správca je vytvorený",
    log: "Táto inštalácia ešte nikomu nepatrí. Jednorazový kód: {{code}} Správcu vytvoríte tu: {{url}}",
    errors: {
      code: "Kód nie je správny. Skopírujte ho z logu servera.",
      newCode: "Priveľa pokusov. V logu servera je teraz nový kód.",
      emailTaken: "Tento e-mail patrí inému účtu. Zadajte iný.",
      closed: "Táto inštalácia už má správcu. Prihláste sa.",
      failed: "Účet sa nepodarilo vytvoriť. Dôvod je v logu servera.",
      email: "Zadajte platnú e-mailovú adresu.",
      passwordShort: "Použite aspoň 8 znakov.",
      passwordDefault: "Zvoľte si vlastné heslo odlišné od predvoleného.",
      mismatch: "Heslá sa nezhodujú.",
    },
  },
  extras: {
    skipFinish: "Preskočiť a dokončiť",
    finish: "Dokončiť nastavenie",
    errors: {
      s3Incomplete:
        "Pre úložisko S3 zadajte koncový bod, región, názov kontajnera (bucket) a oba kľúče.",
    },
  },
  done: {
    title: "Všetko je pripravené",
    body: "Vaša inštancia je nastavená a máte ju pod kontrolou.",
    admin: "Prihlásenie správcu: {{email}}",
    aiUnbottled: "AI: váš účet na unbottled.ai",
    aiKeys: "AI: vaše kľúče poskytovateľov",
    aiClaude: "AI: Claude Code na tomto zariadení",
    aiNone:
      "Zatiaľ ste nepripojili žiadnu AI. Na čet potrebujete aspoň jedného poskytovateľa. Kedykoľvek ho môžete pridať v nastaveniach správcu.",
    start: "Začať četovať",
    later: "Všetky tieto voľby môžete neskôr zmeniť v nastaveniach správcu.",
  },
};
