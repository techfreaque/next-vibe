export const translations = {
  category: "Information",
  enums: {
    provider: {
      AUTO: "Auto (recommended)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Search the Web",
    titleShort: "Web Search",
    dynamicTitle: "Search: {{query}}",
    description:
      "Search the internet for current information, news, facts, or recent events. Engine hints are on the provider parameter; leave it unset for Auto, which fails over across engines. For controversial or politically loaded questions set diverse to true to merge two independent indexes (Brave and Mojeek).",
    form: {
      title: "Web Search",
      description: "Search the web with your preferred provider",
    },
    submitButton: {
      label: "Search",
      loadingText: "Searching...",
    },
    backButton: {
      label: "Back",
    },
    fields: {
      query: {
        title: "Search Query",
        description:
          "Clear and specific search query. Use keywords rather than questions.",
        placeholder: "Enter your search query...",
      },
      provider: {
        title: "Search Provider",
        description:
          "Search engine. Leave unset for Auto unless the question calls for one. Brave: broad and fresh, best for news, current events and mainstream coverage. Mojeek: fully independent UK index, no personalization, less SEO spam, good for niche or contrarian sources. Yep: large independent Ahrefs crawl, strong recall for specific sites, products and long-tail topics. Kagi: one summarized quick answer. The user's saved engine in settings overrides your pick.",
        options: {
          auto: "Auto (recommended)",
          brave: "Brave Search",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Diverse sources",
        description:
          "Query two independent indexes in parallel (Brave and Mojeek, Yep as fallback), merge and dedupe the results. Use for controversial or politically loaded questions. Costs one search per engine.",
      },
      maxResults: {
        title: "Max Results",
        description: "Number of results to return (1-10). Not for Kagi.",
      },
      includeNews: {
        title: "Include News",
        description: "Include news results for current events. Brave only.",
      },
      freshness: {
        title: "Freshness",
        description: "Filter results by how recent they are. Not for Kagi.",
        options: {
          day: "Past Day",
          week: "Past Week",
          month: "Past Month",
          year: "Past Year",
        },
      },
    },
    response: {
      provider: {
        title: "Provider",
        description: "Which search provider was used",
      },
      output: {
        title: "AI Answer",
        description: "AI-generated summary (Kagi only)",
        merged: "Merged results from {{engines}}.",
        notWaitedFor:
          "No answer yet from {{engines}}, so its results are missing here.",
      },
      results: {
        title: "Results",
        description: "Web search results",
        result: "Result",
        item: {
          title: "Search Result",
          description: "Individual search result",
          url: "URL",
          snippet: "Snippet",
          age: "Age",
          source: "Source",
        },
      },
    },
    widget: {
      aiDefaultLabel: "AI default:",
      switchTo: "Switch to",
      separatorDot: "·",
      via: "via {{provider}}",
      braveBanner: "Your AI searches with another engine",
      kagiBanner: "Your AI searches with another engine",
      useBrave: "Use Brave",
      mojeekBanner: "Your AI searches with another engine",
      yepBanner: "Your AI searches with another engine",
      useMojeek: "Use Mojeek",
      useYep: "Use Yep",
      useKagi: "Use Kagi",
    },
    errors: {
      queryEmpty: {
        title: "Search query is required",
        description: "Please provide a search query",
      },
      queryTooLong: {
        title: "Search query is too long (max {{maxLength}} characters)",
        description: "Query must be 400 characters or less",
      },
      noProvider: {
        title: "No search provider available",
        description:
          "No search API keys are configured. Set up Brave Search or Kagi in your .env file.",
      },
      noProviderAdmin: {
        title:
          "No search provider configured. Add BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY or KAGI_API_KEY to your .env file.",
        description:
          "Brave Search: https://api.search.brave.com/app/keys — Kagi: https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "Web search is not available right now.",
        description:
          "The administrator hasn't configured a search provider yet.",
      },
      providerUnavailable: {
        title: "Search provider not available",
        description:
          "The selected search provider is not configured. Choose a different provider or use auto.",
      },
      timeout: {
        title: "Search request timed out",
        description: "The search took too long to complete",
      },
      searchFailed: {
        title: "Search failed",
        description: "An error occurred while searching",
      },
      validation: {
        title: "Invalid Search",
        description: "Please check your search parameters and try again",
      },
      internal: {
        title: "Something Went Wrong",
        description: "We couldn't complete your search. Please try again",
      },
    },
    success: {
      title: "Search Successful",
      description: "The web search completed successfully",
    },
  },
  tags: {
    search: "Search",
    web: "Web",
    internet: "Internet",
  },
};
