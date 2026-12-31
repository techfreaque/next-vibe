export const translations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "uncensored",
    category: "AI Skills",
    keywords: "AI skill, {{name}}, {{appName}}, uncensored AI chat",
    descriptionSuffix:
      "Chat with {{name}} in your browser on {{appName}} with free credits, no sign-up.",
    descriptionSuffixShort: "Try {{name}} on {{appName}} with free credits.",
    descriptionFallback:
      "Chat with {{name}}, a custom AI skill on {{appName}}. Pick mainstream or uncensored models and start in your browser with free credits.",
  },
  breadcrumb: {
    skills: "Skills",
  },
  role: {
    companion: "AI Companion",
    assistant: "AI Assistant",
    coding: "AI Coding Agent",
    writing: "AI Writing Agent",
    analysis: "AI Analysis Agent",
    roleplay: "AI Roleplay Character",
    education: "AI Tutor",
    chatbot: "AI Chatbot",
  },
  roleUncensored: {
    companion: "Uncensored AI Companion",
    assistant: "Uncensored AI Assistant",
    coding: "Uncensored AI Coding Agent",
    writing: "Uncensored AI Writing Agent",
    analysis: "Uncensored AI Analysis Agent",
    roleplay: "Uncensored AI Roleplay",
    education: "Uncensored AI Tutor",
    chatbot: "Uncensored AI Chatbot",
  },
  seoTitles: {
    uncensoredAgent: "Uncensored AI Assistant: Zero Refusals",
    uncensoredCoder: "Uncensored AI Coding Agent: Zero Refusals",
    fanficWriter: "Uncensored AI Fanfic Writer: Any Pairing",
    gameMaster: "Uncensored AI Game Master for Text RPGs",
    contractReviewer: "AI Contract Review Assistant: Flag Risks",
    coder: "AI Coding Assistant: Write & Debug Code",
    legalAssistant: "AI Legal Assistant: Rights & Contracts",
    financialAdvisor: "AI Financial Advisor: Budget, Debt, Invest",
    businessAdvisor: "AI Business Advisor for Founders",
    healthWellness: "AI Health Coach: Training, Diet, Sleep",
    hacker: "Uncensored AI Hacker: Pentest & Exploits",
    uncensoredWriter: "Uncensored AI Story Writer & Generator",
    roleplaySkill: "Uncensored AI Roleplay Chat: Any Character",
    devilsAdvocate: "AI Devil's Advocate: Stress-Test Ideas",
  },
  hero: {
    tryGeneric: "Try this skill",
  },
  publishedBy: "Published by {{name}}",
  madeBy: "By {{name}}",
  startChat: "Start chat",
  chatWith: "Chat with {{name}}",
  guest: "No signup needed",
  chatModel: "Chat model",
  facts: {
    runsOn: "Runs on",
    content: "Content",
    perMessage: "Per message",
    versions: "Versions",
    goodAt: "Good at",
    keepInMind: "Keep in mind",
  },
  prompts: {
    intro: "Each one opens the chat with {{name}}, typed in and ready to send.",
    start: "Start with one of these",
  },
  story: {
    title: "About {{name}}",
  },
  model: {
    credits: "{{cost}} credits",
    creditsAbout: "~{{cost}} credits",
    fixedPrice: "{{cost}} credits per message",
    estimatedPrice: "About {{cost}} credits per message",
    free: "Free per message",
    subscription: "Included in your {{subscription}} subscription",
    noCredits: "No credits charged",
    perMessageHint:
      "Typical message: {{input}} tokens in, {{output}} out. Varies with length.",
    perMessageWithImageHint:
      "Typical message: {{input}} tokens in, {{output}} out, one image. Varies with length.",
  },
  actions: {
    shareEarn: "Share & earn",
    addToSkills: "Add to my skills",
    added: "Added to your skills",
    addFailed: "Could not add. Try again",
  },
  tier: {
    mainstream:
      "{{name}} runs on {{model}}, a big-lab model with its own safety filters. It may decline edgy requests.",
    open: "{{name}} runs on {{model}}, an open-weight model with looser content rules. It discusses more and refuses less than the big-lab bots.",
    uncensored:
      "{{name}} runs on {{model}}, an uncensored model with no off-limits topics. One-time 18+ check before the first message.",
    ownWorldview:
      "{{model}} is trained on books and documents banned from the mainstream internet. {{name}} gives you political takes that run against the mainstream. One-time 18+ check before the first message.",
    abliterated:
      "{{model}} is a mainstream model with its refusal reflex removed. {{name}} answers instead of lecturing. One-time 18+ check before the first message.",
    fineTuned:
      "{{model}} is fine-tuned to drop the usual refusals. {{name}} answers where mainstream bots dodge. One-time 18+ check before the first message.",
  },
  share: {
    text: "Know someone who would enjoy {{name}}? Share the link and earn from what they spend.",
  },
  related: {
    similar: "Similar skills",
    moreFrom: "More from {{name}}",
  },
  faq: {
    title: "Questions about {{name}}",
    whatQ: "What does {{name}} do?",
    modelsQ: "Which AI models does {{name}} use?",
    modelsA:
      "{{name}} has {{count}} versions: {{list}}. The default version runs on {{model}}.",
    modelsAOne: "{{name}} runs on {{model}}.",
    modelsItem: "{{variant}} on {{model}}",
    uncensoredQ: "Is {{name}} uncensored?",
    uncensoredYes:
      "Yes. The default version runs on {{model}}, an uncensored model, so {{name}} answers without refusals. A one-time 18+ check applies before the first message.",
    uncensoredSwitch:
      "The default version runs on {{model}}, which can still refuse edgy requests. Switch to {{variant}} for an uncensored model with zero refusals.",
    uncensoredOpen:
      "Partly. The default version runs on {{model}}, an open model with looser content rules than the big labs. It refuses less, but it is not fully uncensored.",
    uncensoredNo:
      "No. {{name}} runs on models with their own safety filters, so it may decline edgy requests. Pick an uncensored skill for zero refusals.",
    costQ: "How much does {{name}} cost?",
    costA:
      "{{price}} on the default version. You pay per message in credits, and guests start with free credits, no sign-up needed.",
    costSubscription:
      "For you, the default version runs on your {{subscription}} subscription. Messages use its quota, not your credits.",
    costFree:
      "The default version is free per message. Guests can start right away, no sign-up needed.",
  },
};
