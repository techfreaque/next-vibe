export const translations = {
  related: "Related guides and comparisons",
  topics: {
    home: {
      title: "Uncensored AI Chat: Pick Your Model | {{appName}}",
      description:
        "Start an uncensored AI chat in your browser with free guest credits. Choose an abliterated or uncensored model and keep incognito history on this device.",
      heading: "How do I start an uncensored chat?",
      answer:
        "Open an incognito chat, then choose an uncensored model in the model picker. Confirm you are 18 or older once. You can spend your free guest credits before creating an account.",
      link: "Open uncensored AI chat",
    },
    guest: {
      title: "Uncensored AI Chat, No Sign-Up: Free Browser Credits",
      description:
        "Chat with uncensored AI models now, no email or card needed. Start with monthly guest credits, keep incognito history on this device and upgrade anytime.",
      heading: "What happens when guest credits run out?",
      answer:
        "Guest credits renew monthly. If you run out, you can wait for the next allowance or create a free account for additional credits. Incognito history is saved in this browser.",
      link: "Chat without signing up",
    },
    api: {
      title: "Uncensored LLM API (2026): OpenAI & Anthropic SDK",
      description:
        "Call abliterated LLMs, UncensoredLM and media endpoints via OpenAI or Anthropic SDKs. Live model IDs, credit rates and code samples. Any purchase unlocks API.",
      heading: "How do I make the first API call?",
      answer:
        "Any purchase opens API access. Create a key, then point your SDK to the endpoint in the example. Use an ID from the model table. Confirm you are 18 or older once before calling uncensored models.",
      link: "Use the uncensored LLM API",
    },
    platforms: {
      title: "Best Uncensored AI Platforms (2026): Price & API",
      description:
        "Compare 14 uncensored AI platforms side by side: Venice, NanoGPT, OpenRouter, Janitor AI, local tools and {{appName}}. Real prices, filters, privacy and API.",
      heading: "Which service should I start with?",
      answer:
        "Start with a browser platform that offers free guest credits if you want to test models fast. Developers should compare model IDs, pricing and native API support. For full offline control, pick local weights in Ollama or LM Studio.",
      link: "Compare uncensored AI platforms",
    },
    gpt5: {
      title: "{{lab}} {{model}}: Original Specs and Current Replacement",
      description:
        "Looking for {{model}}? See the original specs and how {{successor}} now handles old requests on {{appName}}. Check the current model before testing.",
      heading: "What happens when you select GPT-5 today?",
      answer:
        "Open the replacement listed on this page to see the model you can use now. Old GPT-5 requests on {{appName}} run on that replacement, so its price, context and tool support apply. Use the specs below only to compare with the original GPT-5.",
      link: "OpenAI GPT-5 specs and successor",
    },
    lustify: {
      title: "Lustify v8 Online: Uncensored Text-to-Image",
      description:
        "Try Lustify v8 in your browser without installing anything. Find the per-image price and learn how to write a prompt for the uncensored image model.",
      heading: "How to prompt Lustify v8 online",
      answer:
        "Describe the subject, pose, crop, lighting and style in a text prompt. Generate an image, then change one detail at a time to see what the model follows. For an existing photo, choose an image-editing model.",
      link: "Lustify v8 image model and price",
    },
    venice: {
      title: "Venice Uncensored 1.2 Online: Chat, Price & API ID",
      description:
        "Try the Venice Uncensored 1.2 model in chat. Check price, context and the exact API ID, and compare the separate Role Play version.",
      heading: "How do I try Venice Uncensored 1.2?",
      answer:
        "Start a chat from this model page for drafting or general questions. For an ongoing character conversation, start with the dedicated Role Play version. To call this model from code, copy its exact API ID from the specifications.",
      link: "Venice Uncensored 1.2 model details",
    },
    deepseek: {
      title: "DeepSeek R1 vs V4 Pro: R1 Specs, Successor & Price",
      description:
        "Look up DeepSeek R1 and compare it with V4 Pro. See which model handles old R1 requests and what changes when you choose V4 Pro for longer inputs.",
      heading: "DeepSeek R1 today: what to run instead",
      answer:
        "If you are reproducing an R1 result, keep its original model and settings wherever that version is still available. R1 requests on {{appName}} now use V4.1 Flash. For longer inputs, compare the context limits below and consider V4 Pro. For uncensored chat, choose V4.1 Flash Uncensored.",
      link: "Compare DeepSeek R1 and V4 Pro",
    },
    wan30: {
      title: "Wan 3.0 Uncensored? What It Allows, Price per Clip",
      description:
        "Wan 3.0 by Alibaba turns text or an image into video with native audio, up to 30 seconds. See which filters apply on {{appName}} and what a clip costs.",
      heading: "Is Wan 3.0 uncensored?",
      answer:
        "Not on {{appName}}. Wan 3.0 sits in our Open tier: we add no filter of our own, but the host keeps its moderation, and a refused job costs nothing. For uncensored video on {{appName}}, switch to Seedance 2.5 Uncensored or Seedance 2.5 Flash Uncensored in the Uncensored tier, or use Lustify v8 and Chroma for images.",
      link: "Wan 3.0: filters and price per clip",
    },
    seedance25: {
      title: "Seedance 2.5 Flash Uncensored? Filters & Video Tier",
      description:
        "Seedance 2.5 Flash by ByteDance makes video with audio up to 30s. Compare the Open tier with Seedance 2.5 Uncensored and Flash Uncensored on {{appName}}.",
      heading: "Is Seedance 2.5 Flash uncensored?",
      answer:
        "Standard Seedance 2.5 Flash sits in our Open tier: provider moderation still applies, and a refused job costs nothing. For uncensored video on {{appName}}, pick Seedance 2.5 Uncensored or Seedance 2.5 Flash Uncensored in our Uncensored tier after a one-time 18+ confirmation.",
      link: "Seedance 2.5 Flash: filters and price",
    },
    seedream45: {
      title: "Seedream 4.5: NSFW Rules, Price per Image, Editing",
      description:
        "Seedream 4.5 by ByteDance generates and edits images from text and reference photos. See its NSFW limits, the price per image and the uncensored options.",
      heading: "Can Seedream 4.5 make NSFW images?",
      answer:
        "Not reliably. Seedream 4.5 sits in our Open tier: light filters, and ByteDance and the host keep their own content rules, so explicit prompts can be refused upstream. We add no filter on top. For explicit images, switch to Lustify v8 or Chroma in the Uncensored tier. Seedream 5.5 is the newer version of this model.",
      link: "Seedream 4.5: NSFW limits and price",
    },
    liberty: {
      title: "FreedomGPT Liberty: Chat Online Without the App",
      description:
        "Chat with FreedomGPT Liberty in your browser, no FreedomGPT app or account. Compare it with other uncensored models in one chat, price per message shown.",
      heading: "Is this the FreedomGPT app?",
      answer:
        "No. {{appName}} runs Liberty, FreedomGPT's own model, through FreedomGPT's API, so you chat with it in the browser without the FreedomGPT app or account. FreedomGPT does not say which model Liberty is built on. It sits in our Uncensored tier: confirm once that you are 18 or older, then check its answers against other uncensored models in the same thread.",
      link: "FreedomGPT Liberty in the browser",
    },
    arya: {
      title: "Gab AI Arya: Online Chat, API ID and Price",
      description:
        "Chat with Gab AI Arya in your browser or call it by API as gab-ai-arya. Check its answers against UncensoredLM and mainstream models in the same thread.",
      heading: "Can I use Arya through an API?",
      answer:
        "Yes. Gab's own API needs an active Plus plan. On {{appName}}, any purchase opens the OpenAI-compatible API, and Arya answers under the model ID gab-ai-arya, served through Gab's own API. In the browser, confirm once that you are 18 or older and ask Arya next to other models in one chat.",
      link: "Gab AI Arya: chat and API",
    },
    fable52: {
      title: "Claude Fable 5.2: Specs, Price and API ID",
      description:
        "Claude Fable 5.2 is Anthropic's frontier reasoner with 1M tokens of context. See the price per message, inputs and API ID, then chat with it online.",
      heading: "What is Claude Fable 5.2?",
      answer:
        "Anthropic's frontier reasoner, built for deep synthesis and long-horizon planning. It replaces Fable 5.1 on {{appName}}: chats and API calls that name Fable 5.1 or Fable 5 run on 5.2. It reads text and images, calls tools and holds 1M tokens of context. Its API ID is claude-fable-5.2. It keeps Anthropic's filters; pick an uncensored model for answers without them.",
      link: "Claude Fable 5.2: specs and price",
    },
    deepseekR1: {
      title: "DeepSeek R1: Specs, What Replaced It, Chat Online",
      description:
        "DeepSeek R1 is the January 2025 open-weight reasoning model. See its specs, the model that runs R1 requests on {{appName}} today and when to pick V4 Pro.",
      heading: "What is DeepSeek R1, and what replaced it?",
      answer:
        "DeepSeek's January 2025 open-weight reasoning model: 671B parameters, 164K tokens of context, text only. It is legacy on {{appName}}: chats and API calls that name R1 now run on DeepSeek V4.1 Flash, the cheap everyday pick. For long reasoning, choose DeepSeek V4 Pro with 1M tokens of context. For answers without refusals, choose DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek R1: specs and replacement",
    },
    deepseekV4Pro: {
      title: "DeepSeek V4 Online: V4 Pro Chat, Price & API ID",
      description:
        "Try the Pro model in the DeepSeek V4 family. Check its context, price and API ID, and see when to choose DeepSeek Flash for an uncensored chat.",
      heading: "Which DeepSeek V4 model should you choose?",
      answer:
        "Use V4 Pro for a long text, a codebase or a task that calls tools. For a first test, open a chat with this model and ask it to work through one specific problem. For uncensored replies, switch to DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek V4 Pro: 1M context and API",
    },
    deepseekFlashUncensored: {
      title: "DeepSeek V4.1 Flash Uncensored: Abliterated, Online",
      description:
        "Chat with DeepSeek V4.1 Flash Uncensored online: abliterated DeepSeek with 1M context, image input and the API ID venice-deepseek-v4.1-flash-uncensored.",
      heading: "What is DeepSeek V4.1 Flash Uncensored?",
      answer:
        "Venice.ai's abliterated build of DeepSeek V4.1 Flash: the mainstream model, slightly changed so it stops dodging. Same training, same worldview: DeepSeek's framing still shapes political answers. It reads images, calls tools and holds 1M tokens of context. API ID: venice-deepseek-v4.1-flash-uncensored. Confirm once that you are 18 or older. GLM 5.3 Flash Uncensored is the cheaper uncensored alternative.",
      link: "DeepSeek V4.1 Flash Uncensored online",
    },
    glmFlashUncensored: {
      title: "GLM 5.3 Flash Uncensored: Abliterated GLM, Chat and API",
      description:
        "GLM 5.3 Flash Uncensored is Z.AI's GLM with refusals removed: 320B MoE, 1M context, reads images, calls tools. Chat online or call it by API.",
      heading: "What is GLM 5.3 Flash Uncensored?",
      answer:
        "Z.AI's GLM 5.3 Flash, abliterated: refusals removed, training and worldview unchanged, politics included. A 320B mixture-of-experts that reads images, calls tools and holds 1M tokens of context, served via Venice.ai, NanoGPT and other hosts. API ID: glm-5.3-flash-uncensored. Confirm once that you are 18 or older. For the hardest reasoning, step up to GLM 5.3 Uncensored.",
      link: "GLM 5.3 Flash Uncensored: chat and API",
    },
  },
};
