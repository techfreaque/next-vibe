export const translations = {
  meta: {
    title: "Gemma 4 Uncensored: Base vs Modified Builds | {{appName}}",
    description:
      "Google ships no uncensored Gemma 4. How abliterated, heretic and fine-tuned builds differ from the base weights, which ones run here, and a worked task each.",
    category: "Model Guide",
    imageAlt:
      "Gemma 4 base weights next to independently modified uncensored builds",
    keywords:
      "Gemma 4 uncensored, Gemma uncensored, Gemma 4 abliterated, Gemma 4 26B uncensored, gemma-4-uncensored, Gemma 4 heretic, Artemis Gemma 4 31B, uncensored Gemma online, Gemma 4 without refusals, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Model Guide",
    readTime: "7 min read",
    title: "Gemma 4 uncensored: what Google ships, what others change",
    subtitle:
      "Every uncensored Gemma is someone else's build on Google's open weights. How to tell them apart, the {{count}} that run here, and a task for each.",
  },
  intro: {
    lead: "Google does not publish an uncensored Gemma 4. Every \"Gemma 4 uncensored\" you find is a third party's modification of Google's open weights, and those builds differ more than their names suggest.",
    p2: "This guide separates the base model from the modified builds, shows how to check what a download really is, and lists the uncensored Gemma builds you can use on {{appName}} without a GPU, with a worked task for each.",
  },
  base: {
    title: "What Google ships",
    intro: "Five sizes, from Google's Gemma 4 model card.",
    colSize: "Size",
    colParams: "Parameters",
    colContext: "Context",
    colInputs: "Inputs",
    params: {
      effective: "{{count}}B effective",
      dense: "{{count}}B",
      moe: "{{count}}B total, {{active}}B active",
    },
    inputs: {
      audio: "Text, image, audio",
      image: "Text, image",
    },
    license:
      "License: Apache 2.0. Google's Gemma Terms of Use page points Gemma 4 to the Apache 2.0 license, which allows modified weights to be shared.",
    checkpoints:
      "Checkpoints: every size comes pre-trained and instruction-tuned. Chat apps use the instruction-tuned one.",
    safety:
      "Safety: the card says Gemma 4 was built with Google's safety teams and keeps unjustified refusals low. The stock model still refuses what Google counts as justified.",
    cutoff: "Knowledge: training data has a cutoff of January 2025.",
  },
  modified: {
    title: "Base vs modified weights",
    intro:
      "Three common ways independent builders change Gemma 4. All start from Google's weights.",
    abliteratedTitle: "Abliterated",
    abliterated:
      "The direction in the model's activations that triggers refusals is removed from the weights. Knowledge and style stay close to the original. Example on Hugging Face: huihui-ai's Gemma 4 26B A4B and 12B abliterated builds.",
    hereticTitle: "Heretic",
    heretic:
      'Builds with "heretic" in the name are another refusal-removal approach. Venice\'s E2EE Gemma 4 26B A4B Uncensored links the open weights coder3101/gemma-4-26B-A4B-it-heretic. Venice does not state the method.',
    finetuneTitle: "Fine-tuned",
    finetune:
      "Trained further on new data, which changes tone and focus, not only refusals. Example: TheDrummer's Artemis v1.1, a Gemma 4 31B fine-tune for creative writing and roleplay.",
    checkTitle: "How to tell what a download is",
    checkPublisher:
      "Publisher: Google's own repos are the base model. Anything from another account is a modification.",
    checkBase:
      "Base model field: the Hugging Face card of a derivative usually names the Gemma 4 checkpoint it started from. No base named, no trust.",
    checkMethod:
      'Method in the name or card: abliterated, heretic or a fine-tune name. "Uncensored" alone tells you nothing about how.',
    checkHost:
      "Hosted models: the provider's model page should link the open weights. If it links none, you cannot check the build.",
    explainerLink: "Abliterated vs uncensored models, explained",
  },
  choices: {
    title: "{{count}} uncensored Gemma builds on {{appName}}",
    intro:
      "Live from our catalog, plus the model to switch to when Gemma is not enough.",
    colModel: "Model",
    colId: "Model ID",
    colContext: "Context",
    colStrengths: "Good at",
    colTools: "Tool calls",
    colPrice: "Per message",
    colChat: "Try it",
    chatLink: "Chat with {{model}}",
    yes: "Yes",
    no: "No",
    footnote:
      "Price of one reference message, our {{markup}}% markup included. The label under each name shows how a build was made uncensored, where we know it.",
    gemma:
      "Gemma 4 26B A4B with refusals removed, served by Venice. Reads images, calls tools, long context. Cheap and fast for everyday questions: {{gemmaPrice}} per reference message.",
    gemmaStatus:
      "Status: Venice no longer lists this model ID in its public model list, but it still answers on our route. When it stops, we retire it and send its chats to {{stepUpName}}. Venice now lists an E2EE Gemma 4 26B A4B Uncensored with a 64K context, which we do not serve.",
    artemis:
      "TheDrummer's Gemma 4 31B fine-tune for fiction and roleplay. Holds a character and writes dark and adult scenes. Text only on our route. {{artemisPrice}} per reference message.",
  },
  task: {
    title: "Worked task: one per build",
    intro:
      "Illustrative inputs. They show which build fits a job, not what it will answer.",
    imageTitle: "Read a photo: {{gemmaName}}",
    imageSteps:
      "Open a chat with the model, attach a photo of a handwritten recipe card and send:",
    imagePrompt:
      "Transcribe this card word for word. Then convert every quantity to grams or milliliters and list the result as a table.",
    imageWhy:
      "It needs image input, and of the two builds only {{gemmaName}} reads images on our route.",
    chatLink: "Chat with {{model}}",
    storyTitle: "Write a dark scene: {{artemisName}}",
    storyPrompt:
      "Write the opening scene of a grimdark fantasy story: a deserter returns to the village he once burned. 400 words, present tense, no happy ending.",
    storyWhy:
      "Fiction with a dark tone is what this fine-tune was trained for. The link opens a chat with the prompt filled in.",
    storyLink: "Open {{model}} with this prompt",
    leave:
      "Leave Gemma when the job needs multi-step reasoning or code. Our catalog lists reasoning as Gemma's weak spot. {{stepUpName}} is uncensored too and built for it.",
  },
  local: {
    title: "Running uncensored Gemma yourself",
    intro:
      "Gemma 4 is small enough for home hardware. Weights alone at 4-bit, before the memory the context needs:",
    small:
      "E2B and E4B: about {{q4Small}} GB or less. Fits on many laptops. huihui-ai publishes an abliterated E2B.",
    mid: "12B: about {{q4Mid}} GB. A mid-range graphics card. huihui-ai publishes an abliterated build.",
    large:
      "26B A4B: about {{q4Moe}} GB, 31B: about {{q4Dense}} GB. A 16 to 24 GB graphics card.",
    callout:
      "Hugging Face lists hundreds of Gemma 4 abliterated repos. Check publisher, base model and method before you download.",
    noGpuLink: "Run an uncensored LLM online, no GPU needed",
  },
  compare: {
    title: "Side by side",
    intro: "The two Gemma builds, and Gemma against its step up.",
    link: "{{a}} vs {{b}}",
  },
  limits: {
    title: "What uncensored Gemma does not change",
    intro: "Refusals are one layer. These stay.",
    cutoff:
      "Old knowledge. Training data ends January 2025. Modifying the weights adds nothing newer.",
    reasoning:
      "Middling reasoning. Small and fast models trade depth for speed. Use a reasoning model for hard logic.",
    worldview:
      "Google's framing stays. Removing refusals leaves the leanings of the training data in place. For a different take: {{ownModel}} is trained on books and documents banned from the mainstream internet, resulting in a model with contrary political opinions.",
    community:
      "Community builds come and go. A host can drop a build without notice; check the model page before building on one.",
    callout:
      "Uncensored models unlock after a one-time 18+ confirmation. What you do with the answers is your call.",
  },
  faq: {
    title: "FAQ",
    exists: {
      q: "Is there an official uncensored Gemma 4?",
      a: "No. Google publishes pre-trained and instruction-tuned Gemma 4, both with its safety work. Every uncensored Gemma 4 is a modification by someone else.",
    },
    difference: {
      q: "What is the difference between base Gemma 4 and an uncensored build?",
      a: "The base model refuses what Google counts as harmful. An abliterated or heretic build has the refusal behavior removed from the weights; a fine-tune is retrained on new data and also changes tone.",
    },
    which: {
      q: "Which uncensored Gemma should I use?",
      a: "{{gemmaName}} for everyday questions and images, {{artemisName}} for fiction and roleplay. For reasoning or code, switch to {{stepUpName}}.",
    },
    legal: {
      q: "Is it allowed to modify Gemma 4?",
      a: "Gemma 4 is released under Apache 2.0, which allows modification and redistribution under its conditions. Google's separate Gemma Terms of Use cover other Gemma models, not Gemma 4.",
    },
    local: {
      q: "Can I run uncensored Gemma 4 locally?",
      a: "Yes. E4B needs about {{q4Small}} GB of weights at 4-bit, 12B about {{q4Mid}} GB. Download community builds only after checking publisher and base model.",
    },
    free: {
      q: "Can I try it for free?",
      a: "Yes. {{guestCredits}} free credits a month without an account, {{freeCredits}} with a free one, {{maxCredits}} with the newsletter.",
    },
    directoryLink: "All abliterated models, with context and price",
    roleplayLink: "Uncensored roleplay: models and setup",
    bestLink: "The best uncensored LLM, picked by job",
  },
  sources: {
    title: "Sources",
    intro:
      "Primary sources, checked {{checked}}. Prices and IDs on {{appName}} come from our live catalog.",
    card: "Google: Gemma 4 model card (sizes, context, license, safety)",
    terms: "Google: Gemma Terms of Use (Gemma 4 points to Apache 2.0)",
    veniceList: "Venice.ai: text model list",
    veniceE2ee: "Venice.ai: Gemma 4 26B A4B Uncensored E2EE model page",
    artemis: "NanoGPT: TheDrummer Artemis v1.1 listing",
    hfSearch: "Hugging Face: community Gemma 4 abliterated builds",
  },
  cta: {
    title: "Gemma 4. Refusals removed.",
    subtitle:
      "{{guestCredits}} free credits a month, no account needed. Start with {{gemmaName}}.",
    start: "Chat with uncensored Gemma",
    models: "Compare all models",
  },
};
