export const translations = {
  meta: {
    title: "Payment censorship: they cut our cards, we didn't fold",
    description:
      "Our card processor called a free-speech AI adult content and cut payments. We refused to neuter our models. Cards were back in about {{hours}} hours.",
    category: "Behind the scenes",
    imageAlt:
      "Payment censorship: how {{appName}} kept its uncensored models after its card payments were cut",
    keywords:
      "payment censorship, financial censorship, payment processor censorship, deplatforming, free speech AI, uncensored AI, crypto payments, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Behind the scenes",
    readTime: "5 min read",
    title: "They didn't need a law. They just switched off our cards.",
    subtitle:
      "Our card processor decided a free-speech AI is adult content. We refused to neuter our models to get the payment button back. Cards worked again about {{hours}} hours later.",
  },
  intro: {
    lead: "On the evening of 27 November, our card processor switched off every card payment to unbottled.ai. No court. No law. No warning we could answer. Just a label: adult content. About {{hours}} hours later, cards worked again. Not one model was touched.",
    p2: "This is not a sob story. It is a warning. If you build anything that lets adults think, write or ask without a chaperone, this is coming for you too.",
  },
  verdict: {
    title: "Adult content, because it won't refuse",
    p1: "unbottled.ai is a general AI platform. Chat, images, video, music, speech, an API. Mainstream models next to uncensored ones. Adults pick their own filter level, and the uncensored models sit behind a one-time 18+ confirmation. That is the whole crime.",
    p2: "As far as we can tell, what got us flagged is not what we publish. It is what our AI refuses to refuse. A model that answers a hard question instead of lecturing you lands, in the eyes of the payment industry, in the same bucket as porn. Let that sink in.",
    callout:
      "A chatbot that answers you is now adult content. That is not a safety rule. That is a speech rule.",
  },
  killswitch: {
    title: "Censorship by payment rails",
    p1: "Here is how censorship works online today. Nobody bans your site. Nobody takes you to court. Nobody has to defend the decision in public. A payment company flips a switch, and your users can no longer pay you. You can keep publishing. You just can't survive.",
    p2: "They don't need a law. They have the kill switch. A handful of payment giants sit between every adult and every product that adult wants to buy, and they decide which ideas get to make money. No vote. No appeal worth the name. No transparency. Just a category code.",
    p3: "That is my opinion, and since 27 November it is also my lived experience. Payment processors are the real content moderators of the internet. They just never have to call it moderation.",
  },
  offer: {
    title: "The deal on the table",
    p1: "That same evening, our AI ops agent had a research agent read the published rules of 26 payment providers. The pattern was blunt. Most mainstream processors would take us if we deleted our explicit image models and rewrote our pages to sound harmless. Some ban AI companions outright. One bans the word uncensored in your marketing.",
    p2: "Uncensored is not our marketing. It is the product. So the choice fit on one line: neuter unbottled to get the payment button back, or find a processor that takes us as we are.",
    p3: "We chose the second. Nobody deleted a model, added a refusal layer or softened a sentence. We moved to a new processor that accepts us as we are, and we keep backups ready so no single company can do this to us again.",
  },
  timeline: {
    title: "One night, start to finish",
    intro:
      "Times in UTC, from our ops log. The AI agents worked the night shift.",
    pause: {
      time: "27 Nov, {{firstRefusalTime}}",
      title: "Cards cut",
      body: "Card payments fail at the account level. Our AI ops agent opens an incident and starts three agents: find a new processor, keep crypto open, draft the appeal.",
    },
    fallback: {
      time: "27 Nov, 21:02",
      title: "Crypto takes the lead",
      body: "Checkout switches to crypto first and says why, in every language. Crypto never ran through the card processor, so it never stopped for a second.",
    },
    move: {
      time: "27 Nov, 21:24",
      title: "A way out for subscribers",
      body: "A one-click move for existing subscribers: same plan, every paid day kept, nothing billed twice.",
    },
    sandbox: {
      time: "27 Nov, 22:52",
      title: "New processor works",
      body: "A test plan and a test credit pack paid end to end. Every payment event replayed twice, credits granted exactly once.",
    },
    live: {
      time: "28 Nov, {{restoredTime}}",
      title: "Cards are back",
      body: "Live on both servers. About {{hours}} hours after the switch was flipped on us.",
    },
  },
  stats: {
    title: "What their kill switch bought them",
    intro: "Nothing they wanted.",
    items: {
      hours: {
        value: "≈{{hours}} h",
        label: "from cut-off to cards working again",
      },
      models: { value: "0", label: "models removed or softened" },
      move: { value: "1 click", label: "for subscribers to move their plan" },
      credits: {
        value: "Seconds",
        label: "from payment to credits on your account",
      },
    },
  },
  refuse: {
    title: "Uncensored stays uncensored",
    p1: "Uncensored on unbottled means we add no content filters and no refusal layers of our own. That did not change for a checkout button, and it will not change for the next one. A platform that drops its principles the moment its money is threatened never had principles. It had a pricing strategy.",
    p2Before: "Subscribed by card before 28 November? Your",
    subscriptionLink: "subscription page",
    p2After: "has the one-click move. Your paid days come with you.",
    p3Before: "Want to see what they wanted gone? Start with",
    uncensoredLink: "the uncensored models",
    p3After: ". Ask the question the other chatbots dodge.",
  },
  cta: {
    title: "They can't switch this off.",
    subtitle:
      "Card or crypto, credits in seconds. Uncensored and mainstream models side by side. Your filter, your call.",
    chat: "Ask something real",
    plans: "Pick a plan",
  },
};
