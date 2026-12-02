export const translations = {
  meta: {
    title: "Stripe paused our card payments. Cards were back by 01:19",
    description:
      "Stripe paused our card charges over an adult-content label. Our AI ops team had Whop live the same night. No model or page changed. The full log, with numbers.",
    category: "Behind the scenes",
    imageAlt:
      "How the AI ops team behind {{appName}} replaced its card processor in one night",
    keywords:
      "Stripe paused account, Stripe adult content, payment processor, Whop payments, uncensored AI, AI ops agent, NOWPayments, crypto payments, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Behind the scenes",
    readTime: "6 min read",
    title:
      "Stripe paused our card payments. My AI agents had a new provider live by 01:19.",
    subtitle:
      "No model removed, no page softened. How Thea and her coding agents replaced our card processor overnight, and what broke along the way.",
  },
  intro: {
    lead: "On 27 November, in the evening, Stripe paused every incoming card charge for unbottled.ai. The label: adult content, a prohibited category. At 01:19 UTC the next morning, cards worked again through a new provider. I wrote none of that code.",
    p2: "Thea, our AI ops agent, ran the response. She split it into jobs and handed each one to coding agents: research providers, keep crypto checkout open, build the new card integration, move existing subscribers. I made one decision, verified my identity with the new provider and tested the result in the morning. This is the log of those five days, with the numbers and the mistakes.",
  },
  pause: {
    title: "What happened",
    p1: "Stripe classified unbottled.ai as adult content and stopped accepting charges. New subscriptions, credit packs and card renewals all stopped at once. Crypto through NOWPayments kept working, because it never touched Stripe.",
    p2: "That is Stripe's call. Their rules are their rules, and I am not going to argue them in a blog post. What we are: a general AI platform with well over a hundred models for chat, image, video, music and speech, plus an API. Some of those models are uncensored. Adults choose their own filter level, and every uncensored model sits behind a one-time 18+ confirmation.",
    callout:
      "We did not remove a single model, filter setting or page to get card payments back. Uncensored stays uncensored.",
  },
  decision: {
    title: "The one decision that needed a human",
    p1: 'That evening a research agent checked 26 payment providers against their own published rules. The result was blunt. Most mainstream processors would take us only if we dropped explicit image models and rewrote our copy. Some ban "NSFW chatbots" or "AI companions" outright. One bans the word "uncensored" in your marketing.',
    p2: "That word is the product. So the choice fit on one line: change what unbottled.ai is, or find a processor that takes it as it is. I picked the second. One sentence, and the only decision in this story I can claim.",
    p3: "We went with Whop. It could be set up the same night, it had a sandbox to test against, and its API covered subscriptions, packs, refunds and disputes. Adult-friendly billing companies stay on the shortlist as a backup.",
  },
  timeline: {
    title: "One night, start to finish",
    intro: "Times in UTC, from the ops log.",
    pause: {
      time: "27 Nov, 20:46",
      title: "Pause logged",
      body: "Card payments are failing at the account level. Thea opens an incident and starts three agents: provider research, a crypto fallback and an appeal draft.",
    },
    fallback: {
      time: "27 Nov, 21:02",
      title: "Crypto fallback ready",
      body: "While cards are down, checkout leads with crypto and says why, in all 8 languages. Within the hour, coin minimums come live from NOWPayments, so nobody picks a coin that can't pay.",
    },
    move: {
      time: "27 Nov, 21:24",
      title: "A way out for existing subscribers",
      body: "A card on the subscription page that moves a Stripe plan to the new provider without losing paid days. Built and tested. Not sent yet.",
    },
    sandbox: {
      time: "27 Nov, 22:52",
      title: "Whop works in the sandbox",
      body: "A plan and a credit pack paid with a test card. Every payment webhook replayed twice, credits granted once. Signed webhooks, a catalog sync for all 27 plans and packs, cancel at period end.",
    },
    outage: {
      time: "28 Nov, 00:39",
      title: "Our own outage",
      body: "A deploy recreated the database container from the wrong image. The site returned errors for about ten minutes. Restored, root-caused and guarded the same night. An earlier deploy had failed at boot and was rolled back.",
    },
    live: {
      time: "28 Nov, 01:19",
      title: "Cards are back",
      body: "Whop live on both servers, Stripe hidden from checkout, all 27 plans synced. About four and a half hours after the pause hit the log.",
    },
  },
  move: {
    title: "Moving the people who already paid",
    p1: 'New customers were the easy part. Thirteen subscribers still paid through Stripe, and Stripe would not renew them. So the agents built "Move my plan". You pay the same plan through Whop or crypto, and you keep every day you already paid for. No day is billed twice. The old Stripe subscription is cancelled only after the new one is stored.',
    p2: "I tested it the next morning and found two bugs. My credit pack purchase went through fine, but the move card was missing from the real subscription page. It only showed inside an admin tool. Fixed and live 37 minutes after I reported it. Then my test move granted next month's credits right away instead of at the new period start. Thea held the announcement email until that was fixed too.",
    p3: "The email went out to all 13 card subscribers on 28 November at 15:19 UTC: what happened, what to do, by when.",
    callout:
      "Honest number: by 1 December, one of the 13 had moved. A reminder three days before each renewal is built and waits for my sign-off. A failed renewal gets a seven-day grace period with a direct link to move.",
  },
  numbers: {
    title: "The numbers",
    intro:
      "Card revenue through Whop from 28 November to 1 December, midday UTC, from our finance backfill.",
    stats: {
      charges: { value: "21", label: "card charges" },
      gross: { value: "$486.52", label: "gross, before fees and tax" },
      refund: { value: "$8", label: "refunded, one sale" },
      subs: {
        value: "24",
        label: "paying subscriptions on 1 Dec, up from 11 on 28 Nov",
      },
    },
    p1: "Crypto added $18 in the same window, from two payments. On card, credits land 5 to 11 seconds after the payment clears.",
    p2: "Two more bugs surfaced on the way. Refunding a Whop subscription did not take back the credits that plan had granted. A real refund on 30 November exposed it, and the fix shipped that day. And our finance reports showed zero card revenue for four days, because Whop payments never reached the revenue tables. A backfill on 1 December put all 21 charges in. Since 2 December a daily job checks every Stripe and Whop subscription against the provider's own records.",
    p3: "From the pause to 2 December, 30 payment commits shipped. New card subscriptions keep coming in: three on 2 December by mid-afternoon.",
  },
  lesson: {
    title: "What this says about unbottled",
    p1: "One processor can switch off your revenue in an evening. Crypto carried us for four and a half hours. I now treat payments like servers: the second path is ready before you need it.",
    p2: "The bigger point is what we did not do. The cheap way back to a mainstream processor was to delete models and soften pages. We didn't. Uncensored on unbottled means we add no content filters and no refusal layers of our own. That does not change because a checkout provider would prefer it.",
    p3Before: "If you subscribed by card before 28 November, your",
    subscriptionLink: "subscription page",
    p3After: "has the move card. New here? Card and crypto both work.",
    p4Before: "And if you want to see what we refused to change, start with",
    uncensoredLink: "the uncensored models",
    p4After:
      ". The agents did the night shift. I did the test purchase in the morning.",
  },
  cta: {
    title: "Same models. New checkout.",
    subtitle:
      "Uncensored and mainstream models side by side. Pay by card or crypto.",
    chat: "Start a chat",
    plans: "See plans",
  },
};
