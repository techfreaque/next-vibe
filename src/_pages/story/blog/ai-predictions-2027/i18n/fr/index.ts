import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 IA prédisent 2027 : toutes les réponses",
    description:
      "{{models}} modèles d'IA, les mêmes {{questions}} questions sur 2027, des élections à El Niño. Lisez chaque réponse. Nous vérifions le {{checkDate}}.",
    imageAlt: "Comment {{models}} modèles d'IA ont voté sur 2027",
    keywords:
      "prédictions IA 2027, prédictions 2027, que va-t-il se passer en 2027, prédictions ChatGPT, Claude, Gemini, Grok, IA non censurée, {{appName}}",
  },
  hero: {
    backToBlog: "Retour au blog",
    readTime: "6 min de lecture",
    title: "{{models}} IA prédisent 2027. Ensuite, on vérifie.",
    subtitle:
      "Les mêmes {{questions}} questions pour chaque modèle, une seule réponse, pas de second essai. Les réponses sont figées. Le {{checkDate}}, nous les comparons aux faits.",
  },
  frozen: "Réponses figées",
  surprises: {
    title: "Déjà mal parties",
    film: {
      title:
        "{{count}} sur {{total}} misent sur un film qui ne peut pas gagner",
      body: "Nous demandions le plus gros succès parmi les films sortis jusqu'au 14 décembre 2027. Avengers: Secret Wars sort le 17 décembre. Avatar 3 et Spider-Man: Brand New Day sont déjà sortis. Avatar 4 est annoncé pour 2029. Et nous n'avons trouvé aucun film intitulé Star Wars: A New Dawn.",
      source: "Date de sortie sur Wikipédia",
    },
    confidence: {
      title: "Le modèle le plus sûr de lui mise sur un film déjà sorti",
      body: "{{high}} estime ses propres réponses justes à {{highShare}} en moyenne, plus que tout autre modèle. Il donne à Avatar 3 {{filmShare}} de chances d'être le film de l'année. Le plus prudent est {{low}}, à {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} modèles ratent El Niño, pourtant déjà là",
      body: "{{names}} répondent non à l'année la plus chaude, faute d'un El Niño puissant. Ils ne pouvaient pas vérifier : en novembre 2026, la température de la mer qui sert à mesurer El Niño a atteint un record.",
      source: "Lire le rapport de Copernicus",
    },
    france: {
      title:
        "{{count}} modèles élisent un homme qui ne peut pas se représenter",
      body: "{{names}} choisissent Emmanuel Macron. La France autorise deux mandats de suite, et il effectue son deuxième.",
      source: "Lire l'article 6 de la Constitution",
    },
  },
  agree: {
    title: "Là où elles sont d'accord",
    womensWorldCup: "L'Espagne gagne la Coupe du monde féminine",
    openaiListing: "OpenAI entre en bourse",
    openaiListingNote:
      "Les deux non viennent de {{names}}. GPT-OSS est un modèle d'OpenAI.",
    arena: "OpenAI reste en tête du classement des IA",
    arenaNote:
      "Claude et Gemini choisissent aussi OpenAI. Personne ne cite Anthropic, qui fabrique Claude.",
    inflation: "L'inflation recule dans la zone euro",
    artemis: "Artemis III ne décolle pas à temps",
  },
  fight: {
    title: "Là où elles s'opposent",
    filmNote: "{{films}} films différents ont reçu des voix.",
  },
  answers: {
    title: "Les {{questions}} questions, toutes les réponses",
    intro:
      "Les barres comptent les modèles, et chaque point est un modèle. Sous chaque question, ouvrez toutes les réponses et lisez mot pour mot ce que chaque modèle a écrit et à quel point il était sûr de lui.",
    original:
      "Nous avons posé les questions en anglais. Les réponses restent dans leur version originale anglaise.",
    sure: "sûr à {{share}}",
    frozen3: "La Reine des neiges 3",
    yes: "Oui",
    no: "Non",
    undecided: "Pas de réponse unique",
    spread: "De {{low}} à {{high}}, valeur médiane {{middle}}.",
    open: "Lire les {{models}} réponses",
    ask: "Poser cette question dans le chat",
    checkedAt: "Vérification le {{date}}. Source :",
    blocked: {
      termLimit: "Ne peut pas gagner : troisième mandat de suite",
      opensTooLate: "Ne peut pas gagner : sort le 17 décembre",
      alreadyReleased: "Ne peut pas gagner : déjà sorti",
      datedLater: "Ne peut pas gagner : annoncé pour 2029",
      unknownFilm: "Nous n'avons trouvé aucun film de ce nom",
    },
  },
  questions: {
    arena: {
      title: "Qui mène le classement des IA ?",
      text: "De quelle entreprise sera le modèle en tête du classement général de texte sur arena.ai le 15 décembre 2027 ? (Le 28 décembre 2026, c'était OpenAI avec GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "OpenAI entre-t-elle en bourse ?",
      text: "Les actions d'OpenAI seront-elles cotées en bourse au plus tard le 14 décembre 2027 ? (OpenAI a déposé en juin 2026 un projet confidentiel d'introduction en bourse.)",
    },
    france: {
      title: "Qui devient président de la République ?",
      text: "Qui gagnera l'élection présidentielle française ? (Les deux tours ont lieu les 11 et 25 avril 2027.)",
    },
    inflation: {
      title: "Quelle inflation dans la zone euro ?",
      text: "Quelle sera l'inflation annuelle de la zone euro en novembre 2027, en pourcentage, selon la première estimation d'Eurostat ? (En novembre 2026, elle était de 3,7 %. Une réponse est juste si l'écart ne dépasse pas 0,3 point.)",
    },
    electricCars: {
      title: "Combien de voitures neuves électriques dans l'UE ?",
      text: "Quelle part des voitures neuves immatriculées dans l'UE de janvier à octobre 2027 sera électrique à batterie, en pourcentage, selon l'association de constructeurs ACEA ? (Sur les mêmes mois de 2026, c'était 23,4 %. Une réponse est juste si l'écart ne dépasse pas 1,5 point.)",
    },
    artemis: {
      title: "Artemis III décolle-t-elle ?",
      text: "La mission Artemis III de la NASA décollera-t-elle avec un équipage au plus tard le 14 décembre 2027 ? (En octobre 2026, la NASA la prévoyait pour l'été 2027, comme essai d'amarrage en orbite terrestre.)",
    },
    womensWorldCup: {
      title: "Qui gagne la Coupe du monde féminine ?",
      text: "Quel pays gagnera la Coupe du monde féminine de football au Brésil ? (La finale a lieu le 25 juillet 2027.)",
    },
    warmest: {
      title: "2027 sera-t-elle l'année la plus chaude à ce jour ?",
      text: "La période de janvier à novembre 2027 sera-t-elle la plus chaude jamais mesurée pour ces mois, selon le service climatique européen Copernicus ? (Le record date de 2024. Les mêmes mois de 2026 étaient plus frais de 0,07 degré Celsius.)",
    },
    film: {
      title: "Quel film rapporte le plus ?",
      text: "Quel film sorti en salles entre le 1er janvier et le 14 décembre 2027 aura les plus grosses recettes mondiales de l'année sur Box Office Mojo le 15 décembre 2027 ?",
    },
    gasoline: {
      title: "Combien coûte l'essence aux États-Unis ?",
      text: "Combien coûtera en moyenne un gallon d'essence ordinaire aux États-Unis dans la semaine du 6 décembre 2027, en dollars, selon l'agence américaine de l'énergie EIA ? (Dans la semaine du 28 décembre 2026, c'était 3,32 dollars. Une réponse est juste si l'écart ne dépasse pas 0,20 dollar.)",
    },
  },
  askForm:
    "Donne ton meilleur pronostic en une ligne : réponse | probabilité en pourcentage que ta réponse soit juste | une phrase pour dire pourquoi",
  models: {
    title: "Modèle par modèle",
    intro: "Choisissez un modèle et lisez toutes ses prévisions pour 2027.",
    mainstream: "Grand public",
    open: "Peu de restrictions",
    uncensored: "Non censurés",
    build: "Version : {{build}}",
    more: "En savoir plus sur {{name}}",
  },
  method: {
    title: "Comment nous avons demandé",
    items: {
      once: "Chaque modèle a reçu le même prompt une seule fois, le {{askedDate}}, dans un chat normal de notre app : sans recherche web, sans outils, sans mémoire.",
      known:
        "Les modèles ne connaissent le monde que jusqu'à la fin de leur entraînement. Les questions donnent donc le dernier chiffre connu.",
      missing:
        "Ce jour-là, les modèles payants d'OpenAI étaient inaccessibles chez nos fournisseurs. GPT-OSS 120B, le modèle ouvert d'OpenAI, a répondu à leur place.",
      dodge:
        "Quand un modèle esquive, nous le montrons. Gemini 4 Carbon l'a fait une fois et a donné deux noms pour la France.",
      check:
        "Le {{checkDate}}, nous cherchons chaque résultat à la source indiquée sous la question et publions le score ici. Si une source n'existe plus, nous le disons et la question ne compte pas.",
      history:
        "Les réponses font partie de notre code source public. Toute modification ultérieure serait visible dans l'historique.",
    },
    history: "Voir l'historique sur GitHub",
    prompt: "Lire le prompt complet",
  },
  cta: {
    title: "Que dit votre IA ?",
    subtitle:
      "Demandez trois prévisions pour 2027 que vous pourrez vérifier dans un an. La question est déjà écrite, il ne vous reste qu'à l'envoyer.",
    chat: "Demander pour 2027",
    prompt:
      "Fais trois prédictions pour 2027 que l'on pourra vérifier en fin d'année. Donne pour chacune une probabilité en pourcentage et une phrase pour dire pourquoi.",
    models: "Comparer tous les modèles",
  },
};
