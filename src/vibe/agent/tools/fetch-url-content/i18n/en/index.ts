export const translations = {
  category: "Information",
  get: {
    title: "Fetch URL Content",
    titleShort: "Fetch URL",
    description:
      "Read a web page as plain text, or save a file from the web to your documents.",
    aiDescription:
      "Read content as Markdown or download the original file from a known HTTP or HTTPS address via GET (does not accept method, headers, or body). To find a page, use web-search first and pass the result’s URL here. The optional query filters the selected page. To download a data file while signed in (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, up to 50 MB), pass saveTo with a Cortex path such as /documents/data/ (keeps the file name) or /documents/data/shops.csv: the raw file is saved unchanged. Download links: always show each one as a markdown link [filename](url), never in backticks or a code block. A link opens in the user's own signed-in browser (cookie login) and works there when clicked or opened in a new tab; it is not meant for fetch tools or other sessions.",
    form: {
      title: "URL Fetch Parameters",
      description: "Configure the URL to fetch content from",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "The complete URL to read, starting with http:// or https://. A file stored in this chat has a link that starts with /api/: copy it exactly as shown and add no domain to it. Private and local addresses (such as localhost or LAN IPs) are unavailable. For an action in this app, find the tool with tool-help.",
        placeholder: "https://example.com",
      },
      query: {
        title: "Page filter (optional)",
        description:
          "Regex filter applied after fetching url (requires url; to search the web without a URL, use web-search). Only paragraphs matching the pattern are returned, ranked by match count, up to the character limit. Omit to get the full page (middle-truncated if large). Syntax: any JS regex - 'authentication', '(login|signup)', 'class\\s+\\w+'. Invalid regex falls back to literal match.",
        placeholder: "authentication",
      },
      saveTo: {
        title: "Save as file (optional)",
        description:
          "Cortex path to save the raw file to instead of reading it as text, e.g. /documents/data/ or /documents/data/shops.csv. Up to 50 MB. You need to sign in to save files. To read a page without signing in, omit saveTo.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "Saved {{path}} ({{size}} bytes, {{mimeType}}).",
      savedToChat: "Saved the file ({{size}} bytes, {{mimeType}}): {{url}}.",
      processHint: "Process it with {{processor}}.",
      processUrlHint: "Pass this URL to {{processor}} in files.",
    },
    response: {
      message: {
        title: "Message",
        description: "Status message about the fetch operation",
      },
      content: {
        title: "Content",
        description: "The extracted content in markdown format",
      },
      truncated: {
        title: "Truncated",
        description: "Whether the content was truncated due to size",
      },
      truncatedNote: {
        title: "Truncation Note",
        description: "Details about truncation and how to get more content",
      },
      url: {
        title: "View Original",
        description: "The URL that was fetched",
      },
      statusCode: {
        title: "Status Code",
        description: "HTTP status code of the response",
      },
      timeElapsed: {
        title: "Time Elapsed (ms)",
        description: "Time taken to fetch the content in milliseconds",
      },
      savedPath: {
        title: "Saved to",
        description: "Cortex path of the saved file",
      },
      downloadUrl: {
        title: "Download file",
        description: "Link to the saved file",
      },
      savedBytes: {
        title: "Size (bytes)",
        description: "Size of the saved file",
      },
      savedMimeType: {
        title: "File type",
        description: "Content type of the saved file",
      },
    },
    errors: {
      mediaTooLarge:
        "This address is a file ({{mimeType}}) of {{size}} MB, not a page. Files over {{limit}} MB cannot be opened here. Use a shorter clip or a smaller version.",
      saveTo: {
        needsAccount:
          "Saving files needs a free account. Sign up, then ask again.",
        notWritable:
          "Save files under /documents/, for example /documents/data/ or /documents/data/shops.csv.",
        tooLargeMedia:
          "The file is larger than {{limit}} MB, the most that can be saved here. Audio and video up to {{mediaLimit}} MB need no saving: pass this link straight to {{tools}}.",
        tooLarge:
          "The file is larger than {{limit}} MB, the most that can be saved here. The same address will fail again: use a smaller extract or a filtered download link, or download the file yourself from its address.",
        notPublic: "Only public http(s) addresses can be downloaded.",
        robots:
          "The site's robots.txt blocks automated downloads of this file. Use a public source that allows automated access, or attach a copy you’re allowed to share.",
        httpStatus:
          "The site answered HTTP {{status}} for this file. Check the link or use another source.",
        empty:
          "The site returned an empty file. Check the download link or use another source.",
        failed:
          "The file could not be downloaded. Check the link or try again later.",
        storeFailed:
          "The file was downloaded but could not be stored. Try again.",
      },
      ownApiUrl:
        "This URL is an API endpoint of this app. Use {{tool}} to find the tool for the action you want and call it with its listed parameters.",
      ownInstanceUrl:
        "This page belongs to this app and shows account data, so it cannot be fetched like a web page. Find the matching tool with {{tool}} instead (cortex-read for files). Public pages of this app, such as help, docs, pricing and blog, can be fetched by their URL without parameters.",
      privateCortexFile:
        "This link opens a private Cortex file. Use {{tool}} with path {{path}} to read it.",
      privateStorageFile:
        "None of your files is stored at this link, so it cannot be fetched. Never build or guess a file link: copy it exactly from this chat or a tool result. For a Cortex document, give {{reader}} its Cortex path.",
      privateStorageFileNoTools:
        "None of your files is stored at this link, so it cannot be fetched. Never build or guess a file link. Work with what the user shared in this chat.",
      ownStorageFileUnreadable:
        "The file is stored but could not be read right now. Try again in a moment.",
      privateThread:
        "This link opens a chat. Use {{tool}} with its thread ID to read the messages your account can access.",
      validation: {
        title: "Validation Error",
        description: "The URL is invalid or missing",
      },
      internal: {
        title: "Fetch Error",
        description: "An error occurred while fetching the URL",
        // Dedicated key: `title` doubles as the generic errorTypes label, so the
        // detail placeholder lives here instead of leaking into those labels.
        detail: "Fetch Error: {{message}}",
      },
      hostedRestricted:
        "Hosted fetch is limited to public pages. For work you’re authorized to do, open the page in the browser on [your self-hosted instance]({{url}}).",
      hostedBrowserHint:
        "You can try opening the page in the browser on [your self-hosted instance]({{url}}).",
      robotsDisallowed:
        "This site's robots.txt blocks automated retrieval of this URL. Use a public source that allows automated access, or attach a copy you’re allowed to share.",
      robotsUnavailable:
        "The site's robots.txt could not be read, so the page was not requested. Try again later or choose another public source.",
      robotsConnectionReset:
        "The site reset our connection before its robots.txt could be read, so the page was not requested. Sites that turn automated readers away do this, and repeating the request is unlikely to help. Use another public source.",
      directFileOverReadCap:
        "This address is a file larger than {{limit}} MB, too large to read as a page. Reading it again will fail the same way: pass saveTo with a Cortex path to download it (up to {{saveLimit}} MB).",
      directUnsupportedContent:
        "This URL returns a file the page reader cannot extract. Use saveTo with a Cortex path to download it.",
      scraperUnavailable:
        "The service could not fetch this page. Try again later or use another source.",
      target: {
        emptyBody:
          "This URL returned an empty response. Use a link that opens the page you want to read.",
        noContent:
          "This URL returned no content (HTTP 204). Use a link that opens the page you want to read.",
        httpStatus:
          "The site returned HTTP {{status}}. Try another source or retry later.",
        network: {
          timeout:
            "The connection to the site timed out. Try another source or retry later.",
          dns: "No website was found at this address. Don’t guess another one: search for the site, or check the spelling of the link.",
          tls: "A secure connection to the site could not be established. Check the URL or try another source.",
          reset:
            "The site connection was reset. Try another source or retry later.",
        },
        badRequest:
          "The site rejected the request (HTTP 400). Check the link and its parameters.",
        browserVerification:
          "The site blocks automated readers with a verification check, so this page cannot be read. Repeating the request will not help. Use a search result or another public source instead.",
        authenticationRequired:
          "The site requires sign-in (HTTP 401). Repeating the request will not help. Use a public link, a search result or another source instead.",
        accessDenied:
          "The site denied access (HTTP 403). Repeating the request will not help. Use a search result or another public source instead.",
        notFound:
          "The site has no page at this address (HTTP 404). Don’t guess another address: search for the page, or use a link from a search result.",
        methodNotAllowed:
          "The site rejected the GET request (HTTP 405). Use a link that opens the content directly in a browser.",
      },
      notConfigured: {
        title:
          "{{label}} API key not configured. Add {{envKey}}=<your-key> to your .env file. Get your key at {{url}}",
        description: "Set up {{label}} to fetch web pages",
      },
      timeout: {
        title: "Fetch Timeout",
        description: "The URL fetch timed out",
        detail:
          "Fetching {{url}} timed out. The page may be too slow or unavailable.",
      },
    },
    success: {
      title: "Fetch Successful",
      description: "The URL content was fetched successfully",
      detail: "Fetched {{url}}",
      mediaFile:
        "This address is a file ({{mimeType}}), not a page. Pass it to {{tool}} to see or hear what is in it.",
    },
  },
  tags: {
    scraping: "Scraping",
    web: "Web",
    content: "Content",
  },
  cleanup: {
    post: {
      title: "URL Cache Cleanup",
      titleShort: "URL Cache Cleanup",
      description: "Delete stale URL cache files older than 7 days",
      container: {
        title: "Cleanup Results",
        description: "Summary of deleted cache files",
      },
      response: {
        deletedCount: "Deleted Files",
        totalScanned: "Total Scanned",
        retentionDays: "Retention Days",
      },
      success: {
        title: "Cache Cleaned",
        description: "Stale URL cache files have been removed",
      },
    },
    errors: {
      server: {
        title: "Cleanup Error",
        description: "An error occurred while cleaning up the URL cache",
      },
    },
    name: "URL Cache Cleanup",
    description: "Weekly cleanup of stale URL fetch cache files",
  },
};
