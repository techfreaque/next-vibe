export const translations = {
  post: {
    title: "Run Python",
    titleShort: "Python",
    description:
      "Turn your data into spreadsheets, documents, PDFs or charts, and sort or clean it up with Python.",
    aiDescription:
      "Run Python 3 in a sandbox on the user's Cortex files. Use it to create or convert files (Excel .xlsx, Word .docx, PDF, CSV, JSON, charts as PNG) and to clean, filter, join, sort or summarize data. Ready to import: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). No shell, no subprocesses, no threads. No ffmpeg: audio and video are not processed here. There are no system fonts: in Pillow use ImageFont.load_default(size=24), and in reportlab register matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf for Polish, Slovak, Greek or Cyrillic letters. No network and no pip: download data first with fetch-url (saveTo), then read it here. Files: the Cortex appears at its normal paths. Every text file under /documents and /memories is there. Stored files (xlsx, pdf...), /uploads/... and /gens/... paths load when your code names them as a string literal or you list them in files (a folder brings its files). Save results under /documents/ (e.g. /documents/exports/report.xlsx): new or changed files there are saved to the Cortex and returned with a download link. Anything written elsewhere (working directory /work, /tmp) is discarded. Create a new folder first: os.makedirs(\"/documents/exports\", exist_ok=True). In public and incognito chats, and when memory is off, the Cortex is off: pass your own file URLs in files (they appear under /inputs/) and write results to /outputs/. Each call is a fresh interpreter (no state between calls). Calls run one after another, also those you send together: put work whose steps need no look at an earlier result into one script. Limits per run: 120 CPU seconds, 1.5 GB memory, 5 minutes, 50 output files of up to 50 MB. Sleeping or waiting counts toward the 5 minutes. A stopped run saves no files and returns only the end of what it printed: split work that may exceed a limit into several calls that each save an intermediate result under /documents/. stdout and stderr come back (long output is cut in the middle; to read the text of a file, call cortex-read, which returns it in pages), a Python error comes back as error with the traceback. Download links: always show each one as a markdown link [filename](url), never in backticks or a code block. A link opens in the user's own signed-in browser (cookie login) and works there when clicked or opened in a new tab; it is not meant for fetch tools or other sessions.",
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "Running...",
      done: "Done",
    },
    tags: {
      code: "Code",
      files: "Files",
    },
    fields: {
      code: {
        label: "Python code",
        description:
          "Python 3 source. Read and write Cortex files at their paths, save results under /documents/. If a tool returned a task ID, use await-task to wait for it. Keep sleep and polling loops out of the Python run.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "Extra files",
        description:
          "Cortex paths (files or folders) or your own file URLs to load. Paths named in the code load without this.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Run",
      loadingText: "Running...",
    },
    response: {
      ok: { text: "Finished without error" },
      stdout: { content: "Output" },
      stderr: { content: "Errors and warnings" },
      error: { content: "Python error" },
      outputFiles: {
        path: { content: "File" },
        size: { text: "Size" },
        mimeType: { content: "Type" },
        created: { text: "New" },
        downloadUrl: { content: "Download" },
      },
      notes: { content: "Notes" },
      cpuSeconds: { text: "CPU seconds" },
      wallMs: { text: "Duration (ms)" },
      queuePosition: { text: "Place in queue" },
    },
    notes: {
      loaded: "Loaded {{path}}",
      loadedAs: "Loaded {{source}} as {{path}}",
      inputNotFound:
        "{{source}} was not found or is not yours. Check the path with cortex-list.",
      existsNotLoaded:
        "{{path}} exists but was not loaded. List it in files and run the code again.",
      moreFilesNotLoaded:
        "{{count}} more files your code may need were not loaded: a run takes at most {{limit}}. List the ones you need in files.",
      inputNotAllowed: "{{source}} can't be opened in Python.",
      inputTooLarge:
        "{{source}} was not loaded: one run takes at most {{limit}} MB of input. Files listed in files load first, so run again with only what this run needs, in several runs if that is still too much.",
      inputWithoutCortex:
        "{{source}} was not loaded: this chat has no Cortex. Pass your own file URL instead.",
      saveFailed: "{{path}} was not saved: {{reason}}",
      outputSkipped: "{{path}} was not saved (limit: {{limit}}).",
      discarded:
        "Not saved (written outside /documents and /memories): {{paths}}. Write files you want to keep under /documents/.",
      discardedWithoutCortex:
        "Not saved (written outside /outputs): {{paths}}. Write files you want to keep under /outputs/.",
      gap: {
        process:
          "The sandbox cannot start other programs, so a retry fails too. Do this step in Python.",
        mediaProcess:
          "The sandbox has no ffmpeg and cannot start other programs, so a retry fails too. For audio or video use the media tools: {{tools}}.",
        thread:
          "The sandbox cannot start threads, so a retry fails too. Run the work one step after another.",
        font: "The sandbox has no system fonts. In Pillow use ImageFont.load_default(size=24).",
        module:
          "This module is not in the sandbox and pip does not work here. Use a package the tool description names, or put your own code into the script.",
        pdfModule:
          "PDF packages other than pypdf and reportlab are not in the sandbox, and pip does not work here. Read, split or merge PDF files with pypdf and create them with reportlab. The sandbox cannot turn PDF pages into pictures.",
        network:
          "The sandbox has no network, so a retry fails too. Download web data first with fetch-url and saveTo, then read the saved file here.",
        networkWithoutCortex:
          "The sandbox has no network, so a retry fails too. Download web data first with fetch-url and saveTo, pass the link it returns in files, and read it under /inputs/.",
        networkAddress: "Use fetch-url for this address: {{address}}",
      },
    },
    widget: {
      code: "Code",
      output: "Output",
      noOutput: "No output",
      files: "Files",
      download: "Download",
      failed: "Python error",
      stats: "{{cpu}} CPU s, {{ms}} ms",
      queued:
        "Queued: place {{position}} in line. It starts as soon as the sandbox is free.",
    },
    errors: {
      validation: {
        title: "Check the input",
        description: "Pass Python code (up to 100,000 characters)",
      },
      network: { title: "Offline", description: "Can't reach the server" },
      unauthorized: {
        title: "Not logged in",
        description: "Create a free account to run code on your files",
      },
      forbidden: {
        title: "Not allowed",
        description: "You can't run code here",
      },
      notFound: {
        title: "Not found",
        description: "A file you named does not exist",
      },
      server: {
        title: "Server error",
        description: "The sandbox failed. Try again.",
      },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Conflict",
        description: "A file changed while the code ran",
      },
      inputsFailed: "Your files could not be loaded. Try again.",
      printedBeforeStop:
        "The end of what the script printed before the stop:\n{{output}}",
      nothingPrinted:
        "The script had printed nothing before the stop. Print progress in long loops: the next stop then shows how far it got.",
      limitsLine:
        "Limits per run: {{cpuSeconds}} CPU seconds, {{memoryMb}} MB memory, {{wallSeconds}} seconds in total (waiting and sleep count), no network. Each call starts a fresh interpreter: split longer work into several calls that each save their intermediate result under /documents/ and read the previous one.",
      cpuLimit:
        "Stopped: this run used {{used}} CPU seconds, and one run may use {{seconds}}. Python runs here in WebAssembly, about half as fast as on a normal machine. Replace Python loops over bytes or rows with numpy or pandas array operations, or process less data per run. {{limits}}",
      memoryLimit:
        "Stopped: this run used {{used}} MB of memory, and one run may use {{megabytes}} MB. Read only the columns you need, or split the data into parts. {{limits}}",
      wallLimit:
        "Stopped after {{seconds}} seconds. The code waited or ran too long. {{limits}}",
      outputLimit:
        "The run produced more output than the sandbox can return. Write fewer or smaller files.",
      crashed:
        "The Python sandbox stopped unexpectedly. Run again; if it repeats, simplify the code.",
      cancelled: "Stopped: the caller cancelled the run.",
      unavailable:
        "The Python sandbox is not available on this server right now. Try again in a minute.",
    },
    success: {
      title: "Code ran",
      description: "Output and files are below",
    },
  },
};
