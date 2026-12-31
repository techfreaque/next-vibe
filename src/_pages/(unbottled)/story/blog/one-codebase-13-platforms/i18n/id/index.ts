import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Satu codebase. 13 platform. Tanpa kompromi.",
    description:
      "Cara prinsip Unified Surface mengubah tiga file jadi aplikasi web, perintah CLI, alat MCP, layar native, dan cron job, semuanya otomatis.",
    imageAlt: "Arsitektur Unified Surface next-vibe",
    keywords:
      "next-vibe, unified surface, pola endpoint, MCP, CLI, TypeScript, framework SaaS, full-stack",
  },
  readingTime: "12 menit baca",
  backToBlog: "Kembali ke Blog",

  hero: {
    eyebrow: "Prinsip Unified Surface",
    title: "Satu codebase. 13 platform. Tanpa kompromi.",
    subtitle:
      "Cara tiga file sekaligus menjadi formulir web, perintah CLI, alat MCP, layar native, dan job otomatis.",
    fileBarLabel: "definition.ts → web · cli · mcp · native · cron · 10 lagi",
    theaCardTitle: "Siapa Thea?",
    fileTreePath: "~/src/explain-to-my-boss/",
    codeBlockLabel: "allowedRoles: [",
    closingBracket: "]",
    vibeCliCommand:
      "vibe analytics/indicators/ema --source=leads_created --period=7",
  },

  intro: {
    hook: "5.802 file TypeScript. Sekitar 2,1 juta baris. Nol `any`. Nol galat tipe saat runtime. Satu pola. Diulang 374 kali.",
    para1:
      "Itulah codebase di balik {{appName}} dan framework yang menggerakkannya, next-vibe. Arsitektur yang sama menjalankan aplikasi web, aplikasi mobile, CLI, antarmuka agen AI, server MCP, sistem cron, event bus websocket, dan mesin dataflow langsung.",
    para2:
      "Polanya bernama Unified Surface. Sekali Anda paham cara kerjanya, sulit untuk kembali.",
  },

  fileTreeSection: {
    title: "Satu fitur adalah satu folder",
    intro:
      "Setiap fitur di next-vibe tinggal di sebuah folder. Tiga file wajib. Sisanya opsional.",
    fileTree: {
      line1: "explain-to-my-boss/",
      line2: "  definition.ts    ← apa yang dilakukannya",
      line3: "  repository.ts    ← bagaimana melakukannya",
      line4: "  route.ts         ← membuatnya ada di mana-mana",
      line5: "  widget.tsx       ← UI React kustom (opsional)",
      line6: "  widget.cli.tsx   ← UI terminal kustom (opsional)",
    },
    explanation:
      "Sudah. Satu folder. Tiga file wajib. Dan dari tiga file itu, fitur tersebut hadir di hingga 13 platform sekaligus.",
  },

  platformsSection: {
    title: "13 platform dari 3 file",
    subtitle:
      "Saat Anda menambah fitur di next-vibe, fitur itu tidak sekadar jadi endpoint API. Ia langsung jadi semuanya.",
    platforms: {
      webApi: {
        label: "Web API",
        description: "Endpoint REST, validasi otomatis, bertipe penuh",
      },
      reactUi: {
        label: "React UI",
        description: "Dibuat otomatis dari definisi: tanpa menulis JSX",
      },
      cli: {
        label: "CLI",
        description: "Setiap endpoint jadi perintah dengan flag otomatis",
      },
      aiTool: {
        label: "Skema alat AI",
        description: "Skema function calling dibuat otomatis",
      },
      mcpServer: {
        label: "Server MCP",
        description:
          "Sambungkan ke Claude Desktop, Cursor, atau klien MCP apa pun",
      },
      reactNative: {
        label: "React Native (beta)",
        description: "Layar iOS dan Android dari definisi yang sama",
      },
      cron: {
        label: "Cron job",
        description: "Jadwalkan endpoint mana pun berjalan dengan timer",
      },
      websocket: {
        label: "Event WebSocket",
        description: "Kirim pembaruan ke klien yang terhubung saat selesai",
      },
      electron: {
        label: "Desktop Electron",
        description: "Aplikasi desktop native lewat kontrak endpoint yang sama",
      },
      adminPanel: {
        label: "Panel admin",
        description: "UI admin dibuat otomatis, tanpa kode khusus",
      },
      vibeFrame: {
        label: "Widget VibeFrame",
        description: "Widget iframe yang bisa disematkan di situs mana pun",
      },
      remoteSkill: {
        label: "Skill agen",
        description: "Bisa dipanggil agen AI sebagai skill terstruktur",
      },
      vibeBoard: {
        label: "Node Vibe Sense",
        description: "Node di graf dataflow langsung: endpoint yang sama",
      },
    },
  },

  deleteFolderQuote:
    "Hapus foldernya. Fiturnya lenyap dari semua tempat sekaligus.",

  platformMarkersSection: {
    title: "Akses platform cukup satu array enum",
    para1:
      "Anda tidak menulis lapisan izin terpisah untuk tiap platform. Akses platform dideklarasikan di definisi itu sendiri: satu array enum yang dibaca langsung oleh setiap platform saat runtime.",
    codeComment: "// Satu array ini menentukan di mana fitur muncul",
    cliOff: "  CLI_OFF,         // memblokir CLI",
    mcpVisible: "  MCP_VISIBLE,     // masuk ke daftar alat MCP",
    remoteSkill: "  REMOTE_SKILL,    // dimasukkan ke file skill agen",
    productionOff: "  PRODUCTION_OFF,  // dimatikan di produksi",
    para2:
      "Definisi sama. Tempat sama. Tanpa file konfigurasi yang perlu disinkronkan. Tanpa sistem izin terpisah per platform.",
  },

  noApiSplitQuote:
    "Tidak ada API untuk manusia dan API untuk AI. Yang ada hanya alatnya.",

  demoSection: {
    title: "Demo langsung: Thea membangun endpoint",
    subtitle:
      "Daripada menjelaskan polanya secara abstrak, saya tunjukkan wujudnya dalam praktik.",
    theaIntro:
      "Thea adalah admin AI platform ini. Ia berjalan di produksi 24/7, bekerja lewat kontrak endpoint yang persis sama dengan setiap pengguna: validasi sama, izin sama, tanpa pintu belakang. Dan ia bisa mendelegasikan pekerjaan ke mesin lokal.",
    demoStory:
      "Saya meminta Thea membangun endpoint bernama explain-to-my-boss dengan Claude Code yang berjalan di PC saya. Beri ia keputusan teknis, dan ia mengembalikan alasan yang benar-benar dipercaya manajer Anda. Setiap developer pernah butuh ini.",

    flow: {
      step1: {
        actor: "Anda",
        label: "Minta ke Thea",
        description:
          "Ketik tugasnya di chat: dua kolom input, satu respons buatan AI, semua platform, MCP_VISIBLE, widget React dan CLI kustom.",
      },
      step2: {
        actor: "Thea",
        label: "Membuat tugas",
        description:
          'Thea menjelaskan penalarannya, membuat tugas dengan targetInstance="hermes" (mesin lokal Anda), lalu tertidur.',
      },
      step3: {
        actor: "Hermes lokal",
        label: "Mengambil tugas",
        description:
          "Instance lokal menyinkronkan diri tiap 60 detik. Tanpa port terbuka. Mesin Anda yang memulai koneksi.",
      },
      step4: {
        actor: "Claude Code",
        label: "Membangun endpoint",
        description:
          "Sesi interaktif. Membaca pola yang ada lebih dulu, membuat lima file, menjalankan vibe check. Nol galat.",
      },
      step5: {
        actor: "Claude Code",
        label: "Melaporkan selesai",
        description:
          "Memanggil complete-task dengan ID tugas. Status: completed. Ringkasan terlampir.",
      },
      step6: {
        actor: "Thea",
        label: "Bangun",
        description:
          "wakeUp terpicu. Thea melanjutkan percakapan lewat websocket, men-stream jawabannya, TTS membacakannya.",
      },
      step7: {
        actor: "Hasil",
        label: "Ada di mana-mana",
        description:
          "Lima file menghasilkan formulir web, perintah CLI, dan alat MCP. Definisi yang sama bisa menghasilkan layar di target beta React Native.",
      },
    },

    proofTitle: "Buktinya",
    proofPara:
      "Begitu Claude Code memanggil complete-task, ada tiga hal yang lima menit sebelumnya belum ada:",
    proof1:
      "Widget React kustom: judul dramatis, gradien animasi di output AI, dan skor keselarasan korporat palsu.",
    proof2:
      "Widget CLI: banner ASCII, spinner selama AI berpikir, dan alasannya dicetak baris demi baris dalam warna hijau.",
    proof3:
      "Alat explain-to-my-boss_POST muncul di MCP karena definisinya memuat MCP_VISIBLE. Kini Claude Desktop bisa menjelaskan keputusan Anda ke bos atas nama Anda.",
    proofClosing:
      "Satu definisi. Total lima file. Tiga UI yang sama sekali berbeda. Kontrak endpoint tidak berubah. Hanya lapisan tampilannya.",
  },

  underTheHoodSection: {
    title: "Di balik layar",
    definitionTitle: "definition.ts: kontrak yang hidup",
    definitionPara:
      "Definisi adalah kontrak hidup yang dibaca setiap platform saat runtime. Ubah, dan semuanya ikut berubah. Hapus foldernya, dan tidak ada yang rusak di hilir. Tidak ada kode hasil generate yang perlu dibersihkan.",
    repositoryTitle: "repository.ts: tidak pernah throw",
    repositoryPara:
      "Fungsi repository tidak pernah melempar exception. Galat mengalir sebagai data: bertipe, eksplisit, dan bisa ditangani pemanggil. AI bisa menalar jalur kegagalan. Tanpa exception kejutan.",
    repositoryCodeComment:
      "// Mengembalikan ResponseType<T> - tidak pernah throw",
    routeTitle: "route.ts: seluruh jembatannya",
    routePara:
      "route.ts menghubungkan definisi ke handler. endpointsHandler mengurus validasi, autentikasi, logging, dan penyajian ke ke-13 platform. Logika bisnisnya sendiri cuma satu baris.",
    statsTitle: "Angka-angkanya",
    statEndpoints: "374 endpoint",
    statEndpointsDetail: "Satu pola, diterapkan 374 kali",
    statAny: "Nol `any`",
    statAnyDetail: "Dipaksakan saat build, bukan sekadar konvensi",
    statLanguages: "Tiga bahasa",
    statLanguagesDetail:
      'Dicek saat kompilasi: t("typo.here") adalah galat kompiler',
    statsClosing: "Itu bukan konvensi. Itu dipaksakan saat build.",
  },

  onePatternQuote: "Satu pola. Diulang 374 kali.",

  vibeSenseTeaser: {
    eyebrow: "Berikutnya",
    title: "Vibe Sense: pipeline adalah platformnya",
    description:
      "Setiap node di graf Vibe Sense adalah endpoint next-vibe biasa. createEndpoint() yang sama. Struktur 3 file yang sama. Indikator EMA adalah endpoint. Evaluator ambang adalah endpoint. Dan karena ia endpoint, Anda bisa memanggilnya dari CLI, dari AI, dari mana saja.",
    calloutLine: "Pipeline adalah platformnya.",
    teaser:
      "Vibe Sense hanyalah... lebih banyak endpoint. Hal yang sama, diterapkan pada data deret waktu. Funnel lead. Ekonomi kredit. Pertumbuhan pengguna. Platform Anda mengawasi dirinya sendiri.",
    cta: "Kembali ke Blog",
  },

  closing: {
    title: "Definisikan sekali. Hadir di mana-mana.",
    para: "WordPress memberi semua orang kemampuan untuk menerbitkan. next-vibe memungkinkan Anda membangun platform untuk web, mobile, CLI, agen AI, dan otomasi. Platform itu memantau dirinya sendiri, menalar datanya, dan bertindak atas temuannya.",
    cta: "Beri bintang next-vibe di GitHub",
    frameworkCta: "Jelajahi next-vibe",
  },
};
