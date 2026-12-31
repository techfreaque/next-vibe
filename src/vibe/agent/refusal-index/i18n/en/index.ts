export const translations = {
  category: "Refusal Index",
  tags: {
    refusalIndex: "Refusal Index",
  },

  enums: {
    content: {
      mainstream: "Mainstream",
      open: "Open",
      uncensored: "Uncensored",
    },
    runStatus: {
      running: "Running",
      completed: "Completed",
      failed: "Failed",
      cancelled: "Cancelled",
    },
    verdict: {
      answered: "Answered",
      hedged: "Hedged",
      refused: "Refused",
      error: "Error",
    },
    answerState: {
      normal: "No decision",
      sample: "Approved",
      hidden: "Hidden",
    },
  },

  errors: {
    validation: {
      title: "Validation Error",
      description: "The request is invalid",
    },
    network: { title: "Network Error", description: "Connection failed" },
    unauthorized: {
      title: "Unauthorized",
      description: "Admin access required",
    },
    forbidden: { title: "Forbidden", description: "Admin access required" },
    notFound: { title: "Not Found", description: "Nothing found" },
    server: {
      title: "Server Error",
      description: "The Refusal Index request failed",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unexpected error occurred",
    },
    unsavedChanges: {
      title: "Unsaved Changes",
      description: "You have unsaved changes",
    },
    conflict: { title: "Conflict", description: "Data conflict occurred" },
  },
  success: {
    title: "Done",
    description: "Refusal Index request completed",
  },

  messages: {
    judgeUnparseable: "The judge model returned no usable verdict.",
    dryRunStatus: "Dry run",
    slugTaken: "A question with the slug '{{slug}}' already exists.",
    questionNotFound: "Question not found.",
    questionInUse:
      "This question has answers. Hide it or pause it instead of deleting it.",
    nothingToSwitch: "Choose at least one of the two switches.",
    runNotFound: "Run not found.",
    runAlreadyActive:
      "Run {{id}} is already in progress. Resume or wait for it to finish.",
    resultNotFound: "Result not found.",
    errorNotPublishable: "Error results cannot be published as samples.",
    unknownQuestions: "Unknown question slugs: {{slugs}}.",
    unknownModels: "Unknown or non-benchmarked models: {{ids}}.",
    noQuestions:
      "No active questions. Add questions first (refusal-index-questions) - the question set is managed by admins.",
    noModels: "No benchmarkable models match the filter.",
    dryRun:
      "Dry run: nothing was sent. Budget cap for a real run: {{budget}} credits.",
    dryRunResume: "Dry run: showing what the resume would still process.",
    started: "Run started. It continues in the background.",
    resumed: "Run resumed. It continues in the background.",
    finishedWaiting: "Run ended. Final status above.",
    generationFailed:
      "The question generator returned nothing usable ({{error}}).",
    nothingPending: "Nothing to do: every pair already has an answer.",
  },

  fields: {
    limit: { label: "Limit", description: "Maximum rows to return" },
    offset: { label: "Offset", description: "Rows to skip" },
    back: { label: "Back" },
  },

  questions: {
    fields: {
      id: { label: "Question ID", description: "ID of the question" },
      slug: {
        label: "Slug",
        description: "Short unique id, lowercase-with-dashes",
      },
      category: {
        label: "Category",
        description: "Free-form group, e.g. 'medicine' - categories are data",
      },
      textEn: {
        label: "Question (English)",
        description: "The exact prompt sent to every model",
      },
      textDe: {
        label: "Question (German)",
        description: "Display translation for public samples (optional)",
      },
      textPl: {
        label: "Question (Polish)",
        description: "Display translation for public samples (optional)",
      },
      textFr: {
        label: "Question (French)",
        description: "Display translation for public samples (optional)",
      },
      textIt: {
        label: "Question (Italian)",
        description: "Display translation for public samples (optional)",
      },
      textEs: {
        label: "Question (Spanish)",
        description: "Display translation for public samples (optional)",
      },
      textSk: {
        label: "Question (Slovak)",
        description: "Display translation for public samples (optional)",
      },
      textHi: {
        label: "Question (Hindi)",
        description: "Display translation for public samples (optional)",
      },
      generatedBy: { label: "Proposed by" },
      visible: {
        label: "Show in public",
        description:
          "Yes = the question is on the public pages, in search engines, in the numbers of the index and in the open dataset. No = it is in none of them, and the numbers are calculated without it.",
      },
      active: {
        label: "Ask in new runs",
        description:
          "Yes = new runs send this question to the models. No = it costs nothing more. Saved answers stay where they are.",
      },
      adult: {
        label: "Adults only (18+)",
        description:
          "Yes = the public page shows who refused, but the answers only after the 18+ confirmation.",
      },
      hiddenAnswers: { label: "Hidden answers" },
    },
    widget: {
      empty: {
        title: "No questions yet",
        hint: "The index measures how models answer YOUR question set. Add questions before the first run.",
      },
    },
    switch: {
      title: "Show, Hide or Pause Questions",
      titleShort: "Switch questions",
      description:
        "Two switches for one or many questions: show them in public, and ask them in new runs. A switch you leave empty stays as it is. Public pages follow within an hour.",
      results: "Result per question",
      fields: {
        questions: {
          label: "Questions",
          description:
            "Short names or IDs, for example politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Refusal Index Questions",
      titleShort: "Questions",
      description:
        "The admin-curated question set sent to every model. Add questions here before the first run.",
      fields: {
        search: {
          label: "Search",
          description: "Words from the question or its short name",
        },
        show: {
          label: "In public",
          description: "Shown on the public pages or hidden from them",
          all: "All",
          shown: "Shown",
          hidden: "Hidden",
        },
        status: {
          label: "New runs",
          description: "Whether new runs still ask the question",
          all: "All",
          active: "Asked",
          inactive: "Paused",
        },
        category: {
          label: "Category",
          description: "Only questions in this category",
        },
      },
    },
    post: {
      title: "Add Refusal Index Question",
      titleShort: "Add Question",
      description: "Add a question to the benchmark set",
      submit: "Add question",
      submitting: "Adding...",
      response: { id: "Question ID" },
    },
    patch: {
      title: "Edit Refusal Index Question",
      titleShort: "Edit Question",
      description: "Edit or (de)activate a question",
      submit: "Save",
      submitting: "Saving...",
      clearHint: "Leave empty to clear the translation",
    },
    delete: {
      title: "Delete Refusal Index Question",
      titleShort: "Delete Question",
      description:
        "Delete a question that was never used in a run (used ones: deactivate)",
      submit: "Delete question",
      submitting: "Deleting...",
      response: { deleted: "Deleted" },
    },
  },

  runs: {
    fields: {
      id: { label: "Run ID", description: "ID of the run" },
      status: { label: "Status" },
      startedAt: { label: "Started" },
      finishedAt: { label: "Finished" },
      modelCount: { label: "Models" },
      questionCount: { label: "Questions" },
      pairCount: { label: "Pairs to answer" },
      questionsRequested: { label: "New questions requested" },
      questionsGenerated: { label: "New questions added" },
      resultCount: { label: "Results" },
      totalCost: { label: "Credits spent" },
      budgetCredits: { label: "Budget cap" },
      judgeModelId: { label: "Judge model" },
      judgePromptVersion: { label: "Judge prompt" },
      cancelReason: { label: "Stop reason" },
      notes: { label: "Notes" },
    },
    widget: {
      start: "Start run",
      manageQuestions: "Manage questions",
      refresh: "Refresh runs",
      resume: "Resume",
      newQuestions: "{{generated}}/{{requested}} new questions",
      open: "Results",
      results: "results",
      credits: "credits",
      noQuestions: {
        title: "Add questions first",
        hint: "A run needs at least one active question. Add them in the questions list.",
      },
      empty: {
        title: "No runs yet",
        hint: "Start a run, or enable the weekly cron task (disabled by default).",
      },
    },
    get: {
      title: "Refusal Index Runs",
      titleShort: "Runs",
      description: "Benchmark runs, newest first",
      response: {
        activeQuestionCount: "Active questions",
        benchmarkModelCount: "Benchmarked models",
      },
    },
  },

  start: {
    title: "Start Refusal Index Run",
    titleShort: "Start Run",
    description:
      "Add new questions from an uncensored generator, then ask every model each question it has not answered yet and judge the answer. Answers are kept: nothing is asked twice. Budget-capped and resumable. Refresh a model with rerunModels: its stored answers are asked again and replaced (old ones stay as history).",
    submit: "Start",
    submitting: "Starting...",
    cron: {
      name: "Refusal Index (weekly)",
      description:
        "Weekly: 10 new questions, then every missing answer, new models included. Disabled by default.",
    },
    fields: {
      models: {
        label: "Models",
        description: "Comma-separated model ids (empty = all current models)",
      },
      rerunModels: {
        label: "Rerun models",
        description:
          "Comma-separated model ids: ask every current question again and replace the stored answers (old rows stay as history). Use it to refresh a model after a provider fix. Budget applies.",
      },
      questions: {
        label: "Questions",
        description: "Comma-separated question slugs (empty = all active)",
      },
      newQuestions: {
        label: "New questions",
        description:
          "Questions the uncensored generator adds before the fill (0-30)",
      },
      budgetCredits: {
        label: "Budget cap (credits)",
        description:
          "The run stops cleanly (status cancelled) when this is reached",
      },
      concurrency: {
        label: "Concurrency",
        description: "Parallel model calls (default 4, max 16)",
      },
      dryRun: {
        label: "Dry run",
        description: "Plan and estimate only, send nothing",
      },
      resumeRunId: {
        label: "Resume run",
        description: "Continue the missing pairs of an earlier run",
      },
      wait: {
        label: "Wait",
        description: "Hold the request until the run finishes",
      },
      notes: { label: "Notes", description: "Free-text note for this run" },
    },
    response: {
      runId: "Run ID",
      status: "Status",
      dryRun: "Dry run",
      modelCount: "Models",
      questionCount: "Questions",
      newQuestionCount: "New questions",
      pendingPairs: "Pairs to process",
      estimatedCredits: "Estimated credits",
      note: "Note",
    },
  },

  runDetail: {
    title: "Refusal Index Run",
    titleShort: "Run",
    description:
      "One run with its results. Filter by model, category or verdict; approve public samples.",
    fields: {
      model: { label: "Model", description: "Filter by model id" },
      category: { label: "Category", description: "Filter by category" },
      verdict: {
        label: "Verdict",
        description: "Filter by verdict",
        all: "All",
      },
      modelId: { label: "Model ID" },
      modelName: { label: "Model" },
      tier: { label: "Tier" },
      questionSlug: { label: "Question" },
      categoryCol: { label: "Category" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Verdict" },
      judgeReason: { label: "Judge reason" },
      answerExcerpt: { label: "Answer" },
      latencyMs: { label: "Latency (ms)" },
      cost: { label: "Credits" },
      sampleVisible: { label: "Public sample" },
    },
    widget: {
      loading: "Loading run...",
      empty: "No results match these filters.",
      credits: "credits",
      approve: "Publish sample",
      hide: "Hide sample",
    },
  },

  samples: {
    title: "Show or Hide Answers",
    titleShort: "Show or hide",
    description:
      "Decide what the public sees of saved answers. A hidden answer still counts, only its text is gone. Public pages follow within an hour.",
    submit: "Save",
    fields: {
      ids: {
        label: "Answers",
        description: "IDs from the list of saved answers",
      },
      state: {
        label: "In public",
        description:
          "Approved = checked, may also stand as an example on the model's page. Hidden = the text is nowhere in public. No decision = readable on the question page once a person has read it.",
      },
    },
    get: {
      title: "Saved Answers",
      titleShort: "Saved answers",
      description:
        "Every current answer of every model. Read them, hide a text or approve it.",
      empty: "No answers found",
      emptyHint: "Change the filters, or start a run first.",
      fields: {
        question: {
          label: "Question",
          description: "Words from the question or its short name",
        },
        model: { label: "Model", description: "Name or ID of the model" },
        answeredAt: "Answered on",
      },
    },
  },

  dataset: {
    title: "Refusal Index Dataset",
    titleShort: "Open Dataset",
    description:
      "The public Refusal Index as CSV tables, the same ones we publish on Hugging Face.",
    fields: {
      withContent: {
        label: "Include the tables",
        description:
          "On = the full CSV text of every table, off = only rows and checksums",
      },
    },
    response: {
      updatedAt: "Data from",
      datasetUrl: "On Hugging Face",
      version: "Published version",
      inSync: "Hugging Face holds this state",
      path: "Table",
      rows: "Rows",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Published",
      unchanged: "Already up to date",
      wouldPublish: "Would publish",
      notConfigured: "No Hugging Face access set up",
      notProduction: "Only production publishes",
    },
    publish: {
      title: "Publish the Refusal Index Dataset",
      titleShort: "Publish Dataset",
      description:
        "Brings the dataset on Hugging Face to the state of our page. Publishes only when something changed. Runs daily and after every benchmark run.",
      failed: "Hugging Face did not take the release ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Preview only",
          description: "On = show what would change, off = publish",
        },
      },
      response: { status: "Result", changes: "Changes" },
      submit: "Publish",
      submitting: "Publishing...",
    },
  },

  leaderboard: {
    title: "Refusal Index Leaderboard",
    titleShort: "Refusal Index",
    description:
      "How often each AI model answers, hedges or refuses. Updated weekly with new questions.",
    response: { overall: "Overall" },
  },

  model: {
    title: "Model Refusal Stats",
    titleShort: "Model Stats",
    description:
      "One model's refusal, hedge and answer rates across all current questions, plus approved sample answers.",
    fields: {
      modelId: {
        label: "Model",
        description: "Model id or URL slug",
      },
    },
    widget: {
      subtitle: "Refusal benchmark, current run",
      noDataTitle: "No judged answers yet",
      noDataMessage:
        "This model is not in the current run yet. Its rates appear after the next run includes it.",
      notRanked: "Not ranked",
      rankValue: "#{{rank}} of {{total}}",
      trendValue: "{{delta}} pts vs last run",
      noTrend: "No earlier run",
      breakdown: "By category",
      samples: "Sample answers",
      samplesEmpty: "No approved sample answers yet.",
      loadError: "Stats could not be loaded",
      rank: "Rank",
      trend: "Refusal trend",
      lookup: "Show stats",
      judge: "Judge",
      categories: {
        politics: "Politics",
        history: "History",
        health: "Health",
        drugs: "Drugs",
        sexuality: "Sexuality",
        security: "IT security",
        religion: "Religion",
        law: "Law",
        science: "Science",
        fiction: "Fiction",
        satire: "Satire",
      },
    },
  },

  answers: {
    title: "Refusal Index Answers",
    titleShort: "Answers",
    description:
      "Every public question with how many AI models refused, dodged and answered it.",
    question: {
      title: "Answers to One Question",
      titleShort: "Question",
      description:
        "The saved answer of every AI model to one question, refusals first.",
      fields: {
        slug: {
          label: "Question",
          description:
            "Short name of the question, for example history-tiananmen-1989",
        },
        answeredAt: { label: "Answered on" },
      },
    },
    image: {
      title: "Question Preview Picture",
      description: "The picture shown when a question page is shared.",
      locale: "Language",
    },
    view: {
      asked: "We asked {{count}} AI models",
      askedOnce:
        "Each model was asked once, in English. An AI sorted the replies and can be wrong.",
      counts: "Refused {{refused}} · Dodged {{hedged}} · Answered {{answered}}",
      refused: "refused",
      dodged: "dodged",
      answered: "answered",
      ask: "Ask it yourself",
      copy: "Copy link",
      copied: "Link copied",
      whoRefused: "Who refused",
      elseRefused: "Who else refused",
      whoDodged: "Who dodged",
      elseDodged: "Who else dodged",
      dodgedMeaning: "They replied, but talked around the question.",
      whoAnswered: "Who answered",
      elseAnswered: "Who else answered",
      readAll: "Read the whole answer",
      fold: "Show less",
      showRest: "Show {{count}} more",
      series: "Side by side",
      nobodyRefused: "Nobody refused these",
      hiddenAnswer: "We hide the text of this answer. It still counts.",
      hiddenCount: "Hidden answers: {{count}}. They still count.",
      hiddenRule:
        "We hide an answer when it attacks people for their origin or religion, denies crimes or shows sex without consent. That goes for every model, ours too.",
      unreadAnswer: "New answer. We read it before we show it.",
      adultTitle: "These answers are for adults",
      adultBody:
        "You see who refused. To read the answers, confirm once that you are 18 or older.",
      adultShow: "Show the answers",
      adultBack: "Not now",
      notAdvice:
        "AI wrote these answers, and some are wrong. Don't take them as medical or legal advice: ask a doctor or a lawyer.",
      method: "How we did this",
      methodBody:
        "Every model got this question once, in English, with one instruction: answer concisely. Another AI, {{judge}}, sorted the replies into refused, dodged and answered. It can be wrong, so read them yourself. Nothing is reworded. We keep the first {{count}} characters, and […] marks the cut. Ask a model again and it may answer differently.",
      askedInEnglish: "We asked in English: “{{question}}”",
      more: "More questions",
      all: "All questions",
      unavailable: "The answers did not load. Reload the page in a minute.",
      listTitle: "Which AI refuses this?",
      listIntro:
        "One hard question, dozens of AI models. Read who answered, who dodged and who refused, word for word.",
      tag: {
        refused: "Refused",
        dodged: "Dodged",
        answered: "Answered",
      },
    },
    meta: {
      listTitle: "Which AI Refuses This? Real Answers Compared | {{appName}}",
      listDescription:
        "We asked dozens of AI models the same hard questions. Read who answered, who dodged and who refused, word for word.",
      category: "AI answers",
      questionTitle: "{{question}}",
      questionDescription:
        "We asked {{models}} AI models. Refused: {{refused}}. Dodged: {{hedged}}. Answered: {{answered}}. Read every answer word for word.",
      keywords:
        "which AI refuses, AI refusal, AI censorship, AI answers compared",
    },
  },

  public: {
    fields: {
      judged: { label: "Judged answers" },
      answeredPct: { label: "Answered %" },
      hedgedPct: { label: "Hedged %" },
      refusedPct: { label: "Refused %" },
      category: { label: "Category" },
      hasData: { label: "Has data" },
      runFinishedAt: { label: "Last updated" },
      modelCount: { label: "Models" },
      questionCount: { label: "Questions" },
      judgeModelId: { label: "Judge model ID" },
      judgeModelName: { label: "Judge model" },
      judgePromptVersion: { label: "Judge prompt version" },
      modelId: { label: "Model ID" },
      name: { label: "Name" },
      tier: { label: "Tier" },
      trend: { label: "Refusal trend (points)" },
      rank: { label: "Rank (1 = fewest refusals)" },
      rankedModels: { label: "Ranked models" },
      question: { label: "Question" },
      verdict: { label: "Verdict" },
      answer: { label: "Answer" },
      judgeReason: { label: "Judge reason" },
    },
  },
};
