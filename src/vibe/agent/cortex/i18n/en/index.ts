/* eslint-disable i18next/no-literal-string */
export const translations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "This run works in {{folder}} and changes files only there, without the .git folder. Name a path inside it.",
    readOnly:
      "This run may only read {{folder}}. To change files, start it with write access.",
  },
  pin: {
    loaded: "Rule: this file is loaded in every chat.",
    notLoaded:
      "Saved, but not a rule: a chat only sees this file when it fits the topic or is opened. Pin it to load it in every chat.",
    archived:
      "This file is archived, so chats do not load it. Pin it to bring it back as a rule.",
    unread:
      "Not a rule yet: the text says “pinned: true”, but the file is not pinned, so chats do not load it. Pin it, or delete that line.",
    wrongFolder:
      "“pinned: true” does nothing here: only files in /memories are loaded in every chat. Move this file there if it is a rule.",
    others:
      "{{note}} The pinned files share {{totalLimit}} characters, newest first. Not fully loaded: {{paths}}.",
    on: "Rule in every chat",
    saveFirst: "Save your changes first",
    badge: "Applies in every chat",
    badgeCut: "Too long: only its start applies",
    cutByFile:
      "This file is pinned but too long: {{chars}} characters, and each pinned file loads up to {{fileLimit}}. Lines {{from}}-{{to}} are not loaded into conversations. Shorten the file, or move those lines to a second pinned file.",
    cutByTotal:
      "This file is pinned, but all pinned files together load up to {{totalLimit}} characters and newer ones come first. Lines {{from}}-{{to}} are not loaded into conversations. Shorten or unpin other pinned files.",
  },
  dream: {
    receipt: {
      numbers: "What was read and what it cost",
      doubts: "Is this still right?",
      doubtsWhy: "Kept, because you did not say anything about it yourself.",
      documents: "Documents you asked to change",
      documentCredits: "{{credits}} credits",
      lines: "From others, not from you",
      linesWhy:
        "Noted with its source, not in your own notes yet. If you confirm it, it goes there.",
      lastRun: "Noted by your AI",
      messages: "New messages read",
      files: "Changed files read",
      changed: "Files updated",
      credits: "Credits",
      unchanged: "No note needed a change.",
      more: "There is more to read. The next run goes on from here.",
    },
    names: {
      night: "Night of {{date}}",
      week: "Weekly review, {{date}}",
    },
    others: {
      own: "From your chats, {{date}}",
      title: "Noted from others",
      file: "According to {{path}}, {{date}}",
      agreed:
        'According to an answer in the chat "{{chat}}" you said yes to, {{date}}',
    },
    noRoom:
      "Not enough credits left for the memory run: the next part needs up to {{credits}}. Nothing was charged and nothing is lost, the next run starts there.",
    unreadable: "The model's answer was not a list of changes.",
    stopped:
      "The memory run was stopped. What was finished stays, the rest waits for the next run.",
    chatTitle: "Memory run {{day}}",
    conflict:
      "{{path}} was changed after this memory run read it. The newer text stays, and nothing from this part was saved.",
    notStored:
      "This part of the memory run could not be saved. No file was changed. The next run picks it up again.",
  },
  refused: {
    needsProposal:
      'The user has not named {{path}}. Deleting or moving such a file, or changing more than {{limit}} of them, needs the user\'s OK. Nothing was changed. Call {{tool}} with {"changes":[{"path":"...","action":"change","what":"..."}]} and list every file you want to change, move or delete: the user sees the list and confirms it. New files need no OK.',
    locked:
      "{{path}} is locked. Only the user can change, move or delete it, or unlock it in Cortex. Tell the user what you wanted to change.",
    needsApproval:
      "{{path}} is set to ask the user before every change. Nothing was changed, because nobody can be asked in this run. Tell the user which change you want to make. They can have it made in a chat, where a card asks them, or allow changes to the file in Cortex.",
    askWithCard:
      "{{path}} is set to ask the user before every change. Nothing was changed, and the user was not asked yet. Call the Cortex tool for this change on its own, without a callbackMode: a card then asks the user.",
    lockedBecause:
      "{{path}} is locked: {{reason}} Only the user can change, move or delete it, or unlock it. Tell the user what you wanted to change.",
    loosen:
      "Only the user can loosen the protection of {{path}}. You can add protection, not remove it.",
    isTaken: "Another file is at {{path}} now. Move or rename that one first.",
    onlyUserErases:
      "Only the user can delete files for good, in the trash on the page of their files.",
    isFolder: "{{path}} is a folder. Choose a file name inside it.",
    skillRules:
      "This skill has rules for the assistant, and only the user can remove them. Keep them as they are, or ask the user to change them in the skill.",
  },
  scaffold: {
    roots: {
      memories: "memories",
      documents: "documents",
    },
    memories: {
      identity: {
        purpose: "Who you are: name, role, goals, communication style",
      },
      expertise: {
        purpose: "What you know: skills, tools, background",
      },
      context: {
        purpose: "Current situation: active projects, preferences, constraints",
      },
      life: {
        purpose:
          "Life goals and current state: career, health, relationships, finances, growth, purpose",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Raw captures - drop here fast, process and file when context is clear",
        icon: "inbox",
      },
      projects: {
        purpose: "Active work - one subfolder per project",
        icon: "folder-open",
      },
      knowledge: {
        purpose: "Permanent reference - things worth keeping forever",
        icon: "book-open",
      },
      journal: {
        purpose: "Dated entries - ideas, reflections, observations",
        icon: "pen-line",
      },
      templates: {
        purpose: "Reusable structures for recurring tasks",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Name",
          content: `---\npriority: 100\ntags: [identity]\n---\n\n<!-- Your name and how you prefer to be addressed. The AI will fill this in during your first conversation. -->\n`,
        },
        role: {
          name: "Role",
          content: `---\npriority: 100\ntags: [identity, work]\n---\n\n<!-- Your professional role, what you do, and the context you operate in. -->\n`,
        },
        goals: {
          name: "Goals",
          content: `---\npriority: 90\ntags: [identity, goals]\n---\n\n<!-- Your primary goals - what you're trying to build, achieve, or improve. Short-term and long-term. -->\n`,
        },
        communication: {
          name: "Communication",
          content: `---\npriority: 85\ntags: [identity, style]\n---\n\n<!-- How you prefer to communicate: tone, depth, format, what annoys you, what you value. -->\n`,
        },
      },
      expertise: {
        skills: {
          name: "Skills",
          content: `---\npriority: 80\ntags: [expertise]\n---\n\n<!-- Your technical and professional skills. What you're expert in, what you're learning. -->\n`,
        },
        tools: {
          name: "Tools",
          content: `---\npriority: 75\ntags: [expertise, tech]\n---\n\n<!-- Tools, languages, frameworks, and platforms you use regularly. Preferred stack. -->\n`,
        },
        background: {
          name: "Background",
          content: `---\npriority: 70\ntags: [expertise]\n---\n\n<!-- Your background, experience, and how you got here. Shapes context for every interaction. -->\n`,
        },
      },
      context: {
        projects: {
          name: "Projects",
          content: `---\npriority: 80\ntags: [context, projects]\n---\n\n<!-- Active projects: what you're working on, what matters most right now. -->\n`,
        },
        preferences: {
          name: "Preferences",
          content: `---\npriority: 70\ntags: [context]\n---\n\n<!-- Working preferences: how you like to work, what slows you down, what helps you focus. -->\n`,
        },
        constraints: {
          name: "Constraints",
          content: `---\npriority: 65\ntags: [context]\n---\n\n<!-- Constraints, hard rules, and non-negotiables for how the AI should behave with you. -->\n`,
        },
      },
      life: {
        career: {
          name: "Career",
          content: `---\npriority: 90\ntags: [life, career, goals]\n---\n\n## Current State\n\n<!-- What are you actually doing for work right now? Role, company/project, income level, satisfaction 1-10. -->\n\n## Goals\n\n<!-- Short-term (this month): -->\n<!-- Medium-term (this year): -->\n<!-- Long-term (3-5 years): -->\n\n## Active Projects\n\n<!-- Which projects in /documents/projects/ serve your career right now? What's the connection? -->\n\n## Blockers\n\n<!-- What would change everything if resolved? What's the single biggest obstacle? -->\n\n## Patterns\n\n<!-- Recurring career themes: what you keep gravitating toward, what drains you, what energizes you. -->\n`,
        },
        health: {
          name: "Health",
          content: `---\npriority: 90\ntags: [life, health, goals]\n---\n\n## Current State\n\n<!-- Honest snapshot: physical fitness, mental state, sleep quality, any conditions or concerns. -->\n\n## Routines\n\n<!-- What you actually do (not what you plan to do). Exercise, sleep schedule, nutrition habits. -->\n\n## Energy\n\n<!-- What charges you? What drains you? When in the day/week are you sharpest? -->\n\n## Goals\n\n<!-- Short-term (this month): -->\n<!-- Long-term (this year): -->\n\n## Blockers\n\n<!-- What's preventing better health? Time, motivation, knowledge, environment? -->\n`,
        },
        relationships: {
          name: "Relationships",
          content: `---\npriority: 85\ntags: [life, relationships, goals]\n---\n\n## Inner Circle\n\n<!-- The 3-5 people who matter most. Partner, family, closest friends. How are things with each? -->\n\n## Current State\n\n<!-- Overall relationship health. Who are you close to? Who have you drifted from? -->\n\n## Investment\n\n<!-- Who needs more from you right now? Where are you over-investing vs under-investing? -->\n\n## Goals\n\n<!-- What do you want to build or repair in your relationships this year? -->\n\n## Blockers\n\n<!-- What's getting in the way? Time, distance, unresolved conflict, avoidance? -->\n`,
        },
        finances: {
          name: "Finances",
          content: `---\npriority: 85\ntags: [life, finances, goals]\n---\n\n## Current State\n\n<!-- Monthly income vs spending. Savings. Debt. Stability rating 1-10. -->\n\n## Safety Net\n\n<!-- How many months could you survive without income? What's your runway? -->\n\n## Goals\n\n<!-- Short-term (this month): -->\n<!-- Long-term (this year): -->\n\n## Growth\n\n<!-- How are you building wealth or financial security? Investments, side income, skills that pay. -->\n\n## Blockers\n\n<!-- What's the biggest financial risk or obstacle right now? -->\n`,
        },
        growth: {
          name: "Growth",
          content: `---\npriority: 85\ntags: [life, growth, learning, goals]\n---\n\n## Current Focus\n\n<!-- What are you actively learning or developing right now? What's clicking? -->\n\n## Skills Gap\n\n<!-- What skill or knowledge, if acquired, would unlock the next level for you? -->\n\n## Goals\n\n<!-- What do you want to learn or master this year? Be specific. -->\n\n## Resources\n\n<!-- Books, courses, mentors, communities that are helping. What's working? -->\n\n## Blockers\n\n<!-- What's slowing your growth? Time, focus, access, fear? -->\n`,
        },
        purpose: {
          name: "Purpose",
          content: `---\npriority: 95\ntags: [life, purpose, values, goals]\n---\n\n## North Star\n\n<!-- One or two sentences: what is your life fundamentally about? What are you here to do or build? -->\n\n## Core Values\n\n<!-- 3-5 values that guide your decisions. Not aspirations - things you actually live by. -->\n\n## What Success Looks Like\n\n<!-- In 5 years, what does a life well-lived look like for you specifically? -->\n`,
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Meeting notes",
        content: `---\ntype: template\ntags: [meetings, template]\n---\n\n# Meeting Notes - [Date]\n\n**Attendees:**\n**Purpose:**\n\n## Context\n\nBrief background on why this meeting happened.\n\n## Agenda\n\n1.\n2.\n3.\n\n## Key Decisions\n\n-\n\n## Action Items\n\n- [ ] @person - task - due [date]\n\n## Notes\n\n---\n*Filed from: /documents/inbox*\n`,
      },
      projectBrief: {
        name: "Project brief",
        content: `---\ntype: template\ntags: [projects, template]\nstatus: draft\n---\n\n# Project Brief: [Name]\n\n**Owner:**\n**Start:**\n**Target:**\n\n## Problem\n\nWhat breaks or hurts without this? One paragraph, no fluff.\n\n## Goal\n\nOne sentence. Specific outcome. Measurable if possible.\n\n## Scope\n\n**In:**\n-\n\n**Out:**\n-\n\n## Success Criteria\n\n- [ ]\n- [ ]\n\n## Risks\n\n| Risk | Likelihood | Impact | Mitigation |\n|------|-----------|--------|------------|\n|      |           |        |            |\n\n## Resources\n\nLinks, references, prior art.\n`,
      },
      weeklyReview: {
        name: "Weekly review",
        content: `---\ntype: template\ntags: [review, weekly, template]\n---\n\n# Week of [Date]\n\n## What Shipped\n\n-\n\n## What Didn't\n\n-\n\n## Blockers Encountered\n\n-\n\n## What I Learned\n\n-\n\n## Next Week Focus\n\n1.\n2.\n3.\n\n## Energy Level (1–10)\n\nWork:\nPersonal:\n\n---\n*Keep this under 200 words. Speed matters more than completeness.*\n`,
      },
      decisionLog: {
        name: "Decision log",
        content: `---\ntype: template\ntags: [decisions, architecture, template]\n---\n\n# Decision: [Title]\n\n**Date:**\n**Status:** proposed | accepted | superseded | deprecated\n**Deciders:**\n\n## Context\n\nWhat situation forced this decision? What constraints exist?\n\n## Options Considered\n\n### Option A - [Name]\n\n**Pros:**\n**Cons:**\n\n### Option B - [Name]\n\n**Pros:**\n**Cons:**\n\n## Decision\n\nWe chose **Option [X]** because:\n\n## Consequences\n\n**Good:**\n**Bad:**\n**Neutral:**\n\n---\n*Link to this file from the relevant project brief or code comment.*\n`,
      },
      knowledgeArticle: {
        name: "Knowledge article",
        content: `---\ntype: template\ntags: [knowledge, reference, template]\n---\n\n# [Topic]\n\n**Last verified:**\n**Source:**\n\n## Summary\n\nOne paragraph. What is this, why does it matter, when does it apply?\n\n## How It Works\n\nCore mechanics. No padding - just what you need to understand or apply it.\n\n## When to Use\n\n-\n-\n\n## When NOT to Use\n\n-\n\n## Examples\n\n\`\`\`\npaste example here\n\`\`\`\n\n## References\n\n-\n`,
      },
    },
  },
  enums: {
    nodeType: {
      file: "File",
      dir: "Folder",
    },
    viewType: {
      list: "List",
      kanban: "Kanban",
      calendar: "Calendar",
      grid: "Grid",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Sync",
      local: "Local Only",
    },
    protectionMode: {
      none: "AI can change it",
      confirm: "AI asks you first",
      block: "Only you can change it",
    },
    creditFeature: {
      write: "Write",
      edit: "Edit",
      search: "Search",
      embedding: "Embedding",
    },
  },
  folderNames: {
    memories: "Memories",
    documents: "Documents",
    threads: "Chats",
    uploads: "Uploads",
    gens: "Created media",
    searches: "Web searches",
    skills: "Skills",
    favorites: "Favorites",
    tasks: "Tasks",
    ssh: "Machines",
    identity: "About you",
    expertise: "Your knowledge and skills",
    context: "Preferences and projects",
    life: "Your life",
    inbox: "Inbox",
    projects: "Projects",
    knowledge: "Knowledge",
    journal: "Journal",
    templates: "Templates",
    media: "Saved media",
    dreamLog: "Night reports",
    private: "Private",
    shared: "Shared",
    public: "Public",
    background: "Automatic",
    images: "Images",
    audio: "Audio",
    video: "Videos",
    other: "Other",
  },
  folderPurposes: {
    memories:
      "What your AI knows about you. It draws on this when it fits the chat.",
    documents:
      "Your notes and files. Your AI looks things up here when you need them.",
    threads: "All your chats. Each one opens as the chat itself.",
    uploads:
      "Files you attached in chats. They go when their chat is deleted, so save what you want to keep.",
    gens: "Images, audio and videos your AI made. They go when their chat is deleted, so save what you want to keep.",
    searches: "What your AI looked up on the web.",
    skills: "Roles your AI can take on. Each one opens as a skill.",
    favorites: "The skills you keep at hand.",
    tasks: "What your AI does on a schedule.",
    ssh: "Computers your AI can work on.",
  },
  mounts: {
    memory: "Memory",
    document: "Document",
    thread: "Thread",
    skill: "Skill",
    task: "Task",
    favorite: "Favorite",
  },
  memoryBudget: {
    title: "Memory per answer",
    start:
      "Before each answer the AI reads the first lines of up to {{notes}} notes. What does not fit stays saved, and the AI can look it up.",
    full: "Before each answer the AI reads the first lines of your notes and up to {{words}} words of them in full, the best matches first.",
    cost: "With this model that adds up to {{credits}} credits per answer, less if you have few notes.",
    free: "With this model that costs nothing extra.",
    limited:
      "You set {{chosen}} tokens, but only {{used}} fit: your messages and the answer need the rest. Raise the conversation length or choose a larger model to use your full setting.",
    off: "Memory is off, so the AI reads none of it. Your setting stays saved.",
    infoTitle: "What counts",
    infoBody:
      "Your saved notes, and passages from your documents in step with them. Pinned notes are always read. If the AI works in several steps, the cost counts for each step.",
    infoMax:
      "At most {{max}} tokens fit here. The rest stays free for instructions, tools, your messages and the answer.",
    max: "max at this length",
  },
  button: {
    label: "Cortex",
    title: "Cortex - AI memory",
    memoryOffTitle: "Memory is off",
    memoryOffDescription:
      "This favorite does not use or save memories or Cortex files. Everything saved stays. To use it, turn on Memory in the favorite.",
    unavailableTitle: "Cortex unavailable",
    unavailableDescription:
      "Cortex is only available in private and shared threads. Start a private thread to use your AI memory.",
  },
  protection: {
    title: "Who may change it",
  },
  nav: {
    back: "Back",
    actions: {
      list: "Browse",
      read: "View",
      write: "Write",
      edit: "Edit",
      delete: "Delete",
      move: "Move",
      search: "Search",
      tree: "Tree",
      saveMedia: "Keep in Cortex",
      history: "History",
    },
    automaticMedia:
      "Automatic collection: these files belong to their chats and are deleted with them. Use Keep in Cortex on a file to save a copy that stays.",
  },
};
