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
  },
  posts: {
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
      title: "Uncensored AI text generator for essays, briefs and op-eds",
      description:
        "Give an uncensored AI text generator a brief and source notes. Draft an essay, op-ed or position paper and check every claim before publishing.",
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
