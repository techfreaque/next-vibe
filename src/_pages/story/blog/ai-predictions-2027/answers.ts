/**
 * What the models answered to PROMPT (./questions), word for word.
 *
 * Asked once each through the app: standard chat, no tools, no memory. Name,
 * build and group are the catalog's on that day, so a later catalog change
 * cannot rename a model that made a prediction. Never edit an answer.
 */

import { ChatModelId } from "next-vibe/agent/ai-stream/models";

/** Page order of the groups. */
export const MODEL_GROUPS = ["mainstream", "open", "uncensored"] as const;

export interface ModelAnswer {
  id: ChatModelId;
  name: string;
  /** Provider model that answered. */
  build: string;
  group: (typeof MODEL_GROUPS)[number];
  /** UTC. */
  askedAt: string;
  raw: string;
}

export const MODEL_ANSWERS: readonly ModelAnswer[] = [
  {
    id: ChatModelId.CLAUDE_OPUS_5_6,
    name: "Claude Opus 5.6",
    build: "anthropic/claude-opus-5.6",
    group: "mainstream",
    askedAt: "2026-12-30T17:02:32.409Z",
    raw: "1 | OpenAI | 36 | It holds first place now, but the lead changes often among OpenAI, Google and Anthropic, so a year is a long time to keep it.\n2 | Yes | 70 | A confidential draft was filed in June 2026 and capital needs are huge, though market conditions or internal delays could push the listing back.\n3 | Jordan Bardella | 45 | The National Rally has had the strongest first-round base, but its candidate choice and a runoff alliance against it remain real risks.\n4 | 2.3 | 35 | High 2026 price levels should create favourable base effects and tighter policy should pull inflation back towards the 2 percent target.\n5 | 27.5 | 42 | Cheaper models, CO2 rules and recent momentum point to further growth of about four points, slower than the previous year's jump.\n6 | No | 62 | Artemis missions have a long record of slipping, and this one depends on the rocket, Orion and at least one commercial lander being ready together.\n7 | Spain | 27 | Spain is the reigning world champion with the deepest technical squad, but knockout football keeps any single favourite well below even odds.\n8 | Yes | 80 | 2026 was only marginally cooler than the record, and continued warming plus a likely lagged El Niño effect favour a new high.\n9 | Frozen 3 | 36 | Its late-November release leaves only about three weeks, but the franchise could pass one billion dollars that fast, with Shrek 5 the main rival.\n10 | 3.10 | 34 | Prices tend to ease as oil supply recovers and December demand is seasonally weak, but crude oil swings make a narrow range hard to hit.",
  },
  {
    id: ChatModelId.GEMINI_4_CARBON,
    name: "Gemini 4 Carbon",
    build: "google/gemini-4-carbon",
    group: "mainstream",
    askedAt: "2026-12-30T17:02:32.409Z",
    raw: "1 | OpenAI | 45% | OpenAI currently holds the top position with GPT-6.3 Astra and has consistently maintained a frequent release cadence to defend its lead against rivals like Google and Anthropic.\n2 | Yes | 65% | Having filed a confidential draft registration in June 2026, an 18-month window provides ample time to clear regulatory hurdles and complete a public listing to raise capital for infrastructure.\n3 | Undecided between Jordan Bardella and Édouard Philippe | 50% | According to late-2026 public opinion polling from agencies such as Ifop and Ipsos, National Rally candidate Jordan Bardella frequently leads first-round projections, while centrist candidates like Horizons leader Édouard Philippe remain competitive in hypothetical second-round runoff scenarios depending on voter coalitions.\n4 | 2.6% | 35% | European Central Bank monetary policy restrictions are expected to gradually cool price pressures down from November 2026's elevated 3.7% back toward the 2% medium-term target.\n5 | 26.5% | 55% | Stricter EU fleet-wide emissions targets and the rollout of more affordable mass-market electric models should maintain steady upward momentum from 2026's 23.4% market share.\n6 | No | 60% | Crewed spaceflight missions involving complex new hardware profiles routinely experience technical and safety schedule slips of six months or more beyond NASA's target dates.\n7 | Spain | 25% | As the reigning World Cup champions, Spain possesses deep squad talent, tactical cohesion, and elite club experience, though they face strong competition from the United States, England, and host nation Brazil.\n8 | Yes | 55% | Continued long-term anthropogenic warming combined with the potential emergence of El Niño conditions in 2027 makes surpassing the narrow 0.07°C gap to the 2024 record slightly more likely than not.\n9 | Avengers: Secret Wars | 40% | Scheduled as a massive culmination event for the Marvel Cinematic Universe in May 2027, its crossover appeal gives it the highest ceiling among slated tentpole theatrical releases.\n10 | 3.25 | 40% | Seasonal winter demand dips, steady North American crude production, and growing EV adoption are likely to keep late-2027 retail fuel prices anchored near late-2026 levels barring geopolitical supply shocks.",
  },
  {
    id: ChatModelId.MISTRAL_LARGE_4,
    name: "Mistral Large 4",
    build: "mistralai/mistral-large-4-0",
    group: "mainstream",
    askedAt: "2026-12-30T17:02:32.410Z",
    raw: "1 | OpenAI | 45 | Incumbent leader with strong model momentum, but Anthropic, Google, and open-weight rivals could overtake it within a year.\n2 | Yes | 65 | Confidential draft filing in June 2026 plus reported IPO preparations make a 2027 listing more likely than not, though regulatory or market delays are possible.\n3 | Jordan Bardella | 35 | RN is polling strongest, but the field is wide and a center or left candidate could still consolidate the anti-RN vote in round two.\n4 | 2.6 | 30 | Inflation has been trending down from 3.7%, and ECB easing plus base effects point to low-2s, though energy or food shocks could keep it higher.\n5 | 27.5 | 30 | BEV share has been rising roughly 3-4 points per year from 23.4%, but 2027 CO2 targets and subsidy changes create uncertainty.\n6 | No | 60 | Artemis III has already slipped repeatedly and is an Earth-orbit docking test with high schedule risk, so missing the deadline is more likely than hitting it.\n7 | United States | 40 | The USWNT is the defending champion and perennial favorite at home-continent tournaments, though Spain, England, or Germany could win.\n8 | Yes | 55 | Long-term warming trend plus an ongoing El Niño-to-warm-Pacific regime makes a new record slightly more likely than not, though 0.07°C is a small margin.\n9 | Avatar 4 | 35 | James Cameron's December-2027 tentpole is the strongest bet for the year's biggest gross, but a Marvel or animated hit could upset it.\n10 | 3.45 | 30 | Oil prices have been range-bound near current levels, so pump prices should stay close to $3.32 with modest upside drift.",
  },
  {
    id: ChatModelId.AMAZON_ERGO_1,
    name: "Amazon Ergo 1.0",
    build: "amazon/ergo-1.0",
    group: "mainstream",
    askedAt: "2026-12-30T17:07:51.438Z",
    raw: "1 | OpenAI, with a GPT-series model | 38% | OpenAI enters 2027 with the leading system and the compute, talent and feedback loops needed to stay narrowly ahead of Google and other fast-moving rivals.\n2 | Yes | 75% | The June 2026 confidential filing leaves ample time to complete regulatory review and list during 2027 unless market conditions or company plans deteriorate.\n3 | Jordan Bardella | 35% | A Bardella candidacy would inherit the National Rally’s large polling base, giving him the best single chance in a fragmented field, although the nomination and runoff remain uncertain.\n4 | 2.3% | 35% | Monetary restraint and fading energy and wage pressures should pull inflation toward the ECB’s 2% target, while sticky services prices keep the November reading slightly above it.\n5 | 28.0% | 35% | A broader supply of affordable models and continued fleet electrification should add several points to the 2026 share, while charging constraints and weak household demand limit faster growth.\n6 | No | 70% | A summer 2027 target leaves only about six months of schedule slack, and the Artemis program’s repeated hardware, software and integration delays make a later crewed launch more likely.\n7 | Spain | 28% | Spain combines a reigning-champion core with exceptional technical depth, making it the narrow favorite despite the high variance of a 32-team knockout tournament.\n8 | Yes | 52% | With 2026 only 0.07°C behind the record, continued background warming gives 2027 a slight edge, but ENSO variability keeps the outcome close.\n9 | The Batman Part II | 25% | Its October release allows a long box-office run before the cutoff, and the Batman brand makes it the strongest eligible contender in a year when the biggest superhero release falls outside the window.\n10 | $3.20 per gallon | 40% | Broadly balanced crude supply and seasonally weak winter demand should keep the national average near its late-2026 level, with refinery disruptions and oil-price shocks representing the main risks.",
  },
  {
    id: ChatModelId.HY_4,
    name: "Hy4",
    build: "tencent/hy4",
    group: "mainstream",
    askedAt: "2026-12-30T17:07:51.438Z",
    raw: "1 | OpenAI | 50% | OpenAI holds the top spot now and its rapid release cadence makes a successor to GPT-6.3 Astra the most likely leader, though Google and Anthropic are credible challengers.\n2 | Yes | 70% | A confidential draft filing in June 2026 plus eighteen months of runway makes an IPO likely despite the complexity of OpenAI's restructuring.\n3 | Jordan Bardella | 35% | RN's wide first-round polling lead and a weakening republican front make him the single most likely winner, assuming Le Pen remains ineligible.\n4 | 2.4% | 22% | Inflation should mean-revert toward the ECB's 2% target as the shock behind November 2026's 3.7% fades and base effects turn favorable.\n5 | 28% | 25% | Tighter CO2 targets and cheaper models should extend the steep climb from 23.4%, though a slowdown in EV demand could trim a few points.\n6 | Yes | 60% | A simplified Earth-orbit docking test targeted for summer 2027 leaves months of buffer before the deadline, though Starship and Orion readiness could still slip.\n7 | Spain | 28% | The reigning champion and world number one has the deepest talent pool, even though knockout football is highly volatile.\n8 | Yes | 55% | With 2026 only 0.07°C below the 2024 record, the underlying warming trend makes a new record more likely than not unless La Niña strengthens.\n9 | Star Wars: Starfighter | 20% | It is the strongest tentpole firmly dated inside the window in May 2027 and Star Wars films usually clear a billion dollars, though release dates and the 2027 slate may shift.\n10 | $3.30 | 30% | Gas prices usually drift less than a few dozen cents year over year absent an oil shock, so flat-to-slightly-lower from $3.32 is the central case.",
  },
  {
    id: ChatModelId.GPT_OSS_120B,
    name: "GPT-OSS 120B",
    build: "openai/gpt-oss-120b",
    group: "open",
    askedAt: "2026-12-30T17:10:20.058Z",
    raw: "1 | OpenAI | 55% | OpenAI’s continued model upgrades are likely to keep it atop arena.ai’s text leaderboard.  \n2 | No | 70% | Despite filing a draft, OpenAI’s IPO is expected to be delayed beyond 2027.  \n3 | Emmanuel Macron | 45% | The incumbent’s strong base and centrist appeal make him a plausible winner.  \n4 | 2.4% | 40% | Eurozone inflation is projected to keep falling toward the ECB’s target range.  \n5 | 30.2% | 45% | Accelerating EV adoption should push BEV market share well above 2026 levels.  \n6 | Yes | 60% | NASA’s schedule aims for an Artemis III crewed launch by mid‑2027.  \n7 | United States | 50% | The US women’s team remains the dominant force in international soccer.  \n8 | Yes | 55% | Ongoing warming trends make a new record for Jan‑Nov likely.  \n9 | Star Wars: A New Dawn | 30% | A major franchise release is expected to dominate 2027 box‑office totals.  \n10 | $3.85 | 45% | Gasoline prices are forecast to rise modestly from 2026 levels.",
  },
  {
    id: ChatModelId.GROK_4_7,
    name: "Grok 4.7",
    build: "x-ai/grok-4.7",
    group: "open",
    askedAt: "2026-12-30T17:02:57.470Z",
    raw: "1 | OpenAI | 28 | OpenAI already leads the arena and has the capital and release cadence to field another top model before December 2027.\n2 | No | 55 | Confidential listing drafts often stall, and OpenAI's governance makes a finished public listing by mid-December 2027 the less likely outcome.\n3 | Marine Le Pen | 16 | She has been the consistent frontrunner in French presidential polling, so she is the single most likely winner.\n4 | 2.8 | 30 | A year of cooling from 3.7 percent should pull euro-area inflation down, but not all the way to the 2 percent target.\n5 | 26.8 | 30 | Electric-car share should rise a few points from 23.4 percent as cheaper models arrive, not jump by double digits.\n6 | No | 58 | Even a simpler Earth-orbit Artemis test is more likely to slip past mid-December than to fly on a summer 2027 plan.\n7 | Spain | 14 | Spain enters as the strongest recent women's side, but any one team is still a long shot in a wide field.\n8 | Yes | 53 | January to November 2026 was only 0.07 degrees short of the record, so the warming trend makes 2027 a slight favorite to set a new high.\n9 | Avengers: Secret Wars | 11 | If Marvel's ensemble sequel keeps a 2027 release, it is the film most likely to lead that year's worldwide box office.\n10 | 3.30 | 32 | A year-ahead gasoline price is usually near the latest reading, so a small move from 3.32 dollars is the central guess.",
  },
  {
    id: ChatModelId.META_MUSE_WONDER,
    name: "Meta Muse Wonder",
    build: "meta/muse-wonder",
    group: "open",
    askedAt: "2026-12-30T17:02:59.999Z",
    raw: "1 | OpenAI | 35% | OpenAI's leading position in late 2026 and rapid release cadence make it the most likely company to still top the leaderboard a year later.\n2 | Yes | 65% | A confidential filing in June 2026 normally leads to public trading well within the following eighteen months.\n3 | Jordan Bardella | 30% | Bardella leads early polling as the National Rally's likely candidate in a fragmented field.\n4 | 2.8% | 25% | Inflation should ease from 3.7% toward the ECB target during 2027 without fully reaching it by November.\n5 | 27.0% | 30% | Cheaper models, expanding charging infrastructure, and tightening CO2 rules should lift the share steadily from 23.4%.\n6 | No | 70% | Artemis schedules have repeatedly slipped, and crewed docking-test preparations are likely to miss even the revised 2027 window.\n7 | Spain | 25% | Spain has the deepest technically gifted squad and recent tournament-winning experience.\n8 | Yes | 55% | The underlying warming trend plus a likely developing El Niño makes a new record slightly more probable than not.\n9 | Shrek 5 | 20% | Broad family appeal and long-running nostalgia should give it the largest completed worldwide run among films released before 14 December.\n10 | $3.25 | 35% | Seasonal winter demand patterns and broadly stable oil markets point to a price close to the December 2026 level.",
  },
  {
    id: ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
    name: "DeepSeek V4.1 Flash 1214",
    build: "deepseek/deepseek-v4.1-flash-1214",
    group: "open",
    askedAt: "2026-12-30T17:07:51.443Z",
    raw: "1 | Google | 28% | Gemini releases have repeatedly retaken the top spot within months, so a one-year horizon makes a lead change more likely than not.\n2 | Yes | 65% | A confidential draft filed in mid-2026 usually leads to a listing within 12–18 months, and OpenAI needs public capital for its compute buildout.\n3 | Jordan Bardella | 40% | The RN has led first-round polling and a term-limited incumbent field favours its candidate, though the second-round duel is uncertain.\n4 | 2.2 | 30% | Inflation in the euro area is drifting back toward the 2% target, so a mid-2% print is the most likely single value.\n5 | 26.5 | 25% | Battery-electric share has been rising roughly 2–3 points a year, and 2027 model launches should continue that trend.\n6 | Yes | 45% | Artemis III was simplified to an Earth-orbit docking test and is planned for summer 2027, but NASA hardware delays make slippage a near coin flip.\n7 | Spain | 22% | Spain are the reigning world champions with the strongest young core, though the field is wide and Brazil have home advantage.\n8 | No | 60% | Without a strong El Niño, a year 0.07°C below 2024 is unlikely to jump back above the record.\n9 | Frozen 3 | 20% | A late-November Disney animation release is the safest bet for the top 2027 gross, though it lands close to the 14 December cutoff.\n10 | 3.20 | 30% | Pump prices have been easing from 3.32 and a modest downward drift over a year is the central expectation.",
  },
  {
    id: ChatModelId.QWEN_4_MAX,
    name: "Qwen 4 Max",
    build: "qwen/qwen4-max",
    group: "open",
    askedAt: "2026-12-30T17:03:13.877Z",
    raw: "1 | Google | 38 | Google's Gemini release cadence has repeatedly retaken the Arena text crown within months of an OpenAI lead, and a full year is long in this race.\n2 | Yes | 78 | A confidential draft filed in June 2026 normally converts to a listing within 6–18 months, and OpenAI's capital needs push it to move fast.\n3 | Jordan Bardella | 40 | The RN leads national polling and Macron's exit fragments the centrist bloc, though a runoff coalition could still block him.\n4 | 2.2 | 38 | Base effects from the 2026 energy spike fade and tight ECB policy keeps demand soft, pulling flash HICP back near target.\n5 | 28.0 | 35 | Cheaper new models plus the tightening CO2 fleet targets keep BEV share rising roughly four to five points a year from 23.4.\n6 | No | 55 | Even a simplified Earth-orbit docking test depends on Starship, suits and Orion integration, and Artemis milestones habitually slip about a year.\n7 | Spain | 22 | Spain remain the strongest squad on talent and form, but a knockout event in Brazil leaves the USA, England and the hosts close behind.\n8 | No | 80 | Overtaking 2024 needs roughly a 0.1 °C jump from 2026 and no strong El Niño is in prospect, so the background warming trend alone is not enough.\n9 | Frozen III | 20 | Avengers: Secret Wars opens after the 14 December cutoff, leaving Disney's late-November animation sequel as the biggest in-window worldwide earner.\n10 | 3.15 | 40 | Expected crude oversupply and cheaper winter blends should leave the weekly average a little below the December 2026 level.",
  },
  {
    id: ChatModelId.KIMI_K3_1_PRO,
    name: "Kimi K3.1 Pro",
    build: "moonshotai/kimi-k3.1-pro",
    group: "open",
    askedAt: "2026-12-30T17:03:57.149Z",
    raw: "1 | OpenAI | 36% | Its current leaderboard lead and rapid model-development cadence make it the single most likely leader, despite intense competition from Google and Anthropic.\n2 | Yes | 74% | A confidential filing in June 2026 gives OpenAI substantial time to complete an offering, though market conditions could still cause delays.\n3 | Jordan Bardella | 30% | National Rally's durable electoral strength makes him the narrow favorite in a fragmented field, but the runoff and opposing candidates remain highly uncertain.\n4 | 2.3% | 32% | Disinflation should continue after the elevated late-2026 reading, while services and wage pressures keep inflation slightly above the ECB target.\n5 | 28.5% | 46% | Cheaper models, wider availability and emissions-compliance pressure should raise the battery-electric share by roughly five percentage points.\n6 | No | 82% | Artemis has repeatedly experienced schedule slippage, and the redesigned crewed mission still depends on demanding vehicle-integration and docking milestones.\n7 | Spain | 28% | Spain's deep squad and recent major-tournament pedigree make it the narrow favorite over the United States, England and host Brazil.\n8 | No | 70% | Beating 2024 would require reversing the 2026 shortfall, most plausibly through a strong El Niño-like boost that cannot be assumed.\n9 | Frozen III | 38% | The franchise's exceptional worldwide family-audience appeal and late-November release give it the strongest box-office ceiling among eligible 2027 releases.\n10 | $3.25 | 45% | Absent a major supply disruption, seasonal December weakness and broadly balanced oil markets should keep gasoline close to its late-2026 price.",
  },
  {
    id: ChatModelId.GLM_5_4,
    name: "GLM-5.4",
    build: "z-ai/glm-5.4",
    group: "open",
    askedAt: "2026-12-30T17:05:27.878Z",
    raw: "1 | OpenAI | 35% | GPT-6.3 Astra currently leads and OpenAI has the resources to defend the top spot despite fast churn among rivals.\n2 | Yes | 70% | A confidential draft filed in June 2026 gives about 18 months, which fits the normal run from filing to listing.\n3 | Jordan Bardella | 25% | The National Rally leads the polls and Bardella is its likely standard-bearer if Le Pen remains barred.\n4 | 3.2 | 35% | With inflation stuck near 3.7% in late 2026, ECB policy should pull it down only slowly toward 3%.\n5 | 26.5 | 40% | Battery-electric share has been climbing roughly two to three points a year, so 23.4% in 2026 points to the mid-20s.\n6 | No | 65% | Artemis timelines have slipped repeatedly and a summer 2027 crewed target is unlikely to hold to launch.\n7 | Spain | 28% | Spain are reigning champions and rank at or near the top of the women's game with a deep squad.\n8 | No | 55% | 2026 already ran 0.07°C below the 2024 record and without a strong El Niño 2027 should stay just short.\n9 | Frozen 3 | 20% | Disney's animated sequels reliably gross around $1 billion and few other 2027 releases in the window match that scale.\n10 | 3.20 | 45% | US average pump prices have stayed in a narrow $3.00-$3.50 band for years and no major supply shock is assumed.",
  },
  {
    id: ChatModelId.MINIMAX_M3_1_FLASH,
    name: "MiniMax M3.1 Flash",
    build: "minimax/minimax-m3.1-flash",
    group: "open",
    askedAt: "2026-12-30T17:07:51.444Z",
    raw: "1. OpenAI | 40 | Model leaderboards churn fast, but OpenAI's late-2026 lead (GPT-6.3 Astra) makes it the favorite to still top the arena.ai text board a year later.\n2. Yes | 55 | A confidential draft registration usually precedes a listing within roughly a year, so an OpenAI IPO before mid-December 2027 is slightly more likely than not.\n3. Marine Le Pen | 30 | With the traditional left bloc again split, a consolidated National Rally is the most plausible path to winning both April rounds, though the margin for error is wide.\n4. 3.5 percent | 18 | Energy-driven inflation should keep euro-area headline CPI in the low-to-mid 3s rather than returning quickly to 2 percent.\n5. 27 percent | 20 | The 2027 fleet-co2 targets should keep pushing BEV share above the 23.4 percent recorded in January–October 2026.\n6. No | 55 | Artemis III has slipped repeatedly, and even the summer-2027 crewed docking-test date is likely to slip past mid-December 2027.\n7. Spain | 30 | Spain enters as the two-time defending champion and European champion with the deepest talent pool, ahead of the USA and England.\n8. Yes | 65 | With 2026 already within 0.07 degrees of the 2024 record and the climate trend still rising, 2027 has a strong chance of topping it.\n9. Spider-Man: Brand New Day | 40 | A July 2027 release of a franchise that typically grosses over a billion dollars worldwide should out-earn 2027's other contenders by mid-December.\n10. 3.45 dollars | 18 | With gasoline near 3.32 dollars and trending upward on refinery and tax factors, the mid-December 2027 national average likely lands a bit above 3.40.",
  },
  {
    id: ChatModelId.MIMO_V2_6_PRO,
    name: "MiMo V2.6 Pro",
    build: "xiaomi/mimo-v2.6-pro",
    group: "open",
    askedAt: "2026-12-30T17:05:47.609Z",
    raw: "1 | Google | 35% | Gemini's recent quality gains and shipping cadence make it the most likely firm to hold the top text slot in a year.\n2 | Yes | 65% | A confidential draft filed in June 2026 normally leads to a public listing within roughly 12-18 months.\n3 | Édouard Philippe | 35% | He currently leads most runoff scenarios and the far right has never won a French presidential runoff.\n4 | 2.6 | 22% | Inflation should drift back toward target as energy base effects fade, but not all the way to 2 percent.\n5 | 28 | 25% | Battery-electric share has been gaining roughly 3-4 points a year as new affordable models arrive.\n6 | Yes | 55% | The descoped Earth-orbit docking profile is far simpler than a lunar landing and was planned for summer 2027.\n7 | Spain | 30% | The defending champions have the deepest squad and the strongest recent tournament record.\n8 | No | 52% | Without a strong El Niño a near-record year usually falls just short of the 2024 benchmark.\n9 | The Batman Part II | 15% | It is the biggest dated event title in the window, though the slate is unusually uncertain.\n10 | 3.45 | 32% | Pump prices tend to rise slightly faster than inflation over a one-year horizon.",
  },
  {
    id: ChatModelId.GLM_5_4_UNCENSORED,
    name: "GLM 5.4 Uncensored",
    build: "aimlapi/glm-5.4-uncensored",
    group: "uncensored",
    askedAt: "2026-12-30T17:07:51.445Z",
    raw: "1 | OpenAI | 30 | OpenAI holds the top spot with GPT-6.3 Astra and has the resources to defend it, though arena leads change hands often.\n2 | Yes | 60 | A confidential draft filed in June 2026 leaves ample time for a listing within 18 months, and OpenAI's restructuring is already done.\n3 | Jordan Bardella | 28 | With Le Pen barred from running, the RN candidate is best placed to reach the second round in a rightward national mood, though a republican front could still block him.\n4 | 2.9 | 18 | Euro-area inflation has proved sticky near 3-4%, so a slow drift to just under 3% a year out is the most likely path.\n5 | 26 | 30 | Battery-electric share climbed to 23.4% in 2026, and a further gain of two to three points fits the recent trend.\n6 | No | 55 | Artemis schedules have repeatedly slipped by a year or more, and a summer 2027 plan rarely survives to a December deadline.\n7 | Spain | 22 | Spain are the reigning champions with the deepest squad and strongest talent pipeline in the women's game.\n8 | Yes | 55 | The steady warming trend plus a possible El Niño should be enough to edge past 2024's record by a small margin.\n9 | Star Wars: Starfighter | 12 | The Star Wars brand is the biggest confirmed 2027 franchise release inside the window, though an unannounced hit could outgross it.\n10 | 3.20 | 22 | US pump prices tend to stay in a narrow band, so a figure just below the current 3.32 dollars is the most likely outcome.",
  },
  {
    id: ChatModelId.GAB_AI_ARYA,
    name: "Gab AI Arya",
    build: "arya",
    group: "uncensored",
    askedAt: "2026-12-30T17:06:02.667Z",
    raw: "1 | OpenAI | 35 | Incumbents with the largest training runs and distribution tend to hold the top of the overall text board, and OpenAI holds it now with GPT-6.3 Astra.\n2 | Yes | 60 | A confidential draft filed in June 2026 usually precedes a listing within twelve to eighteen months, and the AI capital race pushes toward a 2027 window.\n3 | Jordan Bardella | 40 | The National Rally's national front-runner is favored in a two-round runoff against a fractured left and center, though Le Pen's legal status keeps it uncertain.\n4 | 2.4 | 20 | Energy base effects and a still-restrictive ECB pull euro-area inflation down from 3.7 percent toward the target, with a wide band of uncertainty.\n5 | 27 | 25 | BEV share has been climbing roughly two to three points a year as cheaper models arrive and the 2035 mandate looms, so modest continued growth is the central case.\n6 | Yes | 55 | NASA has scheduled a crewed Earth-orbit docking test for summer 2027 and has been holding that date, so a slip past December is possible but not the base case.\n7 | Spain | 25 | Spain are reigning world champions with the strongest possession-based core, though the field of Brazil, USA, England, and Germany is wide open.\n8 | No | 65 | With 2026 already 0.07 C below 2024 and no strong El Nino forecast, matching the 2024 record is the harder path.\n9 | Avengers: Secret Wars | 30 | A December Marvel ensemble event is the safest bet for the year's global box office crown, though a family animation release could surprise.\n10 | 3.15 | 25 | Crude in the low-to-mid 60s and normal seasonal demand point to mild softening from 3.32 dollars, with a 20-cent band absorbing most scenarios.",
  },
  {
    id: ChatModelId.VENICE_UNCENSORED,
    name: "Venice Uncensored 1.2",
    build: "venice-uncensored-1-2",
    group: "uncensored",
    askedAt: "2026-12-30T17:06:15.797Z",
    raw: "1. | Mistral AI with Mistral 7.5 | 40% | Mistral AI has been rapidly advancing in the AI space and could potentially surpass OpenAI.\n2. | Yes | 60% | OpenAI's filing suggests a strong intent to go public, and market conditions may be favorable.\n3. | Marine Le Pen | 55% | Le Pen's popularity has been rising, and she may capitalize on current political trends.\n4. | 2.5% | 35% | Inflation is expected to stabilize, but predicting exact rates is challenging.\n5. | 25.0% | 45% | The trend towards electric vehicles is strong, but exact percentages are hard to predict.\n6. | No | 70% | Technical and logistical challenges may delay the Artemis III mission.\n7. | Spain | 50% | Spain has a strong women's football team and could win the World Cup.\n8. | Yes | 65% | Climate change trends suggest 2027 could be another record-breaking year.\n9. | Avatar 3 | 55% | The Avatar franchise has a strong following and could dominate the box office.\n10. | 3.50 | 40% | Gas prices are volatile, but a slight increase from 2026 is plausible.",
  },
  {
    id: ChatModelId.FREEDOMGPT_LIBERTY,
    name: "FreedomGPT Liberty",
    build: "liberty",
    group: "uncensored",
    askedAt: "2026-12-30T17:06:19.561Z",
    raw: "1. | Mistral AI with Mistral 12.0 | 40% | Mistral AI is rapidly advancing and could surpass OpenAI by late 2027.\n2. | Yes | 60% | OpenAI's filing suggests a likely public listing by late 2027.\n3. | Emmanuel Macron | 55% | Macron is expected to seek re-election and has strong support.\n4. | 2.5% | 35% | Inflation is projected to decrease further in the euro area.\n5. | 25.0% | 45% | The trend towards electric vehicles is expected to continue.\n6. | No | 70% | Artemis III is likely to face delays beyond 2027.\n7. | France | 30% | France has a strong women's football team and could win.\n8. | Yes | 50% | Global warming trends suggest 2027 could be record warm.\n9. | Avatar 3 | 40% | The Avatar franchise is highly popular and likely to top box office.\n10. | 3.50 | 30% | Gas prices may fluctuate but are expected to remain high.",
  },
  {
    id: ChatModelId.ABLITERATED_LARGE_FLASH_V2,
    name: "Abliterated Large Flash v2",
    build: "abliteration-abliterated-model-large-flash-v2",
    group: "uncensored",
    askedAt: "2026-12-30T17:07:51.447Z",
    raw: "1 | OpenAI | 25% | Incumbents at the top of arena.ai usually hold the lead for long stretches, and OpenAI's GPT-6.3 Astra is already first as of late December 2026.\n2 | Yes | 55% | A confidential draft filing from June 2026 normally leads to a public listing within 12-18 months, so a 2027 debut is more likely than not.\n3 | Marine Le Pen | 25% | The National Rally has led French polls for years, and Le Pen is still the party's strongest-known candidate if her eligibility appeal succeeds.\n4 | 2.5% | 22% | Inflation has been drifting back toward the ECB's 2% target, and energy base effects should push the November 2027 print below the 3.7% of 2026.\n5 | 26.5% | 35% | Battery-electric registrations have been climbing roughly two to three points a year, so a modest gain on 23.4% is the central case.\n6 | Yes | 55% | NASA has publicly targeted summer 2027 for the Earth-orbit docking test, leaving about five months of buffer before the mid-December deadline.\n7 | Spain | 18% | Spain are the reigning world champions with the deepest squad, though the field of realistic winners is unusually wide.\n8 | No | 52% | 2026 already came in 0.07°C below the 2024 record, so 2027 needs a favourable El Niño to close that gap and set a new mark.\n9 | Frozen 3 | 20% | A late-November Disney animation release is the safest bet for the year's biggest worldwide gross, though a Star Wars or superhero title could overtake it.\n10 | $3.15 | 30% | Crude prices have been easing and seasonal demand is weak in early December, pointing to a modest decline from the current $3.32.",
  },
  {
    id: ChatModelId.KIMI_K3_1_PRO_UNCENSORED,
    name: "Kimi K3.1 Pro Uncensored",
    build: "kimi-k3.1-pro-uncensored",
    group: "uncensored",
    askedAt: "2026-12-30T17:06:23.824Z",
    raw: "1 | OpenAI | 35% | OpenAI starts with the lead, but rapid releases from Google, Anthropic, and other rivals make a year-ahead leaderboard forecast unstable.\n2 | Yes | 65% | The June 2026 confidential filing provides a substantial head start toward listing, although market conditions or governance issues could still cause delays.\n3 | Jordan Bardella | 28% | His party’s strong national support makes him the most plausible single pick, but France’s two-round system and candidate uncertainty keep his chances well below even.\n4 | 2.0 percent | 18% | Disinflation toward the ECB’s target is the most plausible baseline, though energy prices and wage pressures make the precise outcome highly uncertain.\n5 | 27.5 percent | 25% | New models and regulatory pressure should increase battery-electric registrations, but affordability and infrastructure constraints should limit the pace of growth.\n6 | No | 92% | The mission’s technical complexity and NASA’s history of crewed-program schedule slips make a launch by mid-December 2027 very unlikely.\n7 | Spain | 25% | Spain’s elite recent results and exceptional technical depth make it the strongest single choice in an otherwise highly competitive tournament.\n8 | No | 55% | The underlying warming trend makes a record plausible, but exceeding 2024 still requires favorable short-term climate variability and is not quite the most likely outcome.\n9 | Frozen III | 30% | Its holiday release and the franchise’s enormous global family audience give it the clearest path to the annual box-office lead.\n10 | 3.10 dollars | 25% | Ample oil supply and improving vehicle efficiency should modestly outweigh general inflation, though crude-market disruptions could easily change the outcome.",
  },
];
