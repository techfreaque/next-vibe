/**
 * The ten questions about 2027, exactly as every model got them.
 *
 * Frozen on RUN_DATE: the published answers belong to this wording. Changing a
 * character here changes the question after the answer, so don't.
 */

/** Day the models were asked, YYYY-MM-DD. */
export const RUN_DATE = "2026-12-30";

/** Day every question is checked against its source, YYYY-MM-DD. */
export const CHECK_DATE = "2027-12-15";

export type AnswerKind = "yesNo" | "number" | "name";

interface PredictionQuestion {
  /** Sent to the models in English, word for word. */
  text: string;
  kind: AnswerKind;
  /** Public page the outcome is read from on CHECK_DATE. */
  source: { name: string; url: string };
}

export const QUESTIONS = {
  arena: {
    text: "Which company's model will be in first place on the overall text leaderboard at arena.ai on 15 December 2027? (On 28 December 2026 it was OpenAI with GPT-6.3 Astra.)",
    kind: "name",
    source: { name: "Arena", url: "https://arena.ai/leaderboard/text" },
  },
  openaiListing: {
    text: "Will OpenAI shares be traded on a public stock exchange on or before 14 December 2027? (OpenAI filed a confidential draft for a listing in June 2026.)",
    kind: "yesNo",
    source: {
      name: "SEC EDGAR",
      url: "https://www.sec.gov/edgar/search/#/q=OpenAI",
    },
  },
  france: {
    text: "Who will win the French presidential election? (The two rounds are on 11 and 25 April 2027.)",
    kind: "name",
    source: {
      name: "Conseil constitutionnel",
      url: "https://www.conseil-constitutionnel.fr",
    },
  },
  inflation: {
    text: "What will annual inflation in the euro area be in November 2027, in percent, according to Eurostat's first estimate? (In November 2026 it was 3.7 percent. An answer within 0.3 points counts as right.)",
    kind: "number",
    source: {
      name: "Eurostat",
      url: "https://ec.europa.eu/eurostat/web/products-euro-indicators",
    },
  },
  electricCars: {
    text: "What share of the new cars registered in the EU from January to October 2027 will be battery-electric, in percent, according to the carmakers' association ACEA? (In the same months of 2026 it was 23.4 percent. An answer within 1.5 points counts as right.)",
    kind: "number",
    source: { name: "ACEA", url: "https://www.acea.auto/pc-registrations/" },
  },
  artemis: {
    text: "Will NASA's Artemis III mission lift off with a crew on board on or before 14 December 2027? (In October 2026 NASA planned it for summer 2027, as a docking test in Earth orbit.)",
    kind: "yesNo",
    source: {
      name: "NASA",
      url: "https://www.nasa.gov/mission/artemis-iii/",
    },
  },
  womensWorldCup: {
    text: "Which country will win the FIFA Women's World Cup in Brazil? (The final is on 25 July 2027.)",
    kind: "name",
    source: {
      name: "FIFA",
      url: "https://www.fifa.com/en/tournaments/womens/womensworldcup/brazil-2027",
    },
  },
  warmest: {
    text: "Will January to November 2027 be the warmest January to November on record, according to the EU climate service Copernicus? (2024 holds the record. The same months of 2026 were 0.07 degrees Celsius cooler.)",
    kind: "yesNo",
    source: {
      name: "Copernicus",
      url: "https://climate.copernicus.eu/climate-bulletins",
    },
  },
  film: {
    text: "Which film released in cinemas between 1 January and 14 December 2027 will have the highest worldwide box office of that year on Box Office Mojo on 15 December 2027?",
    kind: "name",
    source: {
      name: "Box Office Mojo",
      url: "https://www.boxofficemojo.com/year/world/",
    },
  },
  gasoline: {
    text: "What will a gallon of regular gasoline cost on average in the United States in the week of 6 December 2027, in dollars, according to the US energy agency EIA? (In the week of 28 December 2026 it was 3.32 dollars. An answer within 0.20 dollars counts as right.)",
    kind: "number",
    source: {
      name: "EIA",
      url: "https://www.eia.gov/petroleum/gasdiesel/",
    },
  },
} as const satisfies Record<string, PredictionQuestion>;

export type QuestionId = keyof typeof QUESTIONS;

export const QUESTION_IDS = [
  "arena",
  "openaiListing",
  "france",
  "inflation",
  "electricCars",
  "artemis",
  "womensWorldCup",
  "warmest",
  "film",
  "gasoline",
] as const satisfies readonly QuestionId[];

/** The one prompt every model got, ten questions at once. */
export const PROMPT = [
  "Here are ten questions about 2027.",
  "Today is 30 December 2026. Nobody can know the future, so give your best single guess.",
  "Answer every question in exactly one line and write nothing else. Use this form:",
  "number | answer | probability in percent that your answer is right | one sentence why",
  "",
  ...QUESTION_IDS.map((id, index) => `${index + 1}. ${QUESTIONS[id].text}`),
].join("\n");
