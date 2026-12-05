import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Súvisiace návody a porovnania",
  topics: {
    home: {
      title: "AI čet bez cenzúry: vyberte si model | {{appName}}",
      description:
        "Otvorte si AI čet bez cenzúry priamo v prehliadači s kreditmi pre hostí zdarma. Vyberte si model a históriu inkognito uchovajte v tomto zariadení.",
      heading: "Ako začať čet bez cenzúry?",
      answer:
        "Otvorte čet inkognito a vyberte si model bez cenzúry. Raz potvrďte, že máte aspoň 18 rokov. Bezplatné kredity pre hostí môžete minúť aj bez vytvorenia účtu.",
      link: "Otvoriť AI čet bez cenzúry",
    },
    guest: {
      title: "AI čet bez cenzúry a bez účtu",
      description:
        "Vyskúšajte AI bez cenzúry, bez zadania e-mailu či karty. Zistite, ako fungujú kredity pre hostí, kde zostane história četu a kedy sa hodí účet.",
      heading: "Čo ak sa mi minú kredity pre hostí?",
      answer:
        "Kredity pre hostí sa obnovujú každý mesiac. Môžete počkať alebo si založiť bezplatný účet a získať ďalšie kredity. História inkognito zostáva v tomto prehliadači.",
      link: "Četovať bez registrácie",
    },
    api: {
      title: "API pre LLM bez cenzúry so SDK od OpenAI a Anthropic",
      description:
        "Použite modely bez cenzúry cez SDK od OpenAI alebo Anthropic. Nájdete tu ID modelov, ceny za tokeny, ukážku požiadavky aj postup aktivácie kľúča.",
      heading: "Ako odošlem prvú požiadavku cez API?",
      answer:
        "Prístup k API sa sprístupní po nákupe. Vytvorte kľúč, nastavte v SDK adresu uvedenú nižšie a použite ID z tabuľky. Pred volaním modelu bez cenzúry raz potvrďte, že máte aspoň 18 rokov.",
      link: "Použiť API pre LLM bez cenzúry",
    },
    platforms: {
      title: "Porovnanie AI bez cenzúry: čet, API a ceny",
      description:
        "Porovnajte platformy AI bez cenzúry podľa četu pre hostí, hrania rolí a prístupu k API. Overte si ceny, ponuku modelov aj to, aké údaje uchovávajú.",
      heading: "Ktorú platformu vyskúšať ako prvú?",
      answer:
        "Na vyskúšanie v prehliadači hľadajte čet pre hostí. Ak chystáte aplikáciu, skontrolujte ID modelov, účtovanie a prístup k API. Na lokálne spustenie vyberte model s váhami na stiahnutie.",
      link: "Porovnať platformy AI bez cenzúry",
    },
    gpt5: {
      title: "OpenAI GPT-5: parametre a nástupca modelu",
      description:
        "Pozrite si parametre pôvodného GPT-5 od OpenAI a jeho nástupcu na {{appName}}. Porovnajte dĺžku kontextu, podporované vstupy a ceny.",
      heading: "Môžem si ešte vybrať pôvodný GPT-5?",
      answer:
        "Táto stránka uchováva parametre pôvodného GPT-5. Ak chcete nový čet na {{appName}}, otvorte nástupcu uvedeného vyššie. Na čet bez cenzúry vyberte príslušný model zo zoznamu.",
      link: "Pozrieť parametre GPT-5 a jeho nástupcu",
    },
    lustify: {
      title: "Lustify v8: obrázky bez cenzúry a cena za obrázok",
      description:
        "Vytvorte obrázky bez cenzúry z textu pomocou Lustify v8. Overte si cenu za obrázok, podporované vstupy a postup na vytvorenie portrétu v prehliadači.",
      heading: "Čo môže Lustify v8 dostať na vstupe?",
      answer:
        "Textom opíšte objekt, svetlo a kompozíciu. Lustify v8 vytvorí jeden obrázok na požiadavku. Ak chcete upraviť vlastnú fotografiu, zvoľte model na úpravu obrázkov.",
      link: "Pozrieť model Lustify v8 a cenu",
    },
    venice: {
      title: "Venice Uncensored 1.2: čet, ID pre API a cena",
      description:
        "Vyskúšajte Venice Uncensored 1.2 v čete. Zistite aktuálnu cenu, dĺžku kontextu, ID pre API a kedy sa viac hodí samostatná verzia Role Play.",
      heading: "Ktorá verzia Venice sa mi hodí?",
      answer:
        "Na bežný čet a písanie zvoľte Venice Uncensored 1.2. Na dlhšie rozhovory v úlohe postavy použite samostatnú verziu Role Play. Pri práci cez API skopírujte ID z technických údajov.",
      link: "Pozrieť údaje o Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 alebo V4 Pro? Porovnajte ceny a kontext",
      description:
        "Porovnajte ceny, kontext a uvažovanie modelov DeepSeek R1 a V4 Pro. Zistite, kedy ešte použiť R1 a kde nájdete DeepSeek bez cenzúry.",
      heading: "Kedy prejsť z R1 na V4 Pro?",
      answer:
        "Pri opakovaní staršieho postupu zostaňte pri R1. Pri nových úlohách, ktoré potrebujú dlhší kontext, skúste V4 Pro a porovnajte ceny nižšie. Na odpovede bez cenzúry vyberte samostatný variant DeepSeek.",
      link: "Porovnať DeepSeek R1 s V4 Pro",
    },
  },
};
