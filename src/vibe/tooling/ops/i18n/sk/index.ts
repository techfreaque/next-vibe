import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prevádzkový prehľad",
  description:
    "Skontrolujte otvorené projektové úlohy, programovacích agentov, limity a nevyriešené záznamy.",
  read: "Načítať prehľad",
  instance: "Produkčná inštancia",
  instanceDescription: "Prázdne pole použije nastavenú produkčnú inštanciu.",
  refresh: "Obnoviť limity",
  refreshDescription: "Ak sú uložené údaje zastarané, vyžiadajte nové merania.",
  snapshot: "Prehľad",
  tasks: "Otvorené projektové úlohy",
  agents: "Programovací agenti a najnovšie výsledky",
  quota: "Limity predplatného",
  errors: "Nevyriešené záznamy",
  errorDescription:
    "Spočítajte skupiny nevyriešených chýb a upozornení bez načítania ich obsahu.",
  open: "Otvorené skupiny",
  recent: "Zaznamenané za poslednú hodinu",
  unavailable: "Nedostupné",
  local: "Miestne",
  shown: "Zobrazených {{shown}} z {{total}}",
  recommendation: "Odporúčaný zdroj",
  error: "Prevádzkové údaje sa nepodarilo načítať.",
  deploy: "Verzia v produkcii",
  head: "Lokálny HEAD",
  deployed: "Spustená verzia",
  commitsAhead: "Commity od nasadenia",
  stale: "Zastarané meranie",
  started: "Spustené",
  readOnlyQuery: "Dotaz len na čítanie",
  quotaAge: "Meranie spred {{hours}} h",
  hosterWork: "Údržba hostingu",
  hosterQuiet: "Žiadna ohlásená",
  release: {
    title: "Nasadenie do produkcie",
    description:
      "Skontrolujte commit, aktualizujte oba produkčné uzly a overte nasadenie cez oba vstupné body.",
    commit: "Commit",
    mode: "Akcia",
    modeDescription:
      "Overte živé nasadenie, skontrolujte alebo nasaďte commit, pokračujte v prerušenom nasadení či návrate alebo sa vráťte k uloženému predchádzajúcemu obrazu. Návrat vyprázdni a obnoví uzly po jednom a potom overí oba. browserTests spustí testy v prehliadači, ktoré nespúšťa žiadne vydanie.",
    commitDescription:
      "Commit na kontrolu, nasadenie alebo overenie. Pri návrate nechajte HEAD, použije sa uložený obraz, alebo zadajte verziu, ku ktorej sa chcete vrátiť.",
    checked: "Commit prešiel kontrolou nasadenia",
    verified: "Oba uzly aj vstupné body boli overené",
    complete: "Nasadenie je hotové",
    blocked: "Nasadenie vyžaduje pozornosť",
    includes: "Musí obsahovať",
    includesDescription:
      "Commity, ktoré musia byť v tomto nasadení, oddelené čiarkami. Ak niektorý chýba alebo bol vrátený, nasadenie sa zastaví.",
    excludes: "Nesmie obsahovať",
    excludesDescription:
      "Pozdržané commity, oddelené čiarkami. Ak niektorý obsahuje a nebol vrátený, nasadenie sa zastaví.",
    toolCommit: "Commit nástroja",
    toolCommitDescription:
      "Nasadí nástrojom z tohto commitu a odošle obraz z druhého. Nespustí sa, ak sa líšia mimo src/vibe/tooling.",
    toolCommitDiffers:
      "Commit nástroja sa líši od nasadzovaného commitu mimo src/vibe/tooling alebo jeden z nich neexistuje.",
    newMigrations: "Nové migrácie",
    newMigrationsDescription:
      "Koľko migrácií toto nasadenie pridá do živej databázy. Ak počet nesedí, zastaví sa a vymenuje ich.",
    held: "Nasadenia sú pozastavené.",
    commitMissing:
      "V commite chýbajú zmeny, ktoré toto nasadenie musí obsahovať:",
    heldCommitPresent: "Commit obsahuje pozdržané zmeny:",
    heldCommitUnknown:
      "Tieto pozdržané commity nie sú na vetve, takže nie je isté, že zmena chýba. Zadajte ich aktuálne ID:",
    migrationsMissing:
      "Živá databáza má migrácie, ktoré v tomto commite chýbajú, použité:",
    migrationsUnexpected:
      "Počet nových migrácií sa líši od očakávaného. Skontrolujte ich a zadajte ich počet cez --newMigrations:",
    nodeMismatch: "Spustené uzly nezodpovedajú cieľovému commitu.",
    browserFailed:
      "Kontrola v prehliadači zlyhala na aspoň jednom vstupnom bode.",
    edgeReportFailed: "Nepodarilo sa prečítať hlásenie chýb vstupných bodov.",
    rollFailed: "Nasadenie zlyhalo. Pozrite si záznam image-push.",
    interruptedRoll:
      "Nasadenie sa začalo. Pred ďalším pokusom skontrolujte oba uzly.",
    browser: "Úspešné kontroly v prehliadači · S1 {{s1}} · S2 {{s2}}",
    edge: "Odpovede používateľom · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    pageLimit:
      "{{count}} z odpovedí 503 je limit pre nápor návštev bez prihlásenia. Dostali stránku, ktorá sa sama obnoví.",
    site: {
      current: "{{site}}: bez zmeny, verzia zostáva",
      shipped: "{{site}}: nová verzia beží na S2",
      failed: "{{site}}: nasadenie zlyhalo, beží predošlá verzia",
    },
    configMissing: "Nakonfigurujte oba HA uzly a overovacie príkazy.",
    locked: "Prebieha iná operácia nasadenia.",
    noCheckpoint:
      "Pre tento commit nie je uložené žiadne nasadenie ani návrat.",
    duringMaintenance: "Nasadiť počas prác hostingu",
    duringMaintenanceDescription:
      "Dôvod, prečo pokračovať, aj keď stránka so stavom hostingu ohlasuje práce na serveroch teraz alebo do dvoch hodín. Dôvod sa zapíše do záznamu. Ak je pole prázdne, nasadenie sa vtedy zastaví.",
    hosterMaintenance:
      'Hosting pracuje na serveroch teraz alebo do dvoch hodín. Spustite znova neskôr alebo pokračujte s --duringMaintenance="<dôvod>":',
    takeover: "Prevziať mŕtve nasadenie",
    takeoverDescription:
      "Prevezme zámok uzla po nasadení, ktoré spadlo a neuvoľnilo ho. Funguje, len ak 2 minúty nejaví známky života a žiadny jeho krok už na uzle nebeží.",
    rollbackNodes: "Uzly zahrnuté do návratu: {{nodes}}",
    migrationsSince:
      "Databáza obsahuje migrácie, ktoré táto verzia nepozná: {{migrations}}. Starší kód beží na novšej schéme.",
    migrationsUnknown:
      "Nepodarilo sa zistiť, či od tejto verzie prebehli migrácie. Skontrolujte schému, kým sa spoľahnete na starší kód.",
    nodeUnavailable:
      "Kontajnery aplikácie na oboch uzloch sa nepodarilo prečítať. Tento krok nič nezmenil.",
    noRollbackImage:
      "Jeden z uzlov nemá uložený obraz na návrat. Nasaďte radšej opravený commit.",
    rollbackIsRunning: "Uložený obraz na návrat už beží.",
    rollbackAmbiguous:
      "Uzly nemajú spoločnú verziu, ku ktorej sa dá vrátiť. Zadajte ju cez --commit.",
    rollbackChanged:
      "Na jednom z uzlov teraz beží obraz mimo tohto návratu. Začnite nový návrat alebo nasaďte commit.",
    rollbackFailed:
      "Návrat sa zastavil. Pozrite si záznam vyprázdňovania a pokračujte s --mode=resume.",
  },
};
