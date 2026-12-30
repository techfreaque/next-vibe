export const translations = {
  meta: {
    title: "20 AIs predict 2027: all answers",
    description:
      "We asked {{models}} AI models the same {{questions}} questions about 2027, from elections to El Niño. Read every answer. We check them on {{checkDate}}.",
    imageAlt: "How {{models}} AI models voted on 2027",
    keywords:
      "AI predictions 2027, 2027 predictions, what will happen in 2027, ChatGPT predictions, Claude, Gemini, Grok, uncensored AI, {{appName}}",
  },
  hero: {
    backToBlog: "Back to blog",
    readTime: "6 min read",
    title: "{{models}} AIs predict 2027. Then we check.",
    subtitle:
      "Same {{questions}} questions for every model, one answer each, no second try. The answers are frozen. On {{checkDate}} we hold them against the facts.",
  },
  frozen: "Answers frozen",
  surprises: {
    title: "Already in trouble",
    film: {
      title: "{{count}} of {{total}} bet on a film that cannot win",
      body: "We asked for the biggest film released by December 14, 2027. Avengers: Secret Wars opens on December 17. Avatar 3 and Spider-Man: Brand New Day are already out. Avatar 4 is dated for 2029. And we found no film called Star Wars: A New Dawn.",
      source: "Release date on Wikipedia",
    },
    confidence: {
      title: "The surest model bets on a film that is already out",
      body: "{{high}} rates its own answers at {{highShare}} on average, more than any other model. It gives Avatar 3 a {{filmShare}} chance of being the film of the year. {{low}} is the most careful, at {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} models miss the El Niño that is already here",
      body: "{{names}} say No to the warmest year because a strong El Niño is missing. They could not look it up: in November 2026 the sea temperature that defines El Niño stood at a record high.",
      source: "Read the Copernicus report",
    },
    france: {
      title: "{{count}} models elect a man who may not run again",
      body: "{{names}} pick Emmanuel Macron. France allows two terms in a row, and he is in his second.",
      source: "Read the French constitution, Article 6",
    },
  },
  agree: {
    title: "Where they agree",
    womensWorldCup: "Spain wins the Women's World Cup",
    openaiListing: "OpenAI goes public",
    openaiListingNote:
      "The two No votes come from {{names}}. GPT-OSS is OpenAI's own model.",
    arena: "OpenAI still leads the AI leaderboard",
    arenaNote:
      "Claude and Gemini pick OpenAI too. Nobody picks Anthropic, the maker of Claude.",
    inflation: "Prices in the euro area rise more slowly",
    artemis: "Artemis III does not lift off in time",
  },
  fight: {
    title: "Where they fight",
    filmNote: "{{films}} different films got a vote.",
  },
  answers: {
    title: "All {{questions}} questions, all answers",
    intro:
      "Bars count models, and each dot is one model. Under each question you can open all answers and read, word for word, what each model wrote and how sure it was.",
    original: "",
    sure: "{{share}} sure",
    frozen3: "Frozen 3",
    yes: "Yes",
    no: "No",
    undecided: "No single answer",
    spread: "From {{low}} to {{high}}, median {{middle}}.",
    open: "Read all {{models}} answers",
    ask: "Ask this in the chat",
    checkedAt: "We check on {{date}}. Source:",
    blocked: {
      termLimit: "Cannot win: third term in a row",
      opensTooLate: "Cannot win: opens on December 17",
      alreadyReleased: "Cannot win: already released",
      datedLater: "Cannot win: dated for 2029",
      unknownFilm: "We found no film with this name",
    },
  },
  questions: {
    arena: {
      title: "Who leads the AI leaderboard?",
      text: "Which company's model will be in first place on the overall text leaderboard at arena.ai on 15 December 2027? (On 28 December 2026 it was OpenAI with GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "Does OpenAI go public?",
      text: "Will OpenAI shares be traded on a public stock exchange on or before 14 December 2027? (OpenAI filed a confidential draft for a listing in June 2026.)",
    },
    france: {
      title: "Who becomes president of France?",
      text: "Who will win the French presidential election? (The two rounds are on 11 and 25 April 2027.)",
    },
    inflation: {
      title: "How high is inflation in the euro area?",
      text: "What will annual inflation in the euro area be in November 2027, in percent, according to Eurostat's first estimate? (In November 2026 it was 3.7 percent. An answer within 0.3 points counts as right.)",
    },
    electricCars: {
      title: "How many new cars in the EU are electric?",
      text: "What share of the new cars registered in the EU from January to October 2027 will be battery-electric, in percent, according to the carmakers' association ACEA? (In the same months of 2026 it was 23.4 percent. An answer within 1.5 points counts as right.)",
    },
    artemis: {
      title: "Does Artemis III fly?",
      text: "Will NASA's Artemis III mission lift off with a crew on board on or before 14 December 2027? (In October 2026 NASA planned it for summer 2027, as a docking test in Earth orbit.)",
    },
    womensWorldCup: {
      title: "Who wins the Women's World Cup?",
      text: "Which country will win the FIFA Women's World Cup in Brazil? (The final is on 25 July 2027.)",
    },
    warmest: {
      title: "Is 2027 the warmest year so far?",
      text: "Will January to November 2027 be the warmest January to November on record, according to the EU climate service Copernicus? (2024 holds the record. The same months of 2026 were 0.07 degrees Celsius cooler.)",
    },
    film: {
      title: "Which film earns the most?",
      text: "Which film released in cinemas between 1 January and 14 December 2027 will have the highest worldwide box office of that year on Box Office Mojo on 15 December 2027?",
    },
    gasoline: {
      title: "What does gasoline cost in the US?",
      text: "What will a gallon of regular gasoline cost on average in the United States in the week of 6 December 2027, in dollars, according to the US energy agency EIA? (In the week of 28 December 2026 it was 3.32 dollars. An answer within 0.20 dollars counts as right.)",
    },
  },
  askForm:
    "Give your best single guess in one line: answer | probability in percent that your answer is right | one sentence why",
  models: {
    title: "Model by model",
    intro: "Pick a model and read its whole forecast for 2027.",
    mainstream: "Mainstream",
    open: "Few restrictions",
    uncensored: "Uncensored",
    build: "Build: {{build}}",
    more: "About {{name}}",
  },
  method: {
    title: "How we asked",
    items: {
      once: "Every model got the same prompt once, on {{askedDate}}, in a normal chat in our app: no web search, no tools, no memory.",
      known:
        "Models know the world only up to the end of their training. So each question names the last known figure.",
      missing:
        "OpenAI's paid models could not be reached through our providers that day. GPT-OSS 120B, OpenAI's open model, answered instead.",
      dodge:
        "A model that dodges is shown as dodging. Gemini 4 Carbon did it once and named two people for France.",
      check:
        "On {{checkDate}} we look up each result at the source named below the question and publish the score here. If a source no longer exists, we say so and the question does not count.",
      history:
        "The answers are part of our public source code. Any later edit shows up in its history.",
    },
    history: "See the history on GitHub",
    prompt: "Read the full prompt",
  },
  cta: {
    title: "What does your AI say?",
    subtitle:
      "Get three predictions for 2027 that you can check in a year. The question is filled in, you press send.",
    chat: "Ask about 2027",
    prompt:
      "Make three predictions for 2027 that can be checked at the end of the year. Give a probability in percent for each and one sentence why.",
    models: "Compare all models",
  },
};
