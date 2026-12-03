export const translations = {
  meta: {
    title: "Uncensored Models in Ollama: Pick a Tag | {{appName}}",
    description:
      "Find an uncensored model in Ollama that fits your memory. Read tag sizes before you pull, set context, run a test with documented commands only.",
    category: "Local Guide",
    imageAlt: "Choosing an uncensored model tag in Ollama by size",
    keywords:
      "best uncensored ollama model, uncensored model ollama, ollama abliterated model, ollama uncensored tag size, dolphin-mistral ollama, ollama run hf.co gguf, ollama context length, ollama ps gpu, ollama modelfile system prompt, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Local Guide",
    readTime: "9 min read",
    title: "Uncensored models in Ollama. Pick the tag your machine can hold.",
    subtitle:
      "There is no single best uncensored Ollama model. There is the best one that fits your memory, comes from a publisher you can trace and does the job you need. Here is how to choose it and run it.",
  },
  intro: {
    lead: '"Best uncensored Ollama model" is the wrong first question. The right one: what fits in my VRAM, who built it, and how old is it? Get those three answers and the list gets short fast.',
    p2: "This guide uses one real, small model from the official Ollama library as the worked example, shows how to read its tag list before you download anything, and sets it up with commands taken from the Ollama docs. No model answers are quoted here. You run the test yourself.",
  },
  criteria: {
    title: "Five checks before you pull",
    intro:
      "Run every candidate through these. A model that fails the first one never gets to the others.",
    fit: "It fits. The tag size must fit your GPU memory (or Mac unified memory) with room left for context. If it does not fit, Ollama puts part of the model in system memory, which is slower.",
    publisher:
      "You can trace it. The page names a publisher and a base model, and links to the original weights. An anonymous upload with no base model named is a guess, not a choice.",
    fresh:
      "It is current. Ollama shows when each model was last updated. A build from 2023 sits on a 2023 base model, whatever its name says.",
    method:
      "You know how it was made. Fine-tuned on new data (like the Dolphin series) or abliterated (refusals cut out of an existing model)? They behave differently.",
    task: "It does your job. Text only or images too, how long a context, tool calling or not. The library page lists inputs and the context window per tag.",
  },
  where: {
    title: "Where uncensored models live in Ollama",
    intro: "Three places, with very different levels of curation.",
    libraryTitle: "1. The official library",
    library:
      "Models without a username in the name, like dolphin-mistral or llama2-uncensored. When we checked, the uncensored entries there were last updated one to three years ago. dolphin-mistral, for example, says it is based on Mistral 0.2 from March 2024. Stable and well documented, but old.",
    communityTitle: "2. Community namespaces",
    community:
      'Models published under a user name, like huihui_ai/Qwen3.8-abliterated. A search for "abliterated" on ollama.com lists many of them. huihui_ai/Qwen3.8-abliterated, for example, was updated three months before we checked. Newer bases, but nobody at Ollama reviews what they claim. Apply the five checks strictly here.',
    hfTitle: "3. Any GGUF on Hugging Face",
    hf: "Ollama can run GGUF files straight from Hugging Face. The Hugging Face docs give this format, with the quantization as the tag:",
    hfNote:
      "If you leave out the quantization, Hugging Face picks Q4_K_M when the repo has it. Choosing the quantization yourself is the subject of our GGUF guide, linked below.",
  },
  tags: {
    title: "Read the tag list before you download",
    intro:
      "Worked example: dolphin-mistral, version 2.8, a 7B model from the official library. Sizes and digests as listed on its tags page on {{checked}}. Context window for every tag: 32K.",
    colTag: "Tag",
    colSize: "Download size",
    colDigest: "Digest",
    colNote: "What it means",
    notes: {
      latest: "What you get without a tag",
      smaller: "Smaller, lower quality",
      balanced: "Common middle ground",
      larger: "Larger, closer to full quality",
      full: "Unquantized, 16-bit",
    },
    latest:
      "Look at the digests. latest has the same digest as q4_0, not q4_K_M. Typing the bare model name gets you q4_0. If you want a specific quantization, write the full tag.",
    rule: "Rule of thumb from the table: the download size is the floor for the memory the model needs. On a GPU with 8 GB, the 4.4 GB q4_K_M leaves room for context. The 7.7 GB q8_0 barely leaves any.",
    callout:
      "The same model in seven sizes. Smaller quantizations save memory and cost quality. Bigger ones need more memory and run slower. Choose the largest tag that still fits with headroom.",
  },
  setup: {
    title: "Setup: four steps, documented commands",
    intro:
      "All commands below are copied from the Ollama README, CLI reference and FAQ.",
    install: {
      title: "Install Ollama",
      body: "One script on macOS and Linux, one PowerShell line on Windows. Installers to click through are on ollama.com.",
    },
    pull: {
      title: "Pull the exact tag",
      body: "Download the tag you picked from the table, then list what is installed.",
    },
    run: {
      title: "Run it",
      body: "This opens an interactive chat in the terminal. Type your question and read the answer.",
    },
    check: {
      title: "Check where it runs",
      body: "In a second terminal, ollama ps shows how much of the model sits on the GPU.",
    },
    codeInstallUnix: "macOS and Linux",
    codeInstallWindows: "Windows (PowerShell)",
    codePull: "Download and list",
    codeRun: "Start a chat",
    codePs: "While it runs",
    psNote:
      "The PROCESSOR column reads 100% GPU when the whole model fits on the graphics card, 100% CPU when it runs in system memory, and a split like 48%/52% CPU/GPU when it does not fit. A split is your signal to pick a smaller tag or a shorter context.",
  },
  example: {
    title: "A worked example: your own research helper",
    intro:
      "A Modelfile wraps a model with your settings: a fixed context size and a system prompt. This one makes a plain research assistant from the tag above.",
    codeModelfile: "Save as Modelfile",
    codeCreate: "Build and start it",
    input:
      'Illustrative input to type at the prompt: "Lay out the strongest arguments each side made about Prohibition in the United States, without softening either side." A history question that some assistants hedge on. Compare the answer with a mainstream model yourself.',
    why: "Why the system prompt matters: the Modelfile docs describe SYSTEM as the system message set in the model's template. It is your instruction, sent with every chat. It does not change the weights.",
    codeContext: "Raise the default context for the whole server",
    codeSession: "Or only for the current chat",
    contextNote:
      "The Ollama FAQ gives 4096 tokens as the default context. More context costs more memory, so check ollama ps again after raising it.",
    codeShow: "See what any model ships with",
    codeCleanup: "Stop and remove it when you are done",
  },
  limits: {
    title: "Limits, said plainly",
    intro: "What this route does not solve.",
    label:
      '"Uncensored" in a name is the publisher\'s claim. Ollama does not test it. Neither did we for this guide: we publish no refusal rates and no answers here.',
    small:
      "What fits on a single consumer GPU is usually a 7B to 30B model at 4-bit. Those models are smaller than the hosted frontier models and it shows on hard tasks.",
    old: "The uncensored models in the official library are old. Newer builds sit in community namespaces, which nobody curates.",
    quant:
      "Every quantization below 16-bit trades quality for size. The table shows the size side of that trade. The quality side depends on the model and the task.",
    us: "{{appName}} does not plug into your local Ollama. If you want the same kind of models without the hardware, use the hosted ones on our site.",
  },
  next: {
    title: "Where to go next",
    intro: "Each of these answers a different question.",
    gguf: "Picking a GGUF quantization and reading a model card before a big download",
    heretic:
      "GLM 4.7 Flash Heretic: which checkpoint you get online and locally",
    methods:
      "Abliterated, fine-tuned or own worldview: how uncensored models differ",
    noGpu: "No GPU? Uncensored models in a browser tab instead",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "What is the best uncensored model for Ollama?",
      a: "The best one is the newest model that fits your memory with headroom, names its base model and publisher, and was made with a method you understand. Use the tag sizes on ollama.com to filter by memory first. We publish no ranking because we did not benchmark them.",
    },
    vram: {
      q: "How much VRAM do I need for an uncensored Ollama model?",
      a: "At least the download size of the tag, plus room for context. dolphin-mistral at q4_K_M is a 4.4 GB download, so an 8 GB card should have room. Confirm with ollama ps: it should read 100% GPU.",
    },
    latest: {
      q: "Which quantization do I get with the latest tag?",
      a: "Whatever the publisher pointed it at. Compare digests on the tags page. For dolphin-mistral, latest has the same digest as q4_0. Write the full tag when you want a specific quantization.",
    },
    hf: {
      q: "Can I run an abliterated GGUF from Hugging Face in Ollama?",
      a: "Yes, with ollama run hf.co/{username}/{repository}:{quantization}, as documented by Hugging Face. Your Ollama version still has to support the model's architecture.",
    },
    context: {
      q: "How do I give an Ollama model a longer context?",
      a: "Set OLLAMA_CONTEXT_LENGTH before ollama serve, use /set parameter num_ctx in a chat, or put PARAMETER num_ctx in a Modelfile. Each step up costs memory.",
    },
    online: {
      q: "Is there an option without installing anything?",
      a: "Yes. {{appName}} runs abliterated and uncensored models hosted, in the browser, with a one-time 18+ confirmation. Your prompts then go to a server instead of staying on your machine.",
    },
  },
  sources: {
    title: "Sources",
    intro:
      "Primary sources only. Each link was opened and checked on {{checked}}.",
    readme: "Ollama README: install commands for macOS, Linux and Windows",
    cli: "Ollama CLI reference: pull, run, ls, ps, stop, rm, create",
    faq: "Ollama FAQ: default context, OLLAMA_CONTEXT_LENGTH, ollama ps",
    modelfile: "Ollama Modelfile reference: FROM, PARAMETER num_ctx, SYSTEM",
    importDoc: "Ollama docs: importing GGUF and Safetensors models",
    hfOllama: "Hugging Face docs: running Hub GGUF files with Ollama",
    library: "ollama.com: dolphin-mistral library page and version notes",
    tags: "ollama.com: dolphin-mistral tags, sizes and digests",
    search: 'ollama.com: search results for "abliterated"',
  },
  cta: {
    title: "No GPU free right now?",
    subtitle:
      "Run abliterated and uncensored models in the browser on {{appName}}. Switch models mid-chat, nothing to download.",
    start: "See the uncensored models",
    models: "Compare all models",
  },
};
