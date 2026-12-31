import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Povolené modely",
  description:
    "Vyberte, ktoré modely AI možno používať, pre všetkých alebo podľa roly, a ktoré sa spustia, keď si nikto nevybral.",
  revision: "Verzia týchto nastavení",
  saved: "Uložené. Platí od ďalšej požiadavky.",
  unsaved: "Zatiaľ neuložené",
  scope: {
    title: "Ktoré modely možno používať?",
    all: "Všetky, ktoré tu fungujú",
    allHint: "Nové modely sú k dispozícii hneď, ako ich poskytovateľ ponúkne.",
    selected: "Len tie, ktoré vyberiem",
    selectedHint:
      "Platí pre chat, API, agentov, obrázky a zvuk, aj pre administrátorov. Každý model môžete sprístupniť len niektorým rolám.",
  },
  kinds: {
    chat: "Chat",
    image: "Obrázky",
    video: "Video",
    music: "Hudba",
    voice: "Čítanie nahlas",
    transcription: "Diktovanie",
    sound: "Zvukové efekty",
    enlarge: "Zväčšovanie obrázkov a videí",
    search: "Hľadanie v poznámkach a súboroch",
  },
  defaults: {
    title: "Predvolené modely",
    hint: "Spustia sa, keď si človek nevybral model.",
    automatic: "Automaticky: {{model}}",
    none: "Žiadny povolený model",
    search: "Hľadať model",
  },
  list: {
    title: "Modely",
    search: "Hľadať podľa modelu alebo poskytovateľa",
    allKinds: "Všetky",
    provider: "Poskytovateľ",
    allProviders: "Všetci poskytovatelia",
    approvedOnly: "Len povolené",
    count: "Povolené: {{approved}} z {{total}}",
    approveShown: "Povoliť všetky zobrazené",
    removeShown: "Zakázať všetky zobrazené",
    approve: "Povoliť {{model}}",
    everyone: "Všetci",
    mixed: "Pri modeloch rôzne",
    whoShown: "Kto môže používať zobrazené povolené modely",
    who: "Kto môže používať {{model}}",
    noProvider: "Chýba kľúč k poskytovateľovi tohto modelu",
    empty: "Hľadaniu nezodpovedá žiadny model.",
    nothingRuns: "Zatiaľ tu nefunguje žiadny model",
    nothingRunsHint:
      "Najprv pripojte poskytovateľa. Jeho modely sa potom zobrazia tu.",
    connect: "Pripojiť poskytovateľa",
    showMore: "Zobraziť ďalšie: {{count}}",
  },
  save: {
    title: "Uložiť povolené modely",
    description:
      "Nastavte, ktoré modely možno používať a ktoré sú predvolené. Vynechajte, čo má zostať rovnaké.",
    submit: "Uložiť",
    discard: "Zahodiť",
    onlyApproved:
      "True: fungujú len povolené modely. False: povolený je každý model, ktorý tu funguje.",
    approved:
      "Úplný zoznam povolených modelov. Bez rolí ich môže používať každý.",
    defaults:
      "ID modelu pre úlohu (chat, image, video, music, voice, transcription). Null vráti automatický výber.",
    expectedRevision:
      "Verzia, ktorú ste čítali predtým. Ak nastavenia medzitým niekto zmenil, neuložia sa.",
  },
  errors: {
    chatApprovalNeeded:
      "Nové chaty potrebujú model, ktorý môžu používať všetci. V zozname nižšie povoľte jeden model na chat všetkým.",
    invalid: "Skontrolujte vybrané modely.",
    failed: "Nastavenia sa nepodarilo načítať alebo uložiť. Skúste to znova.",
    adminsOnly: "Zmeniť to môžu len administrátori.",
    changed:
      "Niekto medzitým zmenil tieto nastavenia. Obnovte stránku a skúste to znova.",
    unknownModel: "Model {{model}} tu neexistuje.",
    nothingApproved: "Najprv povoľte aspoň jeden model.",
    defaultNotApproved:
      "{{model}} nemôže byť predvolený. Najprv ho povoľte pre všetkých.",
    chatDefaultNeeded:
      "Nové chaty potrebujú model, ktorý môžu používať všetci. Vyberte ho ako predvolený pre chat.",
  },
};
