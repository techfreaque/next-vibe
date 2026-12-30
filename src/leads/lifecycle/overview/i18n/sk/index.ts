import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Životný cyklus",
  preview: "Náhľad zaradenia nových účtov",
  settings: "Nastavenia",
  refresh: "Obnoviť prehľad",
  loading: "Načítava sa stav životného cyklu…",
  journeys: "E-mailové cesty",
  activeHelp:
    "Aktívne zaradenia zahŕňajú aj kontakty, ktoré čakajú na ďalší krok.",
  activeCount: "{{count}} aktívnych",
  noJourneys: "Žiadne cesty na zobrazenie.",
  steps: "Kroky cesty",
  enrolled: "Zaradenia celkom",
  sent: "Odoslané e-maily",
  sent24h: "Odoslané za posledných 24 hodín",
  paid: "Zaplatili do 7 dní od e-mailu",
  pausedTitle: "Plánované odosielanie je pozastavené",
  runningTitle: "Plánované odosielanie je zapnuté",
  pausedBody:
    "Plánované zaraďovanie a odosielanie je pozastavené. Stále si môžeš pozrieť náhľad alebo ručne zaradiť nové účty, ktoré spĺňajú podmienky.",
  noSendsTitle: "E-maily zo sérií sú vypnuté",
  noSendsBody:
    "Limit na jedno spustenie je 0, preto neodíde žiadny e-mail zo sérií. Kontakty sa zaraďujú ďalej a upozornenia na neúspešnú platbu chodia ďalej.",
  runningBody:
    "Plánované spustenia zaraďujú kontakty, ktoré spĺňajú podmienky, a spracujú e-maily pripravené na odoslanie.",
  interval: "Minimálny odstup medzi e-mailmi v hodinách",
  sendLimit: "Limit odoslaní pri jednom spustení",
  window: "Obdobie automatického zaradenia v dňoch",
  consent: "Marketingový súhlas majiteľov účtov",
  consentOn: "Povinný",
  consentOff: "Voliteľný",
  pause: "Pozastaviť plánované odosielanie",
  resume: "Obnoviť plánované odosielanie",
  pauseHelp:
    "Plánované spustenia prestanú zaraďovať kontakty a odosielať e-maily. Existujúce zaradenia zostanú zachované.",
  resumeHelp:
    "Plánované spustenia môžu znova zaraďovať kontakty, ktoré spĺňajú podmienky, a odosielať pripravené e-maily.",
  saving: "Ukladá sa…",
  saveError: "Plánované odosielanie sa nepodarilo zmeniť",
};
