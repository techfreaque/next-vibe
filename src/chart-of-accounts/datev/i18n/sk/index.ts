import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Odovzdať účtovnej kancelárii",
  titleShort: "Účtovná kancelária",
  description:
    "Jeden súbor so všetkými zápismi, odberateľmi, dodávateľmi a dokladmi vo formáte DATEV.",
  company: "Firma",
  from: "Od",
  to: "Do",
  unsupported:
    "DATEV pracuje s nemeckými osnovami SKR03 a SKR04. Táto firma má inú, preto odovzdaj export denníka.",
  openJournalExport: "Otvoriť export denníka",
  back: "Späť",
  tag: "DATEV",
  numbersTitle: "Čísla od tvojej kancelárie",
  numbersHint: "Vypýtaj si obe čísla od daňového poradcu. Zadáš ich len raz.",
  consultantNumber: "Číslo poradcu (Beraternummer)",
  clientNumber: "Číslo klienta (Mandantennummer)",
  accountLength: "Počet číslic účtu",
  accountLengthHint: "Zvyčajne 4. Viac vyber len vtedy, keď to povie poradca.",
  save: "Uložiť",
  saved: "Uložené",
  accountsTitle: "Účty, ktoré poradca nepozná",
  accountsHint:
    "Tvoje účtovníctvo má niekoľko vlastných účtov. Raz urči, na ktorý účet DATEV patrí každý z nich. Ak si nie si istý, spýtaj sa poradcu.",
  datevAccount: "Účet DATEV",
  missingTitle: "Skôr než to pošleš",
  complete: "Nič nechýba.",
  show: "Zobraziť",
  missingNumbers: "Chýbajú obe čísla od tvojej kancelárie.",
  missingAccounts: "Účty bez účtu DATEV: {{count}}",
  missingEuro: "Zápisy bez sumy v eurách: {{count}}. Najprv doplň kurz.",
  missingEntries: "V tomto období nie sú zaúčtované žiadne zápisy.",
  missingTooMany:
    "Na jeden súbor je to priveľa zápisov. Vyber kratšie obdobie.",
  draftEntries: "Zápisy v koncepte: {{count}}. V súbore nie sú.",
  openBills: "Neschválené prijaté faktúry: {{count}}. V súbore nie sú.",
  draftInvoices: "Faktúry v koncepte: {{count}}. V súbore nie sú.",
  billsWithoutFile:
    "Prijaté faktúry bez dokladu: {{count}}. Poradca si ich vypýta.",
  withoutPartner:
    "Zápisy bez odberateľa alebo dodávateľa: {{count}}. Idú na spoločný účet „Diverse“.",
  separateTax:
    "Zápisy, v ktorých daň nevychádza zo súm: {{count}}. Odovzdajú sa riadok po riadku. Povedz o tom poradcovi.",
  rounding:
    "DATEV počíta daň sám. Zaokrúhlením sa môže líšiť spolu o {{amount}}.",
  postedSince:
    "Zápisy pridané od posledného odovzdania tohto obdobia: {{count}}",
  contentsTitle: "V súbore",
  bookings: "Zápisy",
  partners: "Odberatelia a dodávatelia",
  documents: "Doklady",
  contentsHint:
    "ZIP obsahuje tri súbory DATEV (zápisy, odberatelia a dodávatelia, názvy účtov) a druhý ZIP s dokladmi pre DATEV Belege online.",
  prepare: "Vytvoriť súbor",
  preparing: "Vytvára sa súbor",
  download: "Uložiť súbor",
  ready: "Súbor je hotový. Ulož ho a pošli účtovnej kancelárii.",
  blocked: "Najprv doplň, čo vyššie chýba.",
  historyTitle: "Doteraz odovzdané",
  exportTitle: "Vytvoriť súbory DATEV",
  exportDescription: "Vytvorí súbory DATEV za obdobie a zaznamená odovzdanie.",
  settingsTitle: "Uložiť čísla poradcu",
  settingsDescription:
    "Uloží čísla poradcu a účty DATEV, na ktoré patria vlastné účty firmy.",
  filename: "Názov súboru",
  contents: "Súbor",
  invalidRange:
    "Obdobie musí byť v jednom účtovnom roku a končiť po svojom začiatku.",
  wrongAccount: "{{account}} nie je účet DATEV. Zadaj štyri číslice.",
  numbersFull: "Pre odberateľov alebo dodávateľov už nie sú voľné čísla účtov.",
  documentFailed:
    "Doklad k {{number}} sa nedal prečítať, preto sa nič nevytvorilo. Otvor ho a skontroluj.",
  tooLarge:
    "Doklady za toto obdobie majú viac ako 60 MB. Vyber kratšie obdobie.",
  errorInvalid: "Skontroluj zadané údaje.",
  errorForbidden: "V tejto firme potrebuješ práva účtovníka.",
  errorNotFound: "Táto firma sa nenašla.",
  errorServer: "Nepodarilo sa. Skús to znova.",
  errorUnsaved: "Zmeny ešte nie sú uložené.",
  importTitle: "Zapísať zápisy od účtovnej kancelárie",
  importDescription:
    "Načíta súbor DATEV so zápismi (EXTF) od účtovnej kancelárie, ukáže každý zápis a po tvojom potvrdení ich zapíše.",
  importSection: "Zápisy od účtovnej kancelárie",
  importSectionHint:
    "Prišiel ti súbor DATEV so závierkovými zápismi alebo mzdami? Skontroluj ho tu a zapíš.",
  importFile: "Súbor DATEV",
  importFileHint:
    "Súbor so zápismi od účtovnej kancelárie v base64. Názov sa zvyčajne začína EXTF_Buchungsstapel.",
  importChoose: "Vybrať súbor",
  importOther: "Vybrať iný súbor",
  importDrop: "Zvyčajne sa volá EXTF_Buchungsstapel….csv",
  importEnter: "Zapísať zápisy",
  importEntering: "Zápisy sa zapisujú",
  importEntered: "Zapísané",
  importKnown: "Už v tvojich knihách: {{count}}. Vynechajú sa.",
  importNewAccounts: "Tieto účty pribudnú do účtovej osnovy:",
  importDone: "Zápisy sú v tvojich knihách: {{count}}",
  importShow: "Zobraziť zápisy",
  importCheck: "Kontrola súboru",
  importRows: "Zápisy v súbore",
  importMore: "Zobrazených je prvých {{count}}.",
  importTaxNote:
    "Daň z týchto zápisov sa nedostane do tvojho priznania DPH. Dohodni sa s daňovým poradcom, kto ju prizná.",
  importOpenItems:
    "Platby v súbore neuhradia otvorené faktúry. Spáruj ich v banke.",
  importDay: "Dátum",
  importText: "Text",
  importDebit: "MD",
  importCredit: "D",
  importAmount: "Suma",
  importTax: "Daň",
  importNotDatev:
    "Toto nie je súbor DATEV. Popros kanceláriu o zápisy vo formáte DATEV.",
  importOtherKind:
    "Tento súbor DATEV obsahuje {{kind}}, nie zápisy. Popros o súbor so zápismi.",
  importTooMany:
    "Súbor môže mať najviac {{max}} zápisov. Popros o kratšie obdobia.",
  importBlocked:
    "Tieto zápisy sa ešte nedajú zapísať. Skontroluj súbor a uvidíš prečo.",
  importTooLarge: "Súbor je väčší ako 4 MB.",
  issueClient: "Súbor patrí inému klientovi ({{values}}). Over, či je tvoj.",
  issueChart:
    "Súbor používa {{values}}, tvoje knihy inú osnovu. Popros o súbor v tvojej.",
  issueImported: "Tento súbor je už zapísaný.",
  issueUnreadable: "Riadky bez platnej sumy, účtu alebo dátumu: {{values}}",
  issueEuro: "Riadky v inej mene bez sumy v eurách: {{values}}",
  issueAccounts:
    "Tieto účty v tvojich knihách chýbajú: {{values}}. Pridaj ich do účtovej osnovy a vyber súbor znova.",
  issueKeys:
    "Daňové kľúče, ktoré nevieme zapísať, riadok (kľúč): {{values}}. Popros o tieto riadky so samostatnými účtami dane.",
  issuePeriod: "Pre tieto dni nie je otvorené obdobie: {{values}}",
};
