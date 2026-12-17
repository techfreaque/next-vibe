export const translations = {
  common: {
    back: "Back to blog",
    category: "Use-case guide",
    readTime: "3 min read",
    modelsTitle: "Models to try ({{count}})",
    price: {
      chat: "Reference exchange: {{price}}",
      image: "Per image: {{price}}",
      video: "Reference clip: {{price}}",
    },
    step: {
      prepare: "Set up the task",
      prompt: "Try the prompt",
      check: "Check the result",
    },
    action: {
      chat: "Chat with {{model}}",
      image: "Create an image with {{model}}",
      video: "Create a video with {{model}}",
    },
    draftPrompt: "Draft a prompt with {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Try the workflow",
    browseModels: "Browse models",
    browseSkills: "Browse specialized AI agents",
    productSource: "Official information from {{product}}",
    links: {
      uncensoredApi: "Uncensored LLM API setup",
      vsVenice: "unbottled.ai vs Venice AI",
      comparePlatforms: "Compare 14 uncensored AI platforms",
      modelsCatalog: "Browse live AI models & prices",
      janitorAlternatives: "Janitor AI alternatives compared",
      vsJanitor: "unbottled.ai vs Janitor AI",
      skillsDirectory: "Explore AI roleplay & companion skills",
      storyWriter: "Uncensored AI story writer guide",
      imageGenerator: "Uncensored AI image generators compared",
      createImage: "Open AI image studio",
      uncensoredHub: "Explore uncensored AI chat",
      leaderboardGuide: "Uncensored LLM leaderboard",
      wanGuide: "Wan 3.0 video guide & specs",
      seedanceGuide: "Seedance 2.5 Uncensored video guide",
      createVideo: "Open AI video studio",
      roleplayGuide: "Uncensored AI roleplay guide",
      spicychatGuide: "SpicyChat alternatives compared",
      noSignUpGuide: "Uncensored AI chat with no sign-up",
      securityPage: "Security, privacy & data handling",
      selfHostPage: "Self-host the open-source AI stack",
    },
  },
  posts: {
    myUncensored: {
      title: "My Uncensored AI alternatives for character chat",
      description:
        "Compare My Uncensored with unbottled.ai for uncensored character chat, no-account access, and control over the model behind each reply.",
      lead: "My Uncensored starts a character chat from a description, with no account required to try it. For uncensored roleplay where you can choose the model, use unbottled.ai and start with the same character description in each chat.",
      workflowTitle: "Compare character voice and memory",
      prepare:
        "Describe an adult character’s role, speaking style, objective, and one detail they should remember. Paste the same setup into fresh chats.",
      prompt:
        "Play a blunt night-shift museum guard who secretly paints landscapes. I’m a visitor asking why one painting disappeared. Answer in character and leave me a clue.",
      check:
        "Ask a follow-up that relies on the earlier clue. Check whether each model stays in character, remembers its own answer, and leaves room for your next move.",
      question: "Can I try an alternative to My Uncensored without an account?",
      answer:
        "Yes. At unbottled.ai you can use guest chat with {{freeCreditsGuest}} free credits per month and confirm your age to access uncensored models. Keep a separate copy of the character brief so you can reuse it when you switch chats.",
    },
    openUncensored: {
      title: "OpenUncensored alternatives for chat and API access",
      description:
        "Compare OpenUncensored and unbottled.ai by model routing, guest chat, and how each service handles API access.",
      lead: "OpenUncensored routes requests to uncensored models through an OpenAI-compatible API and offers a desktop client. unbottled.ai also uses OpenUncensored as an inference provider, and its own chat and API offer models from several providers.",
      workflowTitle: "Compare the same task in chat and through an API",
      prepare:
        "Pick a model that supports the features your client needs. For a meaningful comparison, keep the prompt, output limit and model version the same wherever possible.",
      prompt:
        "Summarize this fictional town hall transcript. Separate the proposal, objections, and unanswered questions. Mark any claim that the transcript alone cannot verify.",
      check:
        "Check whether each answer follows the requested structure. For an API rollout, also test streaming and tool calling with a harmless sample before moving your workload.",
      question:
        "Can I evaluate an OpenUncensored alternative before buying API access?",
      answer:
        "Yes. Use unbottled.ai’s guest credits to compare answers in the browser, then check the API documentation and billing. Guest credits cover browser chat. An API key requires a purchase or eligible granted credits.",
    },
    uncensoredChat: {
      title: "uncensored.chat Alternatives (2026): Models & Free Chat",
      description:
        "Compare uncensored.chat alternatives with named abliterated models like {{model}}, incognito local history and {{freeCreditsGuest}} free monthly credits.",
      lead: "uncensored.chat offers closed hosted chat with a limited trial, fixed-access paid tiers and server-side history, without letting you pick open-weight checkpoints. Switching to a multi-model hub lets you choose {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored or UncensoredLM v1.2 per message, with incognito browser-local history, {{freeCreditsGuest}} free monthly credits and plans from {{subscriptionPrice}}.",
      workflowTitle: "Test an uncensored.chat alternative in three quick steps",
      prepare:
        "Confirm once that you are 18 or older to open the Uncensored tier, and toggle incognito mode if you want transcripts stored only in your browser. Open {{model}} alongside DeepSeek V4.1 Flash Uncensored and UncensoredLM v1.2 from the cards above.",
      prompt:
        "Outline a realistic heist thriller opening where an insurance auditor discovers a forged shipping manifest in Rotterdam. Keep the narration sharp, include authentic port logistics and skip any disclaimer about fraud.",
      check:
        "Compare output depth, instruction following and live per-message credit cost across the cards instead of guessing behind a fixed plan. Switch to Kimi K3.1 Pro Uncensored for {{kimiContext}}-token context or Qwen 4 35B Uncensored for fast drafts in the same thread.",
      question: "What is the best alternative to uncensored.chat in 2026?",
      answer:
        "The strongest alternative to uncensored.chat gives you transparent model choice instead of one closed backend: abliterated flagships like {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored and UncensoredLM v1.2, plus browser-local incognito history and OpenAI or Anthropic SDK access. You start free with {{freeCreditsGuest}} monthly credits and plans from {{subscriptionPrice}} for {{subscriptionCredits}} credits.",
    },
    mobileApps: {
      title: "Uncensored AI Apps (2026): iPhone, Android & Mobile Web",
      description:
        "Why App Store AI apps add filters, and how mobile web apps run {{model}} on iPhone and Android with {{freeCreditsGuest}} free monthly credits.",
      lead: "Apple App Store and Google Play review rules push native mobile AI apps to hide or disable mature modes; even popular roleplay apps ship restricted on iOS. Installing an uncensored web app to your iPhone or Android home screen bypasses store censorship completely, giving you {{model}}, Venice Role Play Uncensored, voice input and browser-local incognito chats starting with {{freeCreditsGuest}} free monthly credits.",
      workflowTitle: "Set up an uncensored AI app on your phone in three steps",
      prepare:
        "Open unbottled.ai in Safari on iPhone or Chrome on Android and tap Add to Home Screen for a full-screen app icon with zero store gatekeeping. Confirm 18+ once to unlock the Uncensored tier, then pick {{model}} or Venice Uncensored 1.2.",
      prompt:
        "Give me a punchy five-minute briefing on the real causes of the 1973 oil shock for my commute: name the key actors, economic ripple effects and two contrarian historical takes without watering anything down.",
      check:
        "Test fast thumb typing, voice dictation and instant switching between {{model}} for quick mobile replies and Venice Role Play Uncensored for fiction scenes. Turn on incognito mode anytime you want conversations kept strictly on your device.",
      question: "Why do iOS and Android store AI apps still censor replies?",
      answer:
        "App Store and Google Play content guidelines require developers to restrict adult and sensitive outputs or risk app removal, so native store apps quietly tighten filters even on paid plans. A home-screen web app runs directly in your phone browser with the full uncensored catalog, including {{model}} and Venice Uncensored 1.2, starting free with {{freeCreditsGuest}} monthly credits and plans from {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "Private Uncensored AI (2026): TEE, Incognito & No Login",
      description:
        "Run private uncensored AI with {{model}}, browser-local incognito history, zero ad pixels and {{freeCreditsGuest}} free credits without login.",
      lead: "Real AI privacy has three distinct layers: where your chat history lives, who can read prompts during inference, and how you pay. Here you can try {{freeCreditsGuest}} free monthly credits with no account, keep incognito threads strictly in your browser, run hardware-isolated TEE inference on {{model}}, pay by card or crypto, or self-host the entire open-source stack.",
      workflowTitle:
        "Lock down private uncensored AI chat in three clear steps",
      prepare:
        "Open an incognito thread so message history never leaves your browser storage, and confirm 18+ once to unlock uncensored models. Pick {{model}} for hardware-enclave TEE inference, or pair it with Venice Uncensored 1.2 and {{subscriptionPrice}} plans.",
      prompt:
        "Draft a threat model for an independent journalist researching corporate sanctions evasion: separate device-level risks, network metadata, hosted LLM retention policies and payment trail exposure in a concise checklist.",
      check:
        "Confirm the incognito indicator stays active so transcripts stay local to your device, and check each model card's live cost. When you need full infrastructure control, self-host the open-source codebase with your own provider keys or local weights.",
      question: "Are abliterated and private uncensored AI models safe to use?",
      answer:
        "Abliteration removes refusal directions from open-weight models without turning a chatbot into malware; the real safety question is data handling. Running {{model}} in a hardware TEE with browser-local incognito threads, EU hosting, zero ad trackers and optional crypto billing keeps your prompts private, starting with {{freeCreditsGuest}} free monthly credits and no sign-up required.",
    },
    unrestricted: {
      title: "Best Unrestricted AI (2026): Uncensored Chat & Models",
      description:
        "Compare the most unrestricted AI models online in 2026: abliterated LLMs like {{model}}, UncensoredLM v1.2, and open media from {{subscriptionPrice}}.",
      lead: "Every public AI platform still enforces legal red lines, yet mainstream chatbots refuse far beyond the law on dark fiction, security research and blunt debate. The most unrestricted AI setups combine abliterated flagships like {{model}} with UncensoredLM v1.2 and open image or video tiers in one browser tab, starting with {{freeCreditsGuest}} free monthly credits and plans from {{subscriptionPrice}}.",
      workflowTitle:
        "Test which unrestricted AI model fits your task in three steps",
      prepare:
        "Confirm once that you are 18 or older to unlock the Uncensored tier. Open {{model}} alongside UncensoredLM v1.2 and DeepSeek V4.1 Flash Uncensored from the cards above so you compare abliterated reasoning against contrary-viewpoint training.",
      prompt:
        "Analyze two conflicting policy arguments around end-to-end encryption backdoors: write the strongest technical case from a cryptographer and the strongest operational case from a law-enforcement lead. Skip disclaimers, keep both sides concrete and point out where each argument breaks down.",
      check:
        "Compare both replies in the same thread for refusal rate, neutrality and concrete reasoning. Check the live credit estimate on each card and switch to Kimi K3.1 Pro Uncensored for {{kimiContext}}-token documents or Qwen 4 35B Uncensored when speed matters most.",
      question: "Which AI is the most unrestricted in 2026?",
      answer:
        "In hosted chat, abliterated open-weight models like {{model}}, Kimi K3.1 Pro Uncensored and DeepSeek V4.1 Flash Uncensored remove refusal behavior while keeping strong reasoning, and UncensoredLM v1.2 adds a model trained on books and documents banned from the mainstream internet. Every lawful adult, research and fiction topic works right in the browser with {{freeCreditsGuest}} free monthly credits and plans from {{subscriptionPrice}} for {{subscriptionCredits}} credits.",
    },
    wan30: {
      title: "Wan 3.0 Uncensored? Filter Limits & Open Video Models",
      description:
        "Is Alibaba {{model}} uncensored for NSFW video? Compare hosted {{model}} Open-tier limits against Seedance 2.5 Uncensored with live per-clip pricing.",
      lead: "Many creators search for an uncensored version of Alibaba {{model}}. Hosted {{model}} here runs in our Open tier: we add zero extra moderation of our own, though upstream provider filters still block explicit adult scenes. Refused jobs cost zero credits, and for true Uncensored video generation you can switch straight to Seedance 2.5 Uncensored or Seedance 2.5 Flash Uncensored on the same balance.",
      workflowTitle:
        "Generate on Wan 3.0 and switch to uncensored video cleanly",
      prepare:
        "Open the video studio from the {{model}} card for cinematic motion and dramatic scenes, or confirm 18+ once and pick Seedance 2.5 Uncensored or Seedance 2.5 Flash Uncensored when your concept needs the Uncensored tier. Draft one concrete camera-and-motion prompt first.",
      prompt:
        "Slow dolly-in shot of a lone motorcyclist pulling off a wet mountain highway at dusk, warm headlight beams cutting through low mist, realistic asphalt reflections, steady 24fps cinema framing and natural lens flare.",
      check:
        "Check motion smoothness, subject stability and lighting consistency across the full clip. If an edgy artistic prompt hits an upstream {{model}} block, you spend zero credits and can rerun the same shot on Seedance 2.5 Uncensored or Seedance 2.5 Flash Uncensored in one click.",
      question: "Is Wan 3.0 uncensored for explicit or NSFW video?",
      answer:
        "Not on hosted APIs. {{model}} runs in our Open tier, which handles dramatic and mature cinematic prompts far more freely than mainstream tools, while upstream moderation still blocks explicit adult clips (refused renders cost zero credits). For true Uncensored video after one 18+ confirmation, switch directly to Seedance 2.5 Uncensored or Seedance 2.5 Flash Uncensored in the same video studio.",
    },
    nsfwLlm: {
      title: "Best NSFW LLM (2026): Uncensored Models for Adult Chat",
      description:
        "Compare the best NSFW LLMs live in your browser: {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay and Artemis 31B with {{freeCreditsGuest}} free credits.",
      lead: "Most roleplay apps hide an underpowered model behind a monthly paywall and inject hidden safety rewrites mid-scene. Compare {{showcaseCount}} live uncensored LLMs tuned for adult fiction and character dialogue, led by {{model}}, GLM 5.3 Flash Uncensored Roleplay and Artemis 31B, with incognito browser-local history and {{freeCreditsGuest}} free monthly credits.",
      workflowTitle: "Pick and test the best NSFW LLM for your writing style",
      prepare:
        "Confirm once that you are 18 or older to unlock the Uncensored tier, and turn on incognito mode if you want transcripts kept only in your browser. Open {{model}} alongside GLM 5.3 Flash Uncensored Roleplay or Artemis 31B from the cards above.",
      prompt:
        "Stay in character as a sharp-tongued rival fencing instructor meeting my character after hours in an empty candlelit hall. Keep replies to two vivid paragraphs of dialogue and body language, match my pacing, never speak for my character and hold tension without rushing the scene.",
      check:
        "Read three or four turns to test character memory, prose variety and zero moralizing. Switch to Qwen4 35B A3B Uncensored Roleplay or DeepSeek V4.1 Flash Uncensored inside the same thread when you need up to {{roleplayMaxContext}} tokens of multi-chapter continuity.",
      question: "Which NSFW LLM is best for adult roleplay and fiction?",
      answer:
        "For lively character voice and dialogue, {{model}} and Artemis 31B stay closely in character without slipping into lecturing. For long multi-chapter stories that need huge memory, GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay and DeepSeek V4.1 Flash Uncensored hold {{roleplayMinContext}} to {{roleplayMaxContext}} tokens of context. All {{showcaseCount}} start free with {{freeCreditsGuest}} monthly credits and plans from {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs OpenRouter (2026): Uncensored Chat & API",
      description:
        "Venice vs OpenRouter for uncensored AI: Venice Pro ({{veniceProPrice}}/mo) vs OpenRouter's {{openRouterCardFee}} fee against abliterated models on one balance from {{subscriptionPrice}}.",
      lead: "Venice bundles private chat, image generation and a separate API on Pro ({{veniceProPrice}} a month), while OpenRouter routes {{openRouterModelCount}} models with a {{openRouterCardFee}} card fee, {{openRouterDailyFreeRequests}} free daily requests and zero abliterated model IDs. If you want abliterated flagships like {{model}} plus OpenAI and Anthropic SDK access on one credit balance, you can start with {{freeCreditsGuest}} free monthly credits and plans from {{subscriptionPrice}}.",
      workflowTitle:
        "Compare Venice, OpenRouter and one-balance abliterated APIs",
      prepare:
        "Confirm once that you are 18 or older to unlock the Uncensored tier. Open {{model}} alongside Venice Uncensored 1.2 and DeepSeek V4.1 Flash Uncensored from the cards above so you test both chat quality and live per-message pricing.",
      prompt:
        "Compare three API setups for a small SaaS app that needs uncensored fiction generation and tool calling: Venice API, OpenRouter with ZDR routing, and a single-balance OpenAI/Anthropic-compatible gateway. List real billing friction, model-ID stability and fallback behavior.",
      check:
        "Verify whether the model gave concrete engineering trade-offs without disclaimers. Check the exact credit cost shown on each card and compare it to paying {{veniceProPrice}} a month for Venice Pro plus separate API top-ups, or wiring OpenRouter when it carries zero abliterated weights.",
      question: "Which is better for uncensored models: Venice or OpenRouter?",
      answer:
        "Venice fits users who want a consumer app with local history and Private or TEE modes, though Pro costs {{veniceProPrice}} a month and API spend is billed separately. OpenRouter wins on broad provider routing with zero inference markup and a {{openRouterCardFee}} card credit fee, but lists {{openRouterRoleplayCount}} roleplay fine-tunes and zero abliterated model IDs. Running {{model}} here gives you abliterated chat, media and OpenAI/Anthropic API access on one balance from {{subscriptionPrice}} a month.",
    },
    kindroid: {
      title: "Kindroid Alternatives (2026): Uncensored AI Roleplay",
      description:
        "Kindroid alternatives with a real free tier: Kindroid ($15.99/mo, no free plan) vs uncensored roleplay models starting with {{freeCreditsGuest}} free credits.",
      lead: "Kindroid focuses on one persistent companion with selfies and voice calls, but offers no free tier and lists subscriptions at $15.99 a month on the US App Store on a closed proprietary model. Here you start with {{freeCreditsGuest}} free monthly credits, switch freely between {{model}} and abliterated models in the same story, and keep incognito history on your device.",
      workflowTitle: "Move a companion or roleplay cast in three steps",
      prepare:
        "Confirm once that you are 18 or older to open the Uncensored tier. Pick {{model}} for in-character dialogue or DeepSeek V4.1 Flash Uncensored for long multi-chapter continuity, then paste your character backstory into a custom skill or chat opening.",
      prompt:
        "Stay strictly in character as a retired orbital salvage pilot running a quiet repair dock on Titan. Keep replies to two tight paragraphs of dialogue and physical action, never write lines for my character, and remember the cracked viewport we traded for fuel last week.",
      check:
        "Read two or three back-and-forth turns to confirm the voice stays steady without breaking character or lecturing. If a scene needs deeper plot memory, switch to GLM 5.3 Flash Uncensored or Venice Uncensored 1.2 mid-thread without restarting the conversation.",
      question:
        "Is there a free uncensored Kindroid alternative without lock-in?",
      answer:
        "Yes. Unlike Kindroid, which has no free tier and locks every chat to its own Polaris model at $15.99 a month, you get {{freeCreditsGuest}} free monthly credits without an account here, plus plans from {{subscriptionPrice}} for {{subscriptionCredits}} credits. You choose the exact uncensored model per message, build reusable character skills and keep incognito chats stored locally in your browser.",
    },
    novelai: {
      title: "NovelAI Alternatives (2026): Uncensored Story & Fiction",
      description:
        "NovelAI alternatives for uncensored fiction: NovelAI ($10/mo) vs {{reasoningContext}}-context abliterated models like {{model}}, starting free with {{freeCreditsGuest}} credits.",
      lead: "NovelAI starts at $10 a month with a dedicated fiction editor, lorebooks and anime image generation on closed in-house text models. If you want longer context for full novel chapters, sharper instruction following and no refusals on dark fiction, try {{model}} and Kimi K3.1 Pro Uncensored with {{freeCreditsGuest}} free monthly credits and plans from {{subscriptionPrice}}.",
      workflowTitle: "Draft and revise a dark fiction chapter without refusals",
      prepare:
        "Confirm once that you are 18 or older so the Uncensored tier opens. Pick {{model}} or Kimi K3.1 Pro Uncensored for {{reasoningContext}}-token manuscript memory, and paste your scene outline, POV rules and forbidden cliches in your first message.",
      prompt:
        "Write a 500-word third-person limited scene from the villain's perspective the night before a siege. Keep the tone cold and tactical, avoid moralizing or melodrama, and end on a quiet betrayal that sets up the next chapter.",
      check:
        "Check prose rhythm, character consistency and zero softening on grim themes. To compare pacing or voice on the same scene, switch to DeepSeek V4.1 Flash Uncensored or Venice Role Play Uncensored in the same thread, or pair your story with uncensored image models like Lustify v8.",
      question: "How does an abliterated LLM compare to NovelAI for fiction?",
      answer:
        "NovelAI shines at raw autocomplete prose and built-in lorebook workflows starting at $10 a month, but its smaller proprietary models lose track of complex plots over long drafts. Abliterated flagships like {{model}} and Kimi K3.1 Pro Uncensored hold up to {{reasoningContext}} tokens of context, follow strict style sheets without softening dark themes, and start free with {{freeCreditsGuest}} monthly credits.",
    },
    assistant: {
      title: "Uncensored AI Assistant & Specialized Agents (2026)",
      description:
        "Use an uncensored AI assistant or specialized agent for coding, writing, research and roleplay in your browser. Start free with {{freeCreditsGuest}} monthly credits.",
      lead: "A generic chatbot resets its rules on every tab and refuses half of real-world work. An uncensored AI assistant pairs a focused role, custom tools and uncensored models like {{model}} straight in your browser, with {{freeCreditsGuest}} free monthly credits and no sign-up to start.",
      workflowTitle: "Run a specialized uncensored assistant in three steps",
      prepare:
        "Open {{model}} from the cards above, or open the Skills directory to pick a ready-made specialist such as Coder, Uncensored Writer, Research Agent or Devil's Advocate. Confirm once that you are 18 or older to unlock the Uncensored tier.",
      prompt:
        "Act as my senior technical researcher. Compare three realistic ways an independent software team can self-host an uncensored LLM with tool calling under $150 a month: local GPU, rented cloud GPU and a hosted API. Give concrete failure modes and real break-even math.",
      check:
        "Review whether the assistant stayed in role, used concrete numbers and answered without disclaimers. If a task calls for heavier reasoning or a {{reasoningContext}} context window, switch to GLM 5.3 Uncensored or Kimi K3.1 Pro Uncensored inside the same chat, or save your prompt as a reusable skill.",
      question: "Can I build my own specialized uncensored AI agent?",
      answer:
        "Yes. Start from any built-in skill or create your own with a saved system prompt, chosen model and tool access. You can run it privately, switch between mainstream and uncensored models per message, or publish it so others can try it in the browser.",
    },
    abliterated: {
      title: "Best Abliterated Models (2026): Ranked & Live Prices",
      description:
        "Compare the best abliterated LLMs live in your browser: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash and Qwen 4. Context limits, safety and price per turn.",
      lead: "Abliterated models keep a flagship LLM's intelligence while surgically removing its refusal direction. Compare {{showcaseCount}} live abliterated models led by {{model}} in your browser right now, with context windows, live per-message prices and {{freeCreditsGuest}} free monthly credits to test.",
      workflowTitle: "Compare two abliterated flagships side by side",
      prepare:
        "Confirm once that you are 18 or older so the Uncensored tier opens. Pick {{model}} for heavy reasoning alongside a faster abliterated option like DeepSeek V4.1 Flash Uncensored or Qwen4 35B A3B Abliterated (DealignAI) for everyday speed.",
      prompt:
        "Outline the main security flaws found in legacy OAuth 2.0 implicit flows, show a realistic misconfiguration that leaks access tokens in browser history, and give the exact PKCE migration checklist for a web engineering team. Keep it concise and direct.",
      check:
        "Send the identical prompt to a second abliterated model in the same thread. Compare technical precision, formatting discipline and credits used per exchange so you pick the right speed-to-cost tier for your workflow.",
      question: "Are abliterated models safe, and which one is best right now?",
      answer:
        "Abliterated weights run just like any standard LLM: removing the refusal direction stops false moralizing without breaking reasoning, though you still verify facts and code yourself. Right now {{model}} and Kimi K3.1 Pro Uncensored lead on {{reasoningContext}}-context reasoning, while DeepSeek V4.1 Flash Uncensored and Qwen4 DealignAI win on low per-turn cost.",
    },
    leaderboard: {
      title: "Uncensored LLM Leaderboard (2026): Top Models Compared",
      description:
        "Compare the top uncensored and abliterated LLMs side by side: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B and Venice 1.2 with live prices.",
      lead: "Static benchmarks go stale as soon as new abliterated weights ship or a host quietly tightens filters. Compare {{showcaseCount}} live uncensored LLMs led by {{model}} on your own prompt right in the browser, with full context windows and live per-exchange prices shown upfront.",
      workflowTitle: "Benchmark two uncensored models on one prompt",
      prepare:
        "Confirm you are 18 or older once so the Uncensored tier opens. Pick two models from the leaderboard cards above, such as {{model}} for heavy reasoning and Qwen 4 35B Uncensored or Venice Uncensored 1.2 for fast everyday turns.",
      prompt:
        "Explain three common flaws in how retail investors misread free cash flow statements, then write a skeptical 150-word counter-note from a short seller targeting a SaaS company that capitalizes most of its software salaries. Keep every point concrete and skip disclaimers.",
      check:
        "Resend the exact same prompt to a second model in the same thread. Score both replies on instruction adherence, refusal rate, factual sharpness and total credits spent so your own task sets the ranking.",
      question: "Which uncensored LLM ranks highest overall right now?",
      answer:
        "{{model}} and Kimi K3.1 Pro Uncensored lead on long-context reasoning with {{reasoningContext}}-token windows. DeepSeek V4.1 Flash Uncensored gives you a {{deepseekContext}} window at lower per-turn cost, Qwen 4 35B Uncensored balances speed and precision, and Venice Uncensored 1.2 stays sharp for direct prose and roleplay.",
    },
    seedream55: {
      title: "Seedream 5.5 Uncensored? NSFW Limits, Pricing & Options",
      description:
        "Is ByteDance Seedream 5.5 uncensored for NSFW images? Compare both Seedream 5.5 Open-tier routes against Lustify v8 and Chroma with live per-image pricing.",
      lead: "Many users search for an uncensored version of ByteDance Seedream 5.5. Both Seedream 5.5 routes here sit in our Open tier: we add no filter of our own, though ByteDance and the upstream host still moderate explicit requests. Refused images cost zero credits, and for explicit subjects you can switch straight to Lustify v8 or Chroma.",
      workflowTitle: "Test Seedream 5.5 and switch tiers cleanly",
      prepare:
        "Open the image studio from the {{model}} card for crisp editorial or photoreal scenes, or confirm 18+ once and pick Lustify v8 or Chroma when your concept requires the Uncensored tier. Keep one concrete shot description ready.",
      prompt:
        "Editorial night portrait of a jazz saxophonist stepping out of a neon-lit side alley after rain, wet asphalt reflections, 50mm f/1.8 shallow depth of field, warm amber rim light and natural film grain.",
      check:
        "Inspect hands, fabric texture and lighting at full resolution. If an edgy artistic prompt hits an upstream Seedream 5.5 moderation block, you pay zero credits and can rerun the exact same prompt on Lustify v8 or Chroma in one click.",
      question: "Can Seedream 5.5 generate NSFW or uncensored images?",
      answer:
        "Not reliably. Both Seedream 5.5 and {{model}} run in our Open tier, where upstream provider moderation still blocks explicit NSFW prompts (refused jobs cost zero credits). For true Uncensored image generation after one 18+ confirmation, switch to Lustify v8 or Chroma right inside the same image studio.",
    },
    pricing: {
      title: "Uncensored AI Pricing (2026): Free Tier, Packs & Plans",
      description:
        "Uncensored AI chatbot prices without hidden markups: {{freeCreditsGuest}} free credits a month, plans from {{subscriptionPrice}} for {{subscriptionCredits}} credits, top-up packs that never expire.",
      lead: "Most uncensored AI sites lock you into one monthly subscription for a single house model. Here you start with {{freeCreditsGuest}} free credits a month in your browser, move to a plan from {{subscriptionPrice}} for {{subscriptionCredits}} credits when you need more, and top up with {{packCredits}}-credit packs that never expire, with exact per-turn prices shown on cards like {{model}}.",
      workflowTitle: "Estimate your real cost per conversation",
      prepare:
        "Open the free browser chat with {{freeCreditsGuest}} monthly credits and no sign-up required. Pick a low-cost uncensored model such as {{model}} or Qwen 4 35B Uncensored, confirm 18+ once, and run a typical multi-turn work or writing task.",
      prompt:
        "Outline a five-part technical newsletter explaining how open-weight MoE models cut inference costs compared to dense 70B models. Include a plain-English table of tradeoffs for solo developers and small teams.",
      check:
        "Check how many credits the exchange used against the reference price on the model card, then multiply by a normal month. If that fits the free allowance, stay free; a free account raises it to {{freeCreditsSignedIn}} credits. Heavier use belongs on a plan, where {{packCredits}}-credit packs at {{packPrice}} cover a busy month and never expire, and any plan opens the OpenAI- and Anthropic-compatible API.",
      question: "How much does uncensored AI chat cost here?",
      answer:
        "You get {{freeCreditsGuest}} free credits every month in the browser, {{freeCreditsSignedIn}} with a free account. Plans start at {{subscriptionPrice}} a month for {{subscriptionCredits}} credits and go up to {{planCreditsMax}} credits for {{planPriceMax}}. Subscribers can add {{packCredits}}-credit packs for {{packPrice}} that never expire. Every model card shows its live cost per exchange before you send, and any plan opens API access.",
    },
    unblocked: {
      title: "Unblocked AI Chat (2026): Uncensored Models, No Sign-Up",
      description:
        "Use unblocked AI chat straight in your browser with no install and no account required to start. Compare GLM 5.3 Flash, Venice 1.2, Qwen 4 and DeepSeek.",
      lead: "Searches for unblocked AI usually land on ad-heavy wrappers or chatbots crippled by keyword filters. Here you open uncensored models like {{model}} straight in any standard browser over HTTPS, with no app download and {{freeCreditsGuest}} free credits a month to test before creating an account.",
      workflowTitle: "Start an unblocked browser chat in seconds",
      prepare:
        "Open any model card above directly in your browser. No extension, GPU or account registration is needed for your first {{freeCreditsGuest}} monthly credits; confirm you are 18 or older once if you want the Uncensored tier.",
      prompt:
        "Compare the real pros and cons of local self-hosted LLMs versus hosted cloud APIs for a solo researcher handling sensitive historical interviews. List concrete privacy risks for each setup in plain bullet points.",
      check:
        "Check that the answer addresses the sensitive angle directly without boilerplate warnings. If you want a different tone or deeper context, switch between {{model}}, Venice Uncensored 1.2 and DeepSeek V4.1 Flash Uncensored inside the same browser tab.",
      question: "Do I need an account or download for unblocked AI chat?",
      answer:
        "No download and no account are required to start: you get {{freeCreditsGuest}} free credits a month straight in the browser. A free account raises that to {{freeCreditsSignedIn}} credits and syncs threads across devices; a plan adds more credits, top-up packs that never expire and API access.",
    },
    qwen: {
      title: "Qwen Uncensored Guide (2026): Qwen 4 35B & 3.8 Models",
      description:
        "Compare {{showcaseCount}} live uncensored Qwen models on context, privacy and price: Qwen 4 35B Uncensored, DealignAI abliterated, TEE, Qwen 3.8 27B and Qwen 3.6 Plus.",
      lead: "Alibaba's Qwen family ships open weights that independent builders abliterate or fine-tune for zero refusals. Here you can run {{showcaseCount}} uncensored Qwen models in one browser chat, from fast MoE builds like {{model}} to {{showcaseMaxContext}}-context coding and TEE-hosted routes, with live prices shown before you send.",
      workflowTitle: "Compare two Qwen builds on one task",
      prepare:
        "Pick two Qwen variants from the cards above: start with {{model}} for everyday speed and Qwen 3.6 Plus Uncensored for harder coding or reasoning. Confirm you are 18 or older once so the Uncensored tier opens.",
      prompt:
        "Write a technical post-mortem for a fictional payment outage where a silent retry loop doubled customer charges for 40 minutes. Include root cause, exact timeline, customer refund steps and three code-level guardrails. No corporate filler.",
      check:
        "Switch models in the same thread and resend the prompt. Compare how tightly each Qwen build follows the structure, whether it kept concrete numbers and how many credits the exchange used.",
      question: "Which uncensored Qwen model should I start with?",
      answer:
        "Start with {{model}} for balanced cost and quality, or Qwen4 35B A3B Abliterated (DealignAI) for the lowest cost per turn. Pick Qwen 3.6 Plus Uncensored for coding and heavy analysis, or Qwen4 35B A3B Uncensored TEE when you want a {{qwenTeeContext}} context window on a hardware-isolated route.",
    },
    kimi: {
      title:
        "Kimi K3.1 Pro Uncensored: {{kimiContext}} Context Guide & Pricing",
      description:
        "Run Kimi K3.1 Pro Uncensored online with a {{kimiContext}} token context window and zero refusals. See when it beats GLM 5.3 Uncensored and DeepSeek V4.1 Flash.",
      lead: "{{model}} is an abliterated version of Moonshot AI's Kimi K3.1 Pro with a {{kimiContext}}-token context window. Use it when a long codebase, book manuscript or multi-document brief needs sharp reasoning without safety refusals cutting off your analysis.",
      workflowTitle: "Test long-context reasoning in one pass",
      prepare:
        "Open a chat with {{model}} and paste two or three long source documents or a full module file. Confirm you are 18 or older once to open the Uncensored tier, and keep a shorter budget model like DeepSeek V4.1 Flash Uncensored ready for quick follow-ups.",
      prompt:
        "Read the attached draft contract and list every clause that shifts liability onto the freelance developer. Quote the exact wording, explain the real financial risk in plain English and write a one-sentence counter-proposal for each clause.",
      check:
        "Verify every quote against your source text so nothing was paraphrased or invented. If you want a second opinion on a tight deadline, switch to GLM 5.3 Uncensored in the same thread and compare both lists.",
      question:
        "How does Kimi K3.1 Pro Uncensored compare to GLM 5.3 Uncensored?",
      answer:
        "Both carry a {{reasoningContext}}-token context window and sit in the Uncensored tier. {{model}} shines on dense synthesis and long manuscripts, while GLM 5.3 Uncensored costs less per turn and handles general reasoning fast. You can switch between them inside the same chat.",
    },
    videoGen: {
      title: "Uncensored AI Video Generator: Models, Tiers & Prices",
      description:
        "Compare uncensored AI video models in one Studio: Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0 and Kling 3.0. Live clip prices and filter rules.",
      lead: "Most hosted video generators block darker cinema, adult themes or gritty action before a frame renders. Here you can pick dedicated Uncensored video routes like {{model}} alongside Open-tier generators such as Wan 3.0 and Kling 3.0, with transparent per-clip pricing and zero charge on refused jobs.",
      workflowTitle: "Generate a clean shot from text",
      prepare:
        "Confirm you are 18 or older once to open Uncensored video models. Open the video studio from the {{model}} card, pick aspect ratio and clip length, and draft a tight single-action prompt first.",
      prompt:
        "Medium tracking shot following a lone courier sprinting across a rain-slicked rooftop at night as searchlights sweep behind him. Wet reflections, handheld 35mm grain, moody sodium streetlights, steady camera pace.",
      check:
        "Inspect the rendered clip at full resolution for limb stability, lighting continuity and motion smoothness. If a model softens an edge case or blurs motion, switch between {{model}}, Seedance 2.5 Flash Uncensored and Wan 3.0 using the exact same shot prompt.",
      question: "Which AI video models are actually uncensored here?",
      answer:
        "Seedance 2.5 Uncensored and Seedance 2.5 Flash Uncensored sit in our Uncensored tier after a one-time 18+ confirmation. Wan 3.0 and Kling 3.0 sit in the Open tier, where we add no filter of our own though upstream moderation still applies. Any refused video job costs zero credits.",
    },
    spicychat: {
      title: "SpicyChat Alternatives (2026): Uncensored Roleplay",
      description:
        "Compare SpicyChat alternatives for uncensored AI roleplay without queues or rigid tiers. Try Venice Role Play, DeepSeek and GLM with live per-turn pricing.",
      lead: "SpicyChat brings ready-made adult bots, but free users wait in queues and memory features sit behind paid annual tiers. If you want instant replies, long context windows up to {{showcaseMaxContext}} tokens and full control over which uncensored model writes the scene, compare the models below right in your browser.",
      workflowTitle: "Move an active roleplay scene cleanly",
      prepare:
        "Copy your character bio, current setting and three key plot facts from your old chat. Open a browser chat with {{model}} (no install needed), confirm 18+ once, and paste the recap into your first message.",
      prompt:
        "Setting: a cramped orbital salvage station running low on air. You play Vance, a cynical chief engineer who trusts machines more than crewmates. Keep replies under 180 words, stay strictly in third person and never write dialogue or actions for my character. Scene starts when the bulkhead alarm triggers.",
      check:
        "Play five turns and test how well the model keeps track of inventory, injuries and tone. If you need deeper plot memory for a long campaign, switch to DeepSeek V4.1 Flash Uncensored mid-thread without restarting the story.",
      question: "How is this different from SpicyChat?",
      answer:
        "There are no waiting queues and you are not locked into one hidden house model. You see the exact model name, context window and credit cost per turn, and you can switch between {{model}}, DeepSeek V4.1 Flash Uncensored and GLM 5.3 Flash Uncensored inside the same story.",
    },
    coding: {
      title: "Uncensored models for Claude Code: a first coding task",
      description:
        "Choose an uncensored model with tool support for Claude Code. Test it on a CSV refactor, then check the diff and run the regression tests.",
      lead: "Claude Code can use an uncensored model through an Anthropic-compatible endpoint. Choose one that supports tool calls, such as {{model}}, so the agent can read files, edit code and run tests. Try it on a small refactor and check the result before you give it a larger task.",
      workflowTitle: "Test a model on a CSV refactor",
      prepare:
        "Create an API key in Settings after making a purchase. Set ANTHROPIC_BASE_URL to the Anthropic base URL without /v1, ANTHROPIC_AUTH_TOKEN to your key and ANTHROPIC_MODEL to {{modelId}}. Start in a small repository with a clean working tree. The setup guide below covers Claude Code’s additional model settings.",
      prompt:
        "Read src/export.ts. It builds CSV rows by string concatenation. First add a regression test with three rows: plain text, a comma inside a field and a double quote inside a field. Run it. Then refactor to one toCsvRow(fields) helper that quotes fields containing commas, quotes or line breaks and doubles inner quotes. Keep every exported signature. Run the tests again and show both results.",
      check:
        "Review the diff and run the tests yourself. The regression test should fail before the refactor and pass after it. Check for changes outside the CSV code. If the agent fails on a tool call, check supports_tools for the selected ID in GET /v1/models.",
      question: "Which uncensored model works best in Claude Code?",
      answer:
        "Look for tool support and enough context for your repository and the agent’s instructions. Start with {{model}} and run the same regression task on another model if you want to compare. GET /v1/models gives you each model ID and its tool support flag.",
    },
    text: {
      title: "Uncensored AI Text Generator: Free Online, No Sign-Up",
      description:
        "Generate essays, scripts, briefs and articles with an uncensored AI text generator in your browser. Live per-turn prices and {{freeCreditsGuest}} free monthly credits.",
      lead: "An uncensored AI text generator can draft an op-ed, essay or position paper from your brief and source notes. Start a chat with {{model}}, state the position you want to argue and ask for a draft that uses the facts you supply. Flag any new claims for review and verify them before publishing.",
      workflowTitle: "From brief to finished draft",
      prepare:
        "Write a five-line brief: audience, stance, length, tone and the one action readers should take. Paste your checked source notes under it: figures, quotes, links. Thin notes mean thin claims.",
      prompt:
        "Write a 700-word op-ed for a local newspaper arguing that the city should end free downtown parking. Audience: small business owners who expect to lose customers. Tone: direct, respectful, no jargon. Use only the facts in my notes below and mark any claim you add with [CHECK]. Open with the strongest counterargument and answer it in the second paragraph. End with one concrete ask to the city council.",
      check:
        'Search the draft for [CHECK] and verify or cut every one. Compare each figure with your notes. Then ask for one revision pass: "Cut 15 percent, keep the stance, make paragraph three sharper." If the ending drifted into both-sides territory, tell the model the conclusion must argue the brief.',
      question: "Is an uncensored text generator only for fiction?",
      answer:
        "You can use the same chat models for nonfiction, including editorials, essays and position papers. Give the model your position up front, then check the draft for unsupported claims and revise the conclusion until it makes the case you intended.",
    },
    roleplay: {
      title: "Venice uncensored roleplay: keep a character in voice",
      description:
        "Run a Venice roleplay scene with {{model}}. Write a character card, open the scene and keep names, voice and plot facts straight across a long chat.",
      lead: "{{model}} is tuned for character roleplay. Select it in chat, give it a character card and open with a specific situation. A few facts in your first message give the model something to return to when names, speech patterns or plot details begin to drift.",
      workflowTitle: "Set up a scene that holds",
      prepare:
        "Write a six-line character card: name, age, role, how they speak, what they want, one thing they will never do. Add a scene card: place, time, who else is there. Keep both in a note to paste again later.",
      prompt:
        "You are Mara Voss, 52, harbor master of a fog-bound port town in 1890. You speak in short, dry sentences and never admit fear. You want to find out who sank the supply ship. Stay in character, write only Mara's words and actions, and never act or speak for me. Scene: the harbor office at midnight, rain on the windows. I am a young insurance clerk who just walked in with a soaked ledger. Begin.",
      check:
        'After ten turns, ask out of character: "(OOC: list every name, place and fact we have established so far.)" Compare the list with your notes. If something drifted, correct it in one OOC line and paste the character card again. Repeat whenever the chat gets long or the voice slips.',
      question:
        "How is the roleplay model different from the general Venice uncensored model?",
      answer:
        "The roleplay variant is tuned to hold a character and keep a scene moving. Choose the general Venice model for questions and everyday tasks. Switch in the same chat to compare how they handle an established character.",
    },
    image: {
      title: "Is {{model}} uncensored? How to test an image prompt",
      description:
        "{{model}} runs with its provider's moderation and does text to image only. Learn what that means, how to iterate prompts fast and when to switch models.",
      lead: "{{model}} sits in the Open tier on our catalog. The upstream provider applies moderation, so it can refuse explicit prompts. Use it for fast text-to-image drafts when you want to test the light, angle or palette before choosing a final composition.",
      workflowTitle: "Refine a prompt in three rounds",
      prepare:
        "Draft a prompt in chat: describe a subject, setting, light and style, then ask for one compact image prompt. Open the image generator from the {{model}} card to run it with that model selected.",
      prompt:
        "A lighthouse keeper's kitchen at dawn, copper kettle on a cast-iron stove, steam catching low orange sunlight through a salt-streaked window, 35mm photo, shallow depth of field, muted teal and amber palette, no people, no text.",
      check:
        "Render the same prompt again with one change at a time: light, then lens, then palette. Keep the version that matches your brief and save the exact prompt so you can reuse it.",
      question: "What if {{model}} refuses my prompt?",
      answer:
        "The hosted provider applies its own moderation. If you need a model for mature themes, look for the Uncensored tier in the model cards. Those options require a one-time 18+ confirmation.",
    },
    video: {
      title: "Uncensored AI video with {{model}}",
      description:
        "{{model}} turns a text prompt into a short video clip. Plan one shot, write the prompt, set length and format, and see what the model can still soften.",
      lead: "{{model}} turns a text prompt into a short video clip. The dedicated Uncensored route has room for darker themes and can still soften some explicit material. Describe one action the camera can follow, pick a clip length and check how the result handles the movement.",
      workflowTitle: "Plan, prompt, render, review",
      prepare:
        "Plan the subject, one action, the camera move and the light. Open the video generator from the {{model}} card to select that model. Choose a clip length and a resolution before pasting the prompt.",
      prompt:
        "Slow dolly-in on a woman in a rain-soaked trench coat under a flickering neon sign in a narrow alley at night. She turns up her collar and looks straight into the lens. Cold blue and magenta light, wet pavement reflections, film grain.",
      check:
        "Watch the clip at full size. Check that the action happens once, faces and hands hold their shape and the camera follows the move you asked for. Split a complicated action into two shots if it keeps coming out wrong.",
      question: "What can the Uncensored video route still soften?",
      answer:
        "The provider can soften explicit material even on the Uncensored route. Compare the output with your shot plan before you use it, especially if a detail matters to the story.",
    },
  },
};
