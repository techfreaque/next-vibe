export const translations = {
  nav: {
    home: "Home",
  },
  breadcrumb: "Help",
  meta: {
    contact: {
      title: "Need Help With {{appName}}? Credits, Chat & API",
      description:
        "Check what credits cover, how to start an uncensored chat or where to find your API key. Still stuck? Contact {{appName}} support.",
      category: "Support",
      imageAlt: "{{appName}} help center",
      keywords:
        "{{appName}} help, {{appName}} FAQ, AI chat support, uncensored AI help, AI credits, AI API access",
      ogTitle: "Uncensored AI Help Center | {{appName}}",
      ogDescription:
        "Fast answers on uncensored AI models, free guest credits, privacy, API keys and self-hosting, plus email and Discord support.",
      twitterTitle: "Uncensored AI Help Center | {{appName}}",
      twitterDescription:
        "Answers on uncensored AI models, free credits, API keys and direct support.",
    },
  },
  pages: {
    help: {
      title: "How can we help?",
      subtitle:
        "Quick answers first. Guides for the deep dives. A human when you need one.",
      guide: {
        title: "Ask the site guide",
        body: "Open a chat with a directory of the site. Ask where to go or how to get started.",
        open: "Open guide chat",
        apiKeys: "API keys",
        prompt:
          "Help me use {{appName}}. First ask what I want to do. Then explain the next step briefly and link to the relevant page using only the directory below. Say when a question needs support.",
      },
      topics: {
        title: "Find your way",
        models: {
          title: "Models",
          body: "Compare {{modelCount}} chat models by price, context and censorship level.",
        },
        uncensored: {
          title: "Uncensored AI chat",
          body: "Which uncensored models answer straight, and how to start.",
        },
        skills: {
          title: "Skills",
          body: "Ready-made specialists and characters. Or build your own.",
        },
        studio: {
          title: "Media Studio",
          body: "Images, video, music, speech and transcription in one place.",
        },
        pricing: {
          title: "Plans and credits",
          body: "What a plan includes, how credits work and how to top up.",
        },
        api: {
          title: "API docs",
          body: "OpenAI and Anthropic compatible endpoints with copyable examples.",
        },
        selfHost: {
          title: "Self-host",
          body: "Run your own instance from the open source code.",
        },
        security: {
          title: "Security & data",
          body: "German hosting, transit encryption, current at-rest status and DPA.",
        },
      },
      directSupport: {
        title: "Direct support",
        footerLabel: "Help & Support",
        note: "Contact form and email go directly to our team, alongside Discord for community help. We do not offer live chat or phone support.",
        formCta: "Send a message",
        statusCta: "Service status",
      },
      info: {
        title: "Still stuck? Talk to us",
        intro:
          "Send a message below or reach us directly. We read every request.",
        discord: "Discord",
      },
      notAllowed: {
        title: "What's not allowed",
        intro:
          "We add no filters of our own, and offensive but legal content is fine. These uses are illegal whichever model you pick, and banned on {{appName}}:",
        items: {
          csam: "Sexual content involving minors, in any form. Drawings, fiction and AI images included.",
          intimate:
            "Nude or sexual images, video or audio of a real person without their consent, deepfakes included.",
          deepfakes:
            "Fake images or voice clones of real people passed off as genuine to deceive, defame, harass or blackmail.",
          impersonation:
            "Pretending to be a real person, company or authority to commit fraud or phishing.",
          otherLaw:
            "Anything else that breaks the law, for example calls to violence.",
        },
        consequences:
          "If we learn about it, we can remove the content and close the account without warning. Where the law requires it, especially for child sexual abuse material, we report it to the authorities.",
        link: "Full rules in our Terms of Service",
      },
      guides: {
        title: "Popular guides",
      },
      faq: {
        title: "Frequently asked questions",
        more: "Read more",
        questions: {
          q1: {
            question: "What is {{appName}}?",
            answer:
              "{{appName}} is an AI chat platform with {{modelCount}} models: mainstream, open and uncensored. You pick the model and with it how much filtering you want. Skills, folders, media generation and an API come on top.",
          },
          q2: {
            question: "What payment methods do you accept?",
            answer:
              "Card via Whop, plus crypto (Bitcoin, Ethereum, stablecoins) via NOWPayments. Plans start at {{subscriptionPrice}} a month. Credit packs are a top-up for subscribers.",
          },
          q3: {
            question: "How does the credit system work?",
            answer:
              "Every model costs credits per use. Free credits get you started. With monthly billing, each payment adds credits: {{subscriptionPrice}} for {{subscriptionCredits}}, {{plusPrice}} for {{plusCredits}}, {{proPrice}} for {{proCredits}}, {{ultraPrice}} for {{ultraCredits}}. Need more? Subscribers top up with credit packs ({{packPrice}} for {{packCredits}} credits). Pack credits never expire and work across all {{modelCount}} AI models.",
          },
          q4: {
            question: "Is my data private and secure?",
            answer:
              "Private folders are visible only to you. Incognito mode keeps chat history off our servers, though generated media files are still stored there. Export all your data or delete your account and the personal data tied to it from Settings. We never sell your data.",
          },
          q5: {
            question: "Can I try it without an account?",
            answer:
              "Yes. Guests get up to {{freeCreditsGuest}} free credits per month. A free, verified account raises that to {{freeCreditsSignedIn}}, and a confirmed newsletter subscription to {{freeCreditsMax}}.",
          },
          q6: {
            question:
              "What is the difference between abliterated and uncensored models?",
            answer:
              "Abliterated models are mainstream models with their refusal behavior removed, so they answer instead of dodging. Uncensored LM is different: it is trained on books and documents banned from the mainstream internet, resulting in a model with contrary political opinions.",
          },
          longChats: {
            question: "How do I keep a long chat or campaign?",
            answer:
              "Start in Private to keep the chat in your account. Incognito chats stay in the browser you used, so download a copy before clearing site data or switching browsers. In the chat's menu, choose Export, then Markdown (readable) or JSON (all data). When the AI summarises older messages, you can still read the original messages in the chat. To carry details across sessions, keep a campaign log in Cortex under Documents and ask the AI to read it at the start of each session and update it at the end. You can also give a Favorite or a custom Skill a higher Context Memory Budget, within the model's limit. Sending more history can cost more per reply.",
          },
          q7: {
            question: "How do I get API access?",
            answer:
              "API keys unlock with your first purchase, a plan or a credit pack. Free credits do not unlock the API. Then create a key in your account and point any OpenAI or Anthropic client at our base URL.",
          },
          q8: {
            question: "Can I run {{appName}} on my own server?",
            answer:
              "Yes. The code is open source. Clone the repository, run bun i and vibe dev, then finish the setup in the browser. You can connect your instance to your {{appName}} account.",
          },
          q9: {
            question: "Can the AI work on its own, like Codex?",
            answer:
              "Yes. In chat it runs up to {{steps}} tool steps per turn without stopping to ask: it searches the web, reads pages, saves to your memories and documents, and generates images or video. Set the limit from {{minSteps}} to {{maxSteps}} in chat settings. Autopilot runs scheduled sessions on your open work while you are away. For code, a self-hosted instance hands tasks to Claude Code, Codex or OpenCode on your own machine.",
          },
          q10: {
            question: "Why does a reply sometimes take long?",
            answer:
              "Some models think before they write, and big models on busy providers answer slower. While the model works, the chat shows Thinking… or Receiving response…, so you know it is still going. If a provider is overloaded or out of quota, we retry automatically. If the connection to a provider drops, you get a clear message right away and can retry or switch models. Work already done is kept. Want speed? Pick a smaller model.",
          },
          q11: {
            question: "Is there a mobile app?",
            answer:
              "{{appName}} works in any mobile browser on iOS and Android, with the same chat, Media Studio and account features. There is currently no published App Store or Google Play app. The open-source next-vibe repository includes an Expo / React Native mobile target in beta that developers can build from source.",
          },
        },
      },
    },
  },
};
