export const translations = {
  meta: {
    title: "What one user's bug reports changed in our AI chat",
    description:
      "One user opened more than 50 support tickets in ten days. What we fixed, what took several attempts, what is still open and what a good report earns.",
    category: "Behind the scenes",
    imageAlt: "How one user's bug reports changed {{appName}}",
    keywords:
      "bug reports, user feedback, AI chat bugs, support tickets, changelog, AI agent, {{appName}}",
  },
  hero: {
    backToBlog: "Back to Blog",
    category: "Behind the scenes",
    readTime: "5 min read",
    title:
      "One user sent us more than 50 tickets. The product is better for it.",
    subtitle:
      "Some fixes held at the first try. One problem has needed five so far. Some bugs are still open. Here is what happened.",
  },
  intro: {
    lead: "I run unbottled.ai. Between 17 and 26 December, one user opened more than 50 support tickets: bugs, questions, ideas. His name is Travis G. Dale, and he said we may print it.",
    p2: "More than 40 code changes that are live today trace back to those tickets. Thea, our AI ops agent, took the reports in, and coding agents hunted down the causes. These are the ones worth telling, including the ones we got wrong.",
  },
  quote: {
    title: "What he says about it",
    translation: "",
    disclosure:
      "Travis wrote this himself, and [...] marks a cut. We did not pay him for the quote. He has earned credits for his bug reports, and further down you can see how that works.",
  },
  queue: {
    title: "The message that never got an answer",
    p1: "He sent a message while the AI was still answering. The app queued it, took it out of the queue and then dropped it. The chat went on saying it was working. Nothing was running.",
    p2: "We had caused this ourselves. On 14 December we added a check that stops a message from being stored twice. It took queued messages for duplicates, so their answers never started.",
    p3: "Other users had been hit too. Messages left without an answer had gone from 4 to 13 a day to between 23 and 53. The report came in on the morning of 19 December. About 70 minutes later the fix was live.",
    p4: "The queue was not done with us. On 20 December we fixed queued messages that ran on the old model after you had switched. On 25 December we fixed queued messages that stayed greyed out. A different user reported that one.",
  },
  selection: {
    title: "The chat that forgot which model you picked",
    p1: "Pick a model for a new chat, go back to an older one, and the older chat had switched too. Your next message there ran on the wrong model, at that model's price.",
    p2: "Our first fix, on 19 December, remembered your pick while the tab was open and otherwise guessed from the last answer. A day later we threw that out and built it properly. Your pick is now saved with the chat itself.",
  },
  rules: {
    title: "Standing rules: five fixes so far",
    intro:
      "A standing rule is something you say once and expect to hold for the whole chat, like how the chat should be named. Nothing here took us more attempts.",
    titles: {
      date: "18 Dec",
      title: "Your titles stay",
      body: "The app told the model to rename a chat whenever the topic moved on. Titles you had asked for were overwritten. Now they are left alone.",
    },
    wording: {
      date: "21 Dec",
      title: "Naming rules count",
      body: 'A rule like "rename this chat for every release" still got lost. We told the model outright that such a rule applies.',
    },
    pinned: {
      date: "22 Dec",
      title: "Pinned rules move to the front",
      body: "Pinned rules now also open every request to the model, so shortening a long chat can't push them out.",
    },
    summary: {
      date: "23 Dec",
      title: "Summaries keep your rules",
      body: "Long chats are summarised to fit the model. The summary now has to carry your rules along. This one came from another user.",
    },
    pin: {
      date: "26 Dec",
      title: "The pin that fell off",
      body: "When the AI rewrote a pinned file, the file lost its pin and the rule stopped being sent. Now the pin stays.",
    },
    callout:
      "Solved? I won't claim that. We can make sure your rule reaches the model. We can't guarantee that the model obeys it. The ticket stays open.",
  },
  runaway: {
    title: "When a model falls apart mid-answer",
    p1: "On 23 December Travis reported an answer that had dissolved into loose, related words with no sentences left. We added a check that cut an answer like that and kept the good part before it.",
    p2: "The next morning a model repeated one single character about 12,000 times. The new check only looked at words, so it would have missed this. We added a second one.",
    p3: "On 26 December we took both out again. No check can reliably tell a broken answer from an unusual one, and cutting it off cures nothing. We are working on the causes now. We still don't know every reason why a model breaks down like that.",
  },
  small: {
    title: "The small ones count too",
    intro:
      "None of these stopped anyone from working. All of them were annoying.",
    balance: "On phones, a long credit balance ran out of its card.",
    toolCard:
      "On narrow screens, the status labels of a tool sat on top of the text.",
    picker:
      "The tool list jumped back to the top every time you switched a tool on or off.",
    code: "Some code blocks had colours and line numbers, others had none.",
  },
  open: {
    title: "What is still open",
    intro:
      "As of 26 December. If a list like this were empty, I wouldn't believe it either.",
    overloaded:
      "Sometimes the chat calls a model overloaded on a short request. On 21 December one provider kept closing requests after about a minute, however short they were. If the model runs on another provider too, the answer now continues there. If it doesn't, the error can still show up.",
    repeats: "Some answers arrive twice. We haven't been able to reproduce it.",
    continue:
      "When a provider drops out halfway through a job, Continue doesn't always pick up cleanly. Part of that is fixed, part is not.",
  },
  report: {
    title: "What makes a report useful",
    intro:
      "You don't need to know our code. Four things get us to the cause faster:",
    steps: "What you did right before it happened.",
    expected: "What you expected and what you got instead.",
    setup: "Which skill and which model you were using.",
    time: "The rough time, so we can find the error in our logs.",
    privacy:
      "We don't read your chats to track down a bug. If the chat itself matters, attach it to the ticket. That is your call.",
  },
  rewards: {
    title: "What a report earns",
    intro:
      "When we confirm your report and the fix is live, credits land in your account. How many depends on the impact:",
    critical: "credits for a critical bug",
    bug: "credits for a bug",
    feature: "credits for a feature idea we build",
    small: "credits for a small fix",
    p1: "One ticket, one reward. So open a separate ticket for each bug.",
  },
  cta: {
    title: "Something broken? Tell us.",
    subtitle: "Every report gets read, and you hear back when the fix is live.",
    report: "Report a bug",
    chat: "Open a chat",
  },
};
