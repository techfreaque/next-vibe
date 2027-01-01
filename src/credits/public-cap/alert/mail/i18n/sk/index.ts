import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Bezplatné požiadavky krátko čakali",
  hourClosed: "Hodinový bezplatný limit sa vyčerpal",
  resumed: "Bezplatný prístup sa obnovoval postupne",
  onPace:
    "Netreba zasahovať. O {{time}} bolo využitých {{percent}} denného limitu, podľa plánu.",
  delayed: "Oneskorené pokusy",
  previousHour: "Predchádzajúca hodina: {{count}}",
  visitors: "Čakajúci návštevníci",
  waitOffered: "Oznámené čakanie",
  waitMax: "Najviac {{duration}}",
  abandoned: "Do {{hours}} hodín sa nezaznamenala žiadna aktivita v čete",
  notMeasured: "Nemeria sa",
  delayedByHour: "Oneskorené pokusy podľa hodiny",
  peak: "Najviac oneskorení o {{time}}, celkom {{count}} pokusov.",
  quotaUsed: "Využitý bezplatný limit",
  reviewPace:
    "Skontrolujte denný limit, ak má bezplatný prístup vydržať do obnovenia.",
  projection: "Pri tomto tempe sa minie približne o {{time}}.",
  monitor: "Zatiaľ netreba zasahovať.",
  closed:
    "Bezplatný prístup sa obnoví o {{time}}. Zakúpené kredity zostávajú použiteľné.",
  pace: "Kredity za hodinu",
  action: "Čo urobiť",
  review: "Skontrolujte limit, ak sa má bezplatný prístup obnoviť skôr.",
  zone: "Časové pásmo",
  reset: "Obnovenie limitu",
  allowance: "Limit kreditov",
  report: {
    runsOut: {
      subject:
        "Bezplatné kredity sa minú okolo {{time}}, bez odpovede by zostalo asi {{count}} nových ľudí",
      subjectShort: "Bezplatné kredity sa minú okolo {{time}}",
      summary:
        "O {{now}} je minutých {{used}} z {{cap}} dnešných bezplatných kreditov. Pri tempe posledných hodín zvyšok vydrží asi do {{time}}. Do obnovenia o {{reset}} bude chýbať {{hours}} hod.",
      ifNothing:
        "Asi od {{time}} do {{reset}} nikto nedostane bezplatnú odpoveď. Kupujúcich sa to netýka.",
    },
    usedUp: {
      subject:
        "Bezplatné kredity sa minuli, do {{reset}} žiadne bezplatné odpovede",
      summary:
        "Všetkých {{cap}} dnešných bezplatných kreditov sa minulo o {{time}}. Bezplatný čet sa otvorí o {{reset}}.",
      ifNothing:
        "Bezplatný čet zostane zatvorený do {{reset}}. Kupujúcich sa to netýka.",
    },
    solved: {
      subject: "Vyriešené: bezplatné kredity opäť stačia",
      summary:
        "Minulo sa {{used}} z {{cap}} bezplatných kreditov. Noví ľudia bez odpovede v ten deň: {{count}}.",
    },
    effects: {
      without: "Noví ľudia dnes bez odpovede",
      waited: "Vracajúci sa ľudia, ktorí dnes čakali",
      people: "Ľudia s bezplatnými odpoveďami",
      signups: "Nové účty",
      buyers: "Bezplatné kredity, ktoré dnes minuli kupujúci",
      all: "Všetky bezplatné kredity dnes, aj s kupujúcimi",
      allOf: "{{total}} z najviac {{ceiling}}",
      cost: "Cena bezplatných kreditov",
      newPerHour: "Noví ľudia s odpoveďou za hodinu",
    },
    cause: {
      people: "Viac ľudí ako včera o tomto čase: {{now}} namiesto {{before}}.",
      use: "Každý míňa viac ako včera: {{now}} kreditov namiesto {{before}}.",
      cap: "Ľudí aj spotreby je ako včera. {{cap}} kreditov denne na to nestačí.",
      unknown: "Zo včerajška nie je s čím porovnať.",
      group: "{{name}}: {{now}} kreditov, včera {{before}}",
    },
    raise: {
      title: "Zvýšiť bezplatné kredity na {{cap}} denne",
      effect:
        "Platí hneď a zostane do ďalšej zmeny. Stojí najviac o {{usd}} denne navyše.",
      enough: "Pri súčasnom tempe to vydrží do obnovenia.",
      short:
        "Aj tak sa minú okolo {{time}}. Nad {{limit}} treba súhlas majiteľa.",
      link: "Zmeniť množstvo",
    },
    waves: {
      title: "Overiť, či sú nové účty skutoční ľudia",
      effect:
        "Dnes {{now}} nových účtov, včera {{before}}. Ukáže vlny registrácií za posledné 2 dni a nič nezmení.",
      link: "Vlny registrácií",
    },
    look: {
      title: "Pozrieť, kto míňa bezplatné kredity",
      effect: "Ukáže dnešné čísla a nič nezmení.",
    },
  },
};
