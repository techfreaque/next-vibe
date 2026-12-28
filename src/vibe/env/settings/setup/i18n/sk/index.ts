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
    body: "Nastavte si vlastné prihlasovacie údaje správcu a pripojte poskytovateľa AI. O dve minúty môžete začať četovať.",
    inProgress:
      "Nastavenie tejto inštancie už začalo. Dokončite ho po prihlásení ako správca.",
    failed:
      "Predvolenými údajmi správcu sa nepodarilo prihlásiť. Ak ste ich už zmenili, použite vlastné údaje.",
    start: "Spustiť nastavenie",
    starting: "Spúšťa sa",
    signIn: "Prihlásiť sa ako správca",
  },
  readOnly: {
    title: "Nastavenia sú tu iba na čítanie",
    body: "Inštancia preberá nastavenia z prostredia nasadenia. Upravte ich priamo v danom prostredí a potom inštanciu reštartujte.",
  },
  admin: {
    confirm: "Zopakujte heslo",
    save: "Uložiť a pokračovať",
    errors: {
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
