import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Host Chat AI Sendiri dengan ChatGPT, Claude, dan Gemini",
    description:
      "Pakai ChatGPT, Claude, atau Gemini di chat AI sendiri, untuk subagen dan tugas terjadwal. Hubungkan {{appName}} untuk memakai model tanpa sensor.",
    category: "Self-Host",
    imageAlt: "Self-host {{appName}} di perangkat Anda sendiri",
    keywords:
      "self-host, chat AI self-hosted, next-vibe, {{appName}}, open source, AI privat, AI lokal, AI tanpa sensor, akuntansi self-hosted, ERP open source, CRM self-hosted",
  },
  hero: {
    badge: "Gratis dan open source",
    title: "Langganan AI Anda.",
    titleHighlight: "Chat milik Anda.",
    subtitle:
      "Jalankan aplikasi chat AI sendiri dan hubungkan akun {{appName}} untuk memakai model tanpa sensor. Pakai Codex (ChatGPT), Claude Code (Claude), atau Gemini (Google) dengan akun yang sudah Anda punya untuk chat, subagen, dan tugas terjadwal tanpa biaya tambahan per token selama tercakup dalam langganan.",
    ctaStart: "Unduh installer",
    ctaGithub: "Lihat di GitHub",
  },
  subscriptions: {
    heroCta: "Lihat model untuk tiap akun",
    title: "Pilih akun yang sudah Anda punya",
    intro:
      "Aplikasi menjalankan CLI di komputer Anda. Model dan kuota berasal dari penyedia akun yang Anda gunakan untuk masuk.",
    table: {
      account: "Akun",
      models: "Model dan CLI",
      work: "Kegunaan",
      activities: "Chat, subagen, coding, dan tugas terjadwal",
      rows: {
        chatgpt: {
          account: "Paket ChatGPT",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Paket Claude",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Akun Google",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Hubungkan akun lewat terminal",
      steps: {
        login: {
          title: "Masuk di komputer host",
          body: "Pasang CLI dan masuk sebagai pengguna sistem yang menjalankan aplikasi. Pakai `codex login` untuk ChatGPT, masuk lewat Claude Code untuk Claude, atau jalankan `agy acp --login` untuk Google.",
        },
        wizard: {
          title: "Selesaikan penyiapan",
          body: "Asisten penyiapan memeriksa apakah Claude Code terpasang. Asisten tidak memeriksa status masuk di CLI mana pun. Kalau hanya memakai model CLI, lewati langkah akun dan kunci API.",
        },
        pick: {
          title: "Pilih model di chat",
          body: "Buka chat privat sebagai admin, lalu pilih model Codex, Claude Code, atau Gemini di Antigravity.",
        },
      },
      cta: "Unduh dan siapkan aplikasi",
    },
    usage: {
      title: "Lihat pemakaian di bawah jawaban",
      body: "Di bawah jawaban, pemilik bisa melihat sumber, biaya pemakaian (0 dolar AS untuk langganan), dan perubahan kuota mingguan jika bisa diukur.",
      alt: "Rincian pemakaian langganan Codex di bawah jawaban. Biayanya 0 dolar AS.",
      caption:
        "Tangkapan layar Atlas saat rekaman jawaban Codex diputar ulang di chat.",
      pacing:
        "Atur laju pemakaian dan sisihkan cadangan untuk tiap langganan. Kuota yang tersisa masih bisa dipakai hingga kuota diperbarui.",
    },
    limits:
      "Model ini memerlukan akun admin. Ketentuan dan kuota penyedia berlaku. Kami menguji langsung Claude Code, Codex, dan Gemini di Antigravity. OpenCode dan Claude di Antigravity diuji dengan rekaman.",
  },
  subscriptionGuide: {
    meta: {
      title: "Pakai ChatGPT, Claude, atau Gemini di Chat Sendiri",
      description:
        "Hubungkan langganan ChatGPT atau Claude, atau akun Google, ke chat AI sendiri. Lihat cara masuk lewat CLI, aturan kuota, dan akses model.",
    },
    title: "Pakai langganan AI di chat sendiri",
    intro:
      "Sudah punya akun ChatGPT, Claude, atau Google? Masuk lewat CLI yang sesuai, lalu pilih modelnya di server sendiri.",
    link: "Baca panduan penyiapan langganan",
    cta: "Bandingkan akun dan siapkan chat",
    faqTitle: "Cara memakai langganan Anda",
    framework: "Lihat cara kerja loop agen",
    faq: {
      chatgpt: {
        q: "Bisakah saya memakai paket ChatGPT di chat sendiri?",
        a: "Bisa. Pasang Codex CLI di komputer yang menjalankan aplikasi. Jalankan `codex login`, masuk ke ChatGPT, lalu pilih model Codex di chat privat sebagai admin.",
      },
      claude: {
        q: "Bagaimana cara memakai langganan Claude?",
        a: "Pasang Claude Code di komputer host dan masuk ke akun. Asisten penyiapan memeriksa apakah Claude Code terpasang. Setelah penyiapan, pilih model Claude Code di pemilih model.",
      },
      gemini: {
        q: "Bagaimana cara memakai Gemini dengan akun Google?",
        a: "Pasang CLI Antigravity di komputer host dan jalankan `agy acp --login`. Masuk dengan akun Google, lalu pilih Gemini di Antigravity dari pemilih model.",
      },
      charges: {
        q: "Apakah saya harus bayar token lagi?",
        a: "Pemakaian dihitung ke dalam kuota penyedia. Saldo lokal pemilik tidak berkurang dan biaya 0 dolar AS tercantum di bawah jawaban. Perubahan kuota mingguan juga muncul jika bisa diukur.",
      },
      access: {
        q: "Bisakah pengguna lain memakai model ini?",
        a: "Pemilih model dan eksekusi chat mewajibkan akun admin untuk model ini. Kebijakan pemakaian menyimpan izin per pengguna. Untuk model ini, akun admin tetap diperlukan meski sudah punya izin.",
      },
      models: {
        q: "Apakah model tanpa sensor tersedia di aplikasi yang sama?",
        a: "Ya. Hubungkan akun {{appName}} dan pilih model tanpa sensor dari katalog. Codex, Claude, dan Gemini tetap mengikuti perilaku model dan ketentuan penyedianya masing-masing.",
      },
    },
  },
  diagram: {
    link: "Satu kali masuk",
    instance: {
      label: "Berjalan di perangkat Anda",
      title: "Instance Anda",
      points: {
        chats: "Chat, pembukuan, dan pelanggan di Postgres Anda sendiri",
        files: "Unggahan dan media yang dihasilkan di disk Anda",
        tools: "Thea, cron job, dan semua tool AI",
        admin: "Admin Anda, aturan Anda.",
      },
    },
    account: {
      label: "Berjalan di {{appName}}",
      title: "Akun Anda",
      points: {
        models: "{{modelCount}} model, ditagih ke kredit Anda",
        keys: "Nol kunci penyedia",
      },
    },
  },
  suite: {
    eyebrow: "Yang Anda instal",
    title: "Jauh lebih dari aplikasi chat.",
    intro:
      "Satu codebase. Satu database. Satu admin. Setiap modul ada dalam instalasi yang sama.",
    link: "Lihat paket bisnis lengkapnya",
    cards: {
      ai: {
        title: "Chat AI",
        body: "{{modelCount}} model, memori, pencarian web, dan chat incognito. Gambar, video, musik, dan suara.",
      },
      agents: {
        title: "Agent yang benar-benar bekerja",
        body: "Thea, agent bawaan, menjalankan tugas sesuai jadwal dan memakai SSH, browser, dan email Anda sebagai tool.",
      },
      books: {
        title: "Akuntansi dan ERP",
        body: "Buku besar berpasangan, faktur, tagihan, pembelian, inventaris, dan point of sale.",
      },
      customers: {
        title: "Pelanggan",
        body: "CRM dengan impor CSV, newsletter dengan double opt-in, satu kotak masuk untuk email, SMS, Telegram, dan WhatsApp.",
      },
      payments: {
        title: "Pembayaran",
        body: "Checkout Stripe dan kripto untuk paket langganan, dengan webhook dan refund.",
      },
      build: {
        title: "Fitur Anda sendiri",
        body: "Satu file definisi menjadi halaman web, perintah CLI, tool MCP, dan tool AI.",
      },
    },
  },
  start: {
    eyebrow: "Untuk developer",
    title: "Lebih suka terminal?",
    intro:
      "Clone, instal, jalankan. Tiga perintah, lalu browser mengambil alih. Tidak ada file konfigurasi yang perlu diedit.",
    terminal: {
      eyebrow: "Di terminal",
      title: "Jalankan instance Anda",
      copyAll: "Salin semua",
      copy: "Salin",
      copied: "Tersalin",
      rows: {
        clone: "Ambil kodenya",
        install: "Buka folder next-vibe di terminal, lalu instal",
        dev: "Jalankan. Database dan data awal disiapkan otomatis.",
      },
      facts: {
        docker: "Tanpa Docker",
        postgres: "Tanpa instal Postgres",
        config: "Tanpa edit .env",
      },
    },
    prereqs: {
      summary: "Perangkat baru? Instal git dan Bun dulu",
      body: "Sekali per perangkat. Anda butuh git dan Bun 1.4. Pilih sistem Anda.",
      newTerminal:
        "Lalu buka terminal baru, agar git dan bun ada di PATH Anda.",
    },
    browser: {
      eyebrow: "Di browser",
      title: "Wizard penyiapan mengurus sisanya",
      recommended: "Disarankan",
      steps: {
        open: {
          title: "Buka {{url}}",
          body: 'Instance baru otomatis membuka wizard penyiapan. Klik "Start setup".',
        },
        admin: {
          title: "Buat login admin Anda",
          body: "Email Anda, kata sandi Anda. Ini menggantikan default bawaan. Kunci keamanan sudah dibuat.",
        },
        ai: {
          title: "Pakai akun AI yang sudah ada",
          body: "Untuk langganan lewat CLI, masuk di komputer host dan lewati langkah ini. Untuk memakai katalog {{appName}}, masuk ke akun Anda di sini.",
        },
        extras: {
          title: "Tambahan, saat dibutuhkan",
          body: "Email, pembayaran Stripe, penyimpanan S3. Semuanya opsional. Lewati dan kembali nanti.",
        },
      },
      done: "Selesaikan penyiapan. Mulai chat.",
    },
  },
  ai: {
    eyebrow: "Hubungkan AI",
    title: "Hubungkan penyedia AI lain",
    intro:
      "Hubungkan akun {{appName}} untuk mengakses katalog, termasuk model tanpa sensor, atau gunakan kunci API sendiri.",
    account: {
      badge: "Disarankan",
      title: "Akun {{appName}} Anda",
      body: "Masuk sekali di wizard penyiapan. Setiap chat berjalan di instance Anda, setiap panggilan model berjalan di {{appName}} dan ditagih ke kredit Anda.",
      points: {
        models: {
          title: "{{modelCount}} model",
          body: "Arus utama, terbuka, dan tanpa sensor. Jajaran yang sama dengan {{appName}}.",
        },
        local: {
          title: "Riwayat tetap lokal",
          body: "Thread disimpan di database Anda. Hanya panggilan model yang lewat {{appName}}. Sinkronisasi thread mati kecuali Anda menyalakannya.",
        },
        sync: {
          title: "Setelan Anda ikut ke mana pun",
          body: "Memori, dokumen, skill, dan favorit tersinkron secara default. Masing-masing satu tombol.",
        },
        paid: {
          title: "Pembelian apa pun membukanya",
          body: "Langganan atau paket kredit apa pun. Hingga tiga instance per akun.",
        },
      },
      cta: "Buat akun {{appName}} Anda",
      pricing: "Lihat paket",
    },
    keys: {
      title: "Kunci penyedia Anda sendiri",
      body: "Tanpa akun {{appName}}. Tempel kunci di langkah yang sama dan bayar langsung ke penyedia.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Dapatkan kunci OpenRouter",
    },
  },
  own: {
    eyebrow: "Server Anda, aturan Anda",
    title: "Kuasai stack-nya. Kuasai filternya.",
    subtitle:
      "Postgres Anda, file Anda, log Anda. Anda memilih modelnya dan seberapa banyak filter di antara Anda dan model.",
    cards: {
      api: {
        title: "API Anda juga",
        body: "Setiap modul adalah perintah CLI dan tool MCP di instance Anda. Buat skrip atau arahkan agent Anda ke sana.",
      },
      filter: {
        title: "Tingkat filter Anda",
        body: "Model arus utama, terbuka, atau tanpa sensor. Anda yang menentukan per skill dan per thread. Tidak ada tim kebijakan yang ikut campur.",
      },
      code: {
        title: "Kode terbuka, tanpa lock-in",
        body: "Codebase yang sama dengan {{appName}}, publik di GitHub. Baca, ubah, fork.",
      },
    },
  },
  server: {
    eyebrow: "Go live",
    title: "Pasang di server.",
    intro: "Clone dan instal yang sama. Lalu build produksi, bukan dev server.",
    terminalTitle: "Di server Anda",
    rows: {
      start: "Start pertama: build produksi",
      update: "Setelah menarik perubahan: update tanpa downtime",
    },
    points: {
      proxy: "Arahkan Caddy atau nginx ke port 3000 untuk HTTPS.",
      env: "Wizard penyiapan yang sama saat kunjungan pertama. Lebih suka env var? Atur di deployment Anda lalu restart.",
      connect:
        "Hubungkan akun {{appName}} Anda dari server, persis seperti di laptop.",
      db: "Postgres tertanam (PGlite) secara default. Arahkan DATABASE_URL ke Postgres Anda sendiri untuk produksi.",
    },
  },
  developers: {
    title: "Ingin membangun di atasnya?",
    body: "Setiap modul adalah TypeScript biasa di repo. Fork, kembangkan, atau tulis sendiri.",
    cta: "Lihat cara kerja next-vibe",
  },
  help: {
    title: "Buntu, atau menjalankannya untuk tim?",
    description:
      "Bantuan penyiapan, instalasi tim, integrasi kustom. Setiap pesan dibaca manusia.",
  },
};
