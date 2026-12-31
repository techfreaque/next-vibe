import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Framework AI Tanpa Sensor: API, MCP, Self-Host | next-vibe",
    description:
      "Stack AI tanpa sensor untuk self-host: satu API kompatibel OpenAI dan Anthropic, server MCP bawaan, dan endpoint TypeScript untuk web, CLI, mobile, dan AI.",
    category: "Developer",
    imageAlt: "unbottled.ai untuk developer: API, MCP dan self-hosting",
    keywords:
      "API AI tanpa sensor, API kompatibel OpenAI, API kompatibel Anthropic, API model abliterated, API UncensoredLM, server MCP, AI self-hosted, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source sejak 2023",
    title: "Satu definition.ts.",
    titleAccent: "Semua tampilan.",
    subtitle:
      "next-vibe adalah framework TypeScript di balik {{appName}}. Bagikan kolom, validasi, dan izin di web, CLI, MCP, dan AI. Tulis logika bisnis di handler.",
    stats: {
      endpoints: "endpoint bertipe di seluruh repo",
      languages: "bahasa bawaan",
    },
    ctaSource: "Lihat endpoint",
    ctaGithub: "Clone di GitHub",
    ctaApi: "Pakai API hosted kami",
    meta: "MIT + GPL-3.0 untuk inti framework. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "mendaftarkannya di {{count}} tampilan",
      native: "Layar Expo, beta",
      more: "Plus:",
    },
  },
  modules: {
    eyebrow: "Dibangun di atasnya",
    title: "Produk utuh, pola yang sama.",
    intro:
      "Akuntansi, faktur, CRM, dan pesan mengikuti pola yang sama dengan formulir kontak di atas. Setiap endpoint menjadi perintah CLI, tool MCP, dan tool AI, kecuali definisinya menonaktifkannya. Buka folder mana saja: definition, repository, route.",
    source: "Jelajahi modulnya di GitHub",
    items: {
      accounting: "Akuntansi berpasangan",
      documents: "Faktur, tagihan, penawaran",
      purchasing: "Pembelian",
      pos: "Kasir (POS)",
      inventory: "Inventaris",
      crm: "CRM dan prospek",
      newsletter: "Newsletter",
      messaging: "Kotak masuk dan pesan",
    },
    total: "dari {{total}} endpoint ada di {{count}} modul bisnis ini",
  },
  quickstart: {
    eyebrow: "API hosted",
    title: "{{modelCount}} model chat publik di API",
    intro:
      "Model mainstream dan tanpa sensor lewat satu API. API ini mendukung OpenAI Chat Completions dan Responses, serta Anthropic Messages. Kode Anda cukup diubah di tiga tempat: base URL, key, dan model id.",
    step1: {
      title: "Pilih paket dan buat key",
      description:
        "API tersedia di paket apa pun mulai {{subPrice}} per bulan. Lalu buka API keys, beri nama key, dan salin. Key hanya ditampilkan sekali.",
      catalog:
        "Pemilih model di aplikasi juga memuat pilihan di luar katalog API ini.",
      ctaPlans: "Lihat paket",
      ctaKeys: "Buka API keys",
    },
    step2: {
      title: "Arahkan klien Anda ke kami",
      description:
        "Klien OpenAI memakai URL pertama. Claude Code dan SDK Anthropic memakai URL kedua.",
      baseUrl: "Base URL OpenAI",
      baseUrlNote:
        "Locale apa pun bisa dipakai di path. Locale hanya mengubah bahasa pesan error.",
      anthropicBaseUrl: "Base URL Anthropic",
      anthropicNote:
        "Tanpa `/v1` di akhir: klien Anthropic menambahkan `/v1/messages` sendiri.",
    },
    step3: {
      title: "Kirim request",
      description:
        "Masukkan key Anda dan jalankan. `{{model}}` adalah satu model id. `GET /v1/models` menampilkan semua id yang bisa dipanggil key Anda.",
    },
    agents: {
      title: "Coding agent langsung jalan",
      link: "Setup coding agent",
    },
    reference: "Referensi API lengkap",
  },
  pricing: {
    title: "Berapa biayanya",
    unlockPlan: "Terbuka dengan paket apa pun, mulai {{subPrice}} per bulan",
    unlockGrant:
      "Atau dengan kredit yang kami tambahkan ke akunmu, misalnya sebagai tester",
    never:
      "Bukan tier gratis. Tanpa paket atau kredit dari tim, `/v1` menjawab 402 `paid_plan_required`.",
    bill: "Biaya provider ditambah markup kami, ditagih dalam kredit per panggilan. `GET /v1/models` menampilkan harga setiap model.",
    topup:
      "Butuh lebih? Pelanggan bisa isi ulang dengan paket kredit mulai {{packPrice}}. Kredit paket tidak pernah kedaluwarsa.",
    facts: {
      credit: "1 kredit = {{creditValue}}",
      rate: "Tanpa batas rate tetap (ditagih per request)",
      keys: "Hingga {{maxKeys}} key per akun",
      preflight: "Kredit kurang: 402 sebelum apa pun dijalankan",
    },
  },
  uncensored: {
    title: "Dua jenis tanpa sensor. Keduanya ada di API.",
    intro:
      "Kebanyakan AI tanpa sensor adalah model mainstream yang penolakannya dipotong atau dilatih ulang. Kami menjalankannya, plus satu model yang sejak awal dilatih dengan cara berbeda. Pilih per request lewat model id.",
    abliterated: {
      label: "Abliterated dan fine-tuned",
      title: "Model mainstream yang berhenti mengelak",
      body: "Penolakan dipotong dari bobot model atau dilatih ulang. Pengetahuan sama, jawaban lugas.",
    },
    worldview: {
      label: "Benar-benar tanpa sensor",
      title: "Model dengan pandangan dunianya sendiri",
      body: "{{model}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menghasilkan model dengan opini politik yang berlawanan.",
    },
    more: "+{{count}} lainnya",
    consent:
      "Konfirmasi usia 18+ sekali di halaman API keys. Sebelum itu, model tanpa sensor menjawab 403 `uncensored_consent_required`, dan tidak ada biaya.",
    allModels: "Semua model tanpa sensor",
    titleOne: "Model tanpa sensor dengan key yang sama.",
  },
  agentSubscriptions: {
    title: "Jalankan agen dengan langganan Anda",
    intro:
      "Di server sendiri, loop agen next-vibe menjalankan Claude Code, Codex CLI, dan Gemini di Antigravity untuk chat dan subagen lewat akun Anda.",
    cta: "Siapkan langganan di server Anda",
  },
  mcp: {
    title: "Endpoint sebagai alat untuk agen coding",
    intro:
      "`bun i` menulis konfigurasi MCP untuk Claude Code, Cursor, VS Code, OpenCode, dan Codex. Buka repo di agent Anda, tool-nya sudah tersedia.",
    points: {
      stdio: "MCP lewat stdio. Tanpa server tambahan, tanpa port.",
      roles:
        "Role dan validasi sama dengan UI web. Model hanya menjangkau yang diizinkan role Anda.",
      connect:
        "Hubungkan instalasi ke akun {{appName}} Anda, dan agent-nya berjalan di model kami.",
      help: "Setiap perintah mendokumentasikan dirinya: `vibe <command> --help`.",
    },
    configNote:
      "Entri `atlas` yang ditulis `bun i`, versi ringkas. File aslinya juga punya server `hermes` dan memakai path clone Anda.",
  },
  selfHost: {
    eyebrow: "Jalankan sendiri",
    title: "Tiga perintah. Tanpa Docker.",
    intro:
      "Seluruh platform di balik {{appName}}, di mesin Anda. Clone, install, start. Setup selesai di browser.",
    terminal: "Terminal",
    db: "Postgres tertanam (PGlite) secara default. Arahkan `DATABASE_URL` ke Postgres Anda sendiri saat kebutuhan bertambah.",
    guide: "Panduan lengkap self-hosting",
  },
  framework: {
    eyebrow: "Cara kerjanya",
    title: "Ikuti satu endpoint.",
    intro:
      "Formulir kontak {{appName}}, diringkas tapi asli. Tiga file, lalu langsung jalan di semua tampilan.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "Tool AI",
      cron: "Cron",
    },
    source: "Kode sumber lengkap di GitHub",
    moreSurfaces: {
      webApi: "REST API",
      websocket: "Event WebSocket",
      adminPanel: "Panel admin",
      vibeFrame: "Widget yang bisa disematkan",
    },
    surfaces: {
      web: {
        title: "UI web",
        body: "Formulir di bagian bawah halaman ini. Field, validasi, dan notifikasi sukses berasal dari definisi.",
      },
      cli: {
        title: "Perintah CLI",
        body: "`vibe contact-form`, satu flag per field, teks bantuan bawaan.",
      },
      mcp: {
        title: "Tool MCP",
        body: "Agent menjangkaunya lewat `vibe mcp` melalui tool `execute-tool`. Skema input langsung dari Zod.",
      },
      ai: {
        title: "Tool AI",
        body: "Model bisa memanggilnya. `requiresConfirmation` membuat pengguna menyetujui dulu.",
      },
      native: {
        title: "Layar native",
        body: "Aplikasi Expo merender widget yang sama dengan input native. Beta.",
      },
      cron: {
        title: "Cron job",
        body: "Endpoint apa pun bisa berjalan terjadwal. Handler yang sama, tanpa jalur kode kedua.",
      },
    },
    maturity: {
      stable: {
        title: "Di produksi",
        body: "{{appName}} memakai TanStack Start untuk pengembangan lokal dan Next.js untuk produksi. Web, perintah CLI, MCP, alat AI, tugas terjadwal, fitur real-time, dan pembayaran memakai basis kode yang sama.",
      },
      beta: {
        title: "Beta",
        body: "Layar React Native, sinkronisasi antarinstans, dan skill jarak jauh masih dalam versi beta.",
      },
      fork: {
        title: "Jadikan kode ini milikmu",
        body: "Buat fork next-vibe dan ubah kode sesuai kebutuhanmu. Pembaruan framework datang sebagai commit Git. Kamu yang memilih commit mana yang masuk ke fork-mu.",
        link: "Perbarui fork-mu",
      },
      title: "Mana yang stabil, mana yang belum",
    },
    steps: {
      define: {
        title: "Definisikan sekali",
        body: "Field, schema Zod, role, error, dan contoh ada di `definition.ts`. Semua tampilan membaca file ini.",
      },
      implement: {
        title: "Tulis logikanya",
        body: "TypeScript biasa dalam dua file. Repository memegang logika, `route.ts` menghubungkannya ke definisi.",
        points: {
          types: "Tipe input dan output berasal dari definisi.",
          noThrow:
            "Tanpa `throw`: setiap jalur mengembalikan `success()` atau `fail()`.",
          db: "Query lewat Drizzle ke tabel di `db.ts`.",
          route:
            "`route.ts` memetakan tiap metode HTTP ke satu handler. Itu saja.",
        },
      },
      call: {
        title: "Panggil dari mana saja",
        body: "`vibe gen` mendaftarkannya. Handler, validasi, dan role yang sama di semua tampilan.",
      },
      add: {
        title: "Tambahkan fitur sendiri",
        body: "Satu fitur, satu folder. Tambahkan folder, jalankan `vibe gen`, dan fiturnya muncul di semua tampilan. Hapus foldernya, dan fitur itu hilang dari semuanya sekaligus.",
      },
    },
    webLive: {
      open: "Buka formulir kontak langsung",
      widget:
        "File widget.tsx yang sama merender formulir ini di web, di aplikasi native, serta di antarmuka CLI, MCP, dan AI.",
      badge: "Live",
      body: "Dirender langsung dari definisi. Kirim, dan pesannya sampai ke tim kami.",
    },
  },
  faq: {
    title: "Pertanyaan umum",
    free: {
      q: "Apakah ada tier API gratis?",
      a: "Tidak. API terbuka dengan paket apa pun, mulai {{subPrice}} per bulan, atau dengan kredit yang diberikan tim kami. Jatah chat gratis tidak membukanya.",
    },
    sdks: {
      q: "SDK dan tool apa saja yang bisa dipakai?",
      a: "SDK resmi OpenAI dan Anthropic, library apa pun yang kompatibel OpenAI, dan coding agent seperti Claude Code, Codex CLI, OpenCode, Aider, Cline, dan Continue. Cukup ganti base URL dan key.",
    },
    uncensored: {
      q: "Bisakah saya memanggil model tanpa sensor lewat API?",
      a: "Bisa. Konfirmasi sekali di halaman API keys bahwa Anda berusia 18 tahun atau lebih, lalu panggil seperti model lain. Model abliterated dan UncensoredLM memakai endpoint yang sama.",
    },
    media: {
      q: "Gambar, suara, video, dan musik juga?",
      a: "Key yang sama. `/v1/images`, `/v1/audio`, `/v1/videos`, dan `/v1/music` mengikuti format OpenAI bila ada. Referensi API mencakup semua endpoint.",
    },
    limits: {
      q: "Berapa batas rate-nya?",
      a: "Tidak ada rate limit tetap. Setiap request ditagih dari kredit Anda. Pembatas burst dan stream paralel mencegah penyalahgunaan. Error 429 dari provider diteruskan ke Anda dengan header `Retry-After`. Berencana memakai volume sangat besar? Gunakan formulir kontak di bawah.",
    },
    selfHost: {
      q: "Apakah self-hosting gratis?",
      a: "Ya. Kodenya open source: MIT, dengan GPL-3.0 untuk inti framework. Bawa key provider Anda sendiri, atau hubungkan instalasi ke akun {{appName}} Anda dan bayar sesuai pemakaian.",
    },
    eyebrow: "FAQ",
  },
  code: {
    copy: "Salin",
    copied: "Tersalin",
    wrap: "Bungkus baris",
    anthropic: "Anthropic",
    show: "Lihat kode: {{name}}",
  },
  finalCta: {
    title: "Mulai dari satu endpoint.",
    subtitle:
      "Clone repo-nya, tambahkan folder, jalankan `vibe gen`. Atau lewati setup dan panggil API hosted dengan satu key.",
  },
};
