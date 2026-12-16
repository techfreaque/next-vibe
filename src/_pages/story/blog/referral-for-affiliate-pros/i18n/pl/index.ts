import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Jestem marketerem afiliacyjnym. Co różni subskrypcje AI?",
    description:
      "Dla doświadczonych afiliantów: dlaczego polecenia subskrypcji AI opłacają się bardziej na dłuższą metę i jak bonus za skill oraz upline zmieniają rachunek.",
    category: "Program polecający",
    imageAlt: "Wykres pokazujący wzrost cyklicznych przychodów w czasie",
    keywords:
      "marketing afiliacyjny AI, cykliczne prowizje, program afiliacyjny SaaS, polecenie unbottled ai",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Dla profesjonalistów afiliacyjnych",
    readTime: "6 min czytania",
    title: "Jestem marketerem afiliacyjnym. Co różni subskrypcje AI?",
    subtitle:
      "Wiesz, jak działają programy afiliacyjne. Oto co sprawia, że ten jest wart uwagi.",
  },
  recurringMath: {
    title: "Matematyka cyklicznych przychodów",
    p1: "Większość programów afiliacyjnych płaci raz. E-commerce: jeden procent od sprzedaży. Test oprogramowania: stała opłata przy ulepszeniu. {{appName}} płaci {{directPct}} każdej płatności subskrypcyjnej: co miesiąc, wiecznie. To fundamentalnie zmienia matematykę.",
    p2: "Punkt wyjścia to Starter za {{planPrice}}/mies. Przy {{directPct}} bezpośrednio to {{planEarn}}/mies. za polecenie. Nieekscytujące. Ale tu zmienia się matematyka:",
    powerUserTitle: "Mnożnik power userów",
    powerUserBody:
      "Deweloperzy i intensywni użytkownicy AI korzystają z agentów, API oraz generowania obrazów i wideo ponad plan i dokupują pakiety kredytów. Power user wydający {{powerSpend}}/mies. daje Ci {{powerEarn}}/mies. cyklicznie. Tyle, co {{powerVsPlan}} poleceń planu naraz.",
    floorTitle: "ARPU rośnie wraz z platformą",
    floorBody:
      "Za każdym razem, gdy {{appName}} dodaje modele, funkcje lub modalności, istniejący subskrybenci wydają więcej. Polecenia sprzed sześciu miesięcy są dziś warte więcej niż wtedy, bez żadnej dodatkowej pracy z Twojej strony.",
    tableHeaderProfile: "Profil użytkownika",
    tableHeaderSpend: "Miesięczne wydatki",
    tableHeaderYouEarn: "Zarabiasz/mies.",
    row1Profile: "Subskrybent Startera",
    row1Spend: "{{planPrice}}",
    row1Earn: "{{planEarn}}",
    row2Profile: "Starter + 1 pakiet kredytów",
    row2Spend: "{{plusPackSpend}}",
    row2Earn: "{{plusPackEarn}}",
    row3Profile: "Intensywny użytkownik: Starter + {{heavyPacks}} pakiety",
    row3Spend: "{{heavySpend}}",
    row3Earn: "{{heavyEarn}}",
    row4Profile: "Power user: Starter + {{powerPacks}} pakietów",
    row4Spend: "{{powerSpend}}",
    row4Earn: "{{powerEarn}}",
  },
  structure: {
    title: "Pełna struktura prowizji",
    p1: "Bezpośrednie polecenie: {{directPct}} każdej płatności od osób, które polecasz bezpośrednio. To zawsze Twoje, wiecznie, niezależnie od wszystkiego innego.",
    p2: "Bonus za skill: jeśli ktoś zarejestruje się przez link innego członka do skilla, który opublikowałeś/aś, zarabiasz {{skillBonusPct}} od jego płatności, niezależnie od {{directPct}} dla tego członka. Skille to konfigurowalne ustawienia AI, które każdy może tworzyć i publikować. Kluczowy szczegół dla affiliate profesjonalistów: zarabiasz {{skillBonusPct}} jako autor skilla, nawet gdy ktoś inny udostępnia Twój link. Użytkownik odkrywa Twój skill w katalogu i przekazuje go dalej i tak zostaniesz zaliczony. Platforma śledzi autorstwo skilla, nie kto dystrybuował link. Pasywna atrybucja, którą nie musisz aktywnie zarządzać.",
    p3: "Łańcuch wielopoziomowy: dodatkowa {{uplinePct}} pula jest rozdzielana na do 5 poziomów łańcucha poleceń, z geometrycznym spadkiem, każdy poziom zarabia połowę poziomu powyżej. Polecenia Twoich poleceń przynoszą Ci ~{{skillBonusPct}}, ich polecenia ~{{level3Pct}} itd. Maksymalna łączna wypłata dla wszystkich: ~{{totalPct}} jednej płatności.",
    p4: "Uczciwe wyjaśnienie: bonusy łańcucha szybko maleją. Prawdziwy dochód to {{directPct}} bezpośrednio + {{skillBonusPct}} skill. Nie buduj strategii wokół głębokości wielopoziomowej: buduj ją wokół jakościowych bezpośrednich poleceń i wartościowych skillów.",
  },
  audience: {
    title: "Kto konwertuje na tej platformie",
    intro:
      "Główny pitch {{appName}}: niecenzurowana AI z {{modelCount}} modelami, filtrowanie treści kontrolowane przez użytkownika, open source, privacy-first. To przemawia szczególnie do:",
    group1Title: "Deweloperów i użytkowników technicznych",
    group1Body:
      "Już płacą za wiele narzędzi AI. Chcą mniej ograniczeń. Wysoki ARPU, wysoka retencja, polecają innym w swoich społecznościach. Najlepsza grupa docelowa.",
    group2Title: "Użytkowników dbających o prywatność",
    group2Body:
      "Użytkownicy Signala i VPN oraz osoby, które samodzielnie hostują swoje usługi. Cenią otwarty kod i historię czatów incognito, która zostaje w przeglądarce. Nie ufają zamkniętym platformom.",
    group3Title: "Twórców treści",
    group3Body:
      "Pisarze, YouTuberzy, blogerzy używający AI do szkiców, badań, skryptów. Korzystają z niecenzurowanych modeli do fikcji, trudnych tematów lub kontrowersyjnych kwestii.",
    group4Title: "Nie-techników ciekawych AI",
    group4Body:
      "Osoby śledzące trend AI, ale przytłoczone opcjami. Jedna platforma z wszystkimi głównymi modelami plus niecenzurowane alternatywy. Treści tutorialowe dobrze tu konwertują.",
  },
  promotion: {
    title: "Kąty które konwertują",
    angle1Title:
      '"Porównałem/am 10 narzędzi AI: to jedno, które zostawiłem/am"',
    angle1Body:
      "Treści porównawcze to najlepszy driver afiliacyjny w tej kategorii. Postaw na różnorodność modeli, ceny i pozycjonowanie wolności słowa vs. narzędzia z jednym modelem.",
    angle2Title: "Społeczności deweloperów",
    angle2Body:
      "GitHub README, deweloperskie Discordy, r/LocalLLaMA, Hacker News. Użytkownicy techniczni mają wyższy ARPU i naturalnie polecają innym w swoich społecznościach. Opublikuj tam też skill: zarabiasz, gdy udostępniają go inni.",
    angle3Title: "Społeczności privacy i self-hosting",
    angle3Body:
      "r/selfhosted, fora privacy, Mastodon. Open source i opcja self-hostingu trafiają tu dobrze. Ci użytkownicy nienawidzą zamkniętych platform.",
    angle4Title: "Treści tutorialowe z narzędziem",
    angle4Body:
      '"Jak używać AI do X" z {{appName}} jako konkretnym narzędziem. Asystent kodowania, pisanie, badania: konkretne przypadki użycia konwertują lepiej niż generyczne recenzje AI.',
  },
  payouts: {
    title: "Mechanizm wypłat",
    p1: "Minimalna wypłata: {{minPayout}}. To {{payoutPlanMonths}} miesięcy subskrypcji Startera albo około {{payoutPowerMonths}} miesiące z jednym power userem.",
    p2: "Opcje: BTC, USDC (przetworzone w ciągu 48 godzin po zatwierdzeniu) lub kredyty platformy (natychmiastowe). Nie jest wymagane konto bankowe.",
    p3: "Śledzenie: panel w czasie rzeczywistym z odwiedzającymi, rejestracjami, przychodami i zarobkami dla każdego kodu. Twórz wiele kodów dla różnych kampanii.",
  },
  close: {
    title: "Warte dodania do portfolio",
    p1: "Nie jest to najwyżej płacący program, który będziesz prowadzić. Ale cykliczne prowizje w szybko rosnącej kategorii, z segmentem power userów, który już wydaje dużo i rośnie: to inna klasa aktywów niż jednorazowe wypłaty afiliacyjne.",
    p2: "Jeśli Twoi odbiorcy pokrywają się z którymkolwiek z powyższych segmentów, jeden kod i post są warte wysiłku.",
    createCode: "Utwórz kod polecający",
    joinDiscord: "Dołącz do Discorda",
  },
};
