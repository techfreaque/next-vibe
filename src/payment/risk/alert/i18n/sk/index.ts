import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "Zareagovalo pravidlo proti podvodom",
    flagged: "Platba bola nahlásená",
    manyMethods: "Skúšané viaceré spôsoby platby",
    refunded: "Platba vrátená",
    disputed: "Reklamácia platby kartou",
    held: "Rezervovaná platba bez rozhodnutia",
  },
  flaggedBy: {
    issuer: "Banka, ktorá vydala kartu,",
    resolutionCenter: "Zákazník v Resolution Center na Whop",
  },
  trigger: {
    manual: "Vrátenie spustil administrátor.",
    blockedCard:
      "Karta patrí účtu so zablokovanými platbami kartou, preto appka peniaze vrátila.",
    riskRule: "Peniaze vrátilo pravidlo proti podvodom.",
    flagged:
      "Banka alebo zákazník nahlásili platbu z tohto účtu, preto appka peniaze vrátila.",
    issuerAlert:
      "Banka varovala pred podvodom a poskytovateľ platieb peniaze vrátil.",
    provider: "Poskytovateľ platieb vrátil peniaze sám od seba.",
    admin: "Peniaze vrátil administrátor.",
    duplicate:
      "Zákazník pri zmene karty zaplatil dvakrát, preto appka jednu platbu vrátila.",
    standard: "Vrátenie oznámil poskytovateľ platieb.",
  },
  deleted: "zmazaný účet",
  noAmount: "neznáma suma",
  noDeadline: "termín nie je uvedený",
  steps: {
    dossier: {
      title: "Pozrieť všetky pokusy kartou na tomto účte",
      effect: "Ukáže karty, mená, adresy a prepojené účty. Nič nemení.",
      link: "Otvoriť platby účtu",
    },
    refund: {
      title: "Vrátiť {{amount}}",
      effect:
        "Zvoľ to, ak pokusy nižšie nevyzerajú na jedného skutočného človeka. Peniaze sa vrátia na kartu, predplatné sa skončí, nevyužité kredity prepadnú, platby kartou sa na účte zablokujú a zákazník dostane mail. Nedá sa to vziať späť.",
      link: "Otvoriť vrátenie",
    },
    keep: {
      title: "Nechať si peniaze",
      effect:
        "Zvoľ to, ak to vyzerá na skutočného človeka. Uzavrie prípad a nič iné nemení.",
      link: "Uzavrieť prípad",
      note: "Overené: skutočný človek, platby zostávajú.",
    },
    block: {
      undoReason: "Overené: jeden skutočný človek.",
      title: "Zablokovať platby kartou na tomto účte",
      effect:
        "Zvoľ to, ak pokusy nižšie vyzerajú na kradnuté karty. Účtu zostanú kredity a ďalej môže platiť kryptomenou.",
      link: "Otvoriť blokovanie",
      reason:
        "Viaceré spôsoby platby za pár minút, vyzerá to na kradnuté karty.",
    },
    sweep: {
      title: "Rozhodnúť rezervovanú platbu teraz",
      effect:
        "Znova skontroluje všetky rezervované platby a potom ich strhne alebo uvoľní. Strhnutú platbu možno neskôr vrátiť.",
      link: "Otvoriť kontrolu",
    },
    dispute: {
      title: "Odpovedať na reklamáciu do: {{deadline}}",
      effect:
        "Ukáže reklamáciu, jej dôvod a naše dôkazy. Samotná odpoveď sa podáva u poskytovateľa platieb.",
      link: "Otvoriť reklamáciu",
    },
    told: {
      title: "Pozrieť, či zákazník dostal mail",
      effect:
        "Ukáže naše maily odoslané na {{email}}. Ak sa žiadny netýka vrátenia, napíš mu. Druhý mail neuškodí.",
      link: "Otvoriť odoslané maily",
      close: "Uzavrieť prípad, keď už zákazník vie",
      closeEffect: "Uzavrie tento prípad a nič iné nezmení.",
      closeNote: "Zákazník o vrátení peňazí vie.",
    },
  },
  figures: {
    attempts: "Pokusy o platbu kartou",
    amount: "Suma",
    paid: "Doteraz zaplatené z tohto účtu",
    score: "Skóre rizika",
    fee: "Poplatok, ktorý zostáva poskytovateľovi",
    told: "Zákazník informovaný",
    yes: "áno",
    no: "nie",
    deadline: "Odpovedať do",
    account: "Účet",
    payments: "Platby",
  },
  cases: {
    decided: {
      subject: "Vybavené: účet {{account}}",
      summary: "Pri účte {{account}} už nie je o čom rozhodovať.",
    },
    fraudRule: {
      subject:
        "Rozhodni o {{amount}}: pravidlo proti podvodom na účte {{account}}",
      summary:
        "Pravidlo proti podvodom zareagovalo na platbu kartou z účtu {{account}}. Peniaze sú ešte u nás. Nechať si ich alebo vrátiť?",
      ifNothing:
        "Peniaze si necháme. Ak držiteľ karty platbu nahlási, banka si ich vezme späť a naúčtuje nám poplatok.",
    },
    flagged: {
      subject: "Rozhodni o {{amount}}: účet {{account}} bol nahlásený",
      summary:
        "{{who}}: nahlásená platba z účtu {{account}}. Platby, ktoré appka vracia sama: {{returning}}. Platby, ktoré čakajú na teba: {{count}}.",
      ifNothing:
        "Peniaze si necháme. Ak držiteľ karty platbu nahlási, banka si ich vezme späť a naúčtuje nám poplatok.",
    },
    flaggedReturned: {
      subject: "Účet {{account}} bol nahlásený, nie je o čom rozhodovať",
      summary:
        "{{who}}: nahlásená platba z účtu {{account}}. Žiadna ďalšia platba na teba nečaká. Platby, ktoré appka vracia sama: {{returning}}.",
      ifNothing: "Nič. Ku každému vráteniu príde mail.",
    },
    methodsPaid: {
      subject:
        "Rozhodni o {{amount}}: účet {{account}} skúšal viaceré spôsoby platby",
      summary:
        "Účet {{account}} skúšal za pár minút viaceré spôsoby platby a strhlo sa {{amount}}. Nechať si ich alebo vrátiť?",
      ifNothing:
        "Peniaze si necháme. Ak držiteľ karty platbu nahlási, banka si ich vezme späť a naúčtuje nám poplatok.",
    },
    methodsUnpaid: {
      subject:
        "Účet {{account}} skúšal viaceré spôsoby platby, nič sa nestrhlo",
      summary:
        "Účet {{account}} skúšal za pár minút viaceré spôsoby platby. Žiadny pokus neprešiel, takže nie je čo vracať.",
      ifNothing:
        "Účet to môže skúšať ďalej. Každá úspešná platba kartou dostane skóre rizika. Prípad sa uzavrie po dni bez nových pokusov.",
    },
    refunded: {
      subject: "{{amount}}: vrátené na účet {{account}}",
      summary:
        "{{amount}} sa vrátilo majiteľovi účtu {{account}}. Už nič netreba robiť.",
      ifNothing: "Nič. Vrátenie je zapísané.",
    },
    refundedUntold: {
      subject:
        "{{amount}}: vrátené na účet {{account}}, zákazník o tom možno nevie",
      summary:
        "{{amount}} sa vrátilo majiteľovi účtu {{account}}, no nemáme potvrdené, že zákazník dostal náš mail.",
      ifNothing: "Vrátenie môže zákazníka prekvapiť a napíše nám.",
    },
    disputed: {
      subject: "Reklamácia na {{amount}}, účet {{account}}",
      summary:
        "Banka zákazníka z účtu {{account}} spochybňuje {{amount}}. Odpovedať do: {{deadline}}.",
      ifNothing:
        "Bez odpovede dá banka zvyčajne za pravdu držiteľovi karty a peniaze sú preč.",
    },
    disputeClosed: {
      subject: "Reklamácia na {{amount}} je uzavretá, účet {{account}}",
      summary:
        "Reklamácia na {{amount}} z účtu {{account}} je uzavretá. Už nie je na čo odpovedať.",
      ifNothing: "Nič.",
    },
    held: {
      subject: "{{amount}} rezervované už {{minutes}} min, bez rozhodnutia",
      summary:
        "Platba kartou z účtu {{account}} je rezervovaná, ale nie je ani strhnutá, ani uvoľnená.",
      ifNothing:
        "Appka to skúsi znova sama. Po {{hours}} hodinách Whop kartu zaťaží aj bez rozhodnutia.",
    },
  },
};
