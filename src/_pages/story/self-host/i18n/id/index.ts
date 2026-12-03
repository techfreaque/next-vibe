import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Self-host {{appName}}: AI, Akuntansi & CRM di Server Anda",
    description:
      "Self-host {{appName}}: git clone, bun i, vibe dev. Semua {{modelCount}} model AI lewat akun Anda, plus akuntansi, CRM, dan newsletter. Data tetap di DB Anda.",
    category: "Self-Host",
    imageAlt: "Self-host {{appName}} di perangkat Anda sendiri",
    keywords:
      "self-host, chat AI self-hosted, next-vibe, {{appName}}, open source, AI privat, AI lokal, AI tanpa sensor, akuntansi self-hosted, ERP open source, CRM self-hosted",
  },
  hero: {
    badge: "Gratis dan open source",
    title: "Server Anda.",
    titleHighlight: "AI Anda. Bisnis Anda.",
    subtitle:
      "Jalankan {{appName}} di perangkat Anda sendiri. Masuk dengan akun {{appName}} Anda dan semua {{modelCount}} model langsung berfungsi. Tanpa kunci penyedia. Akuntansi, CRM, newsletter, dan agent ada di aplikasi yang sama.",
    ctaStart: "Unduh installer",
    ctaGithub: "Lihat di GitHub",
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
          title: "Hubungkan akun {{appName}} Anda",
          body: "Masukkan email dan kata sandi {{appName}} Anda. Selesai.",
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
    title: "Satu kali masuk. Semua model.",
    intro:
      "Instance Anda menjalankan aplikasinya. {{appName}} menjalankan modelnya.",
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
    claude: {
      title: "Claude Code di perangkat ini",
      body: "Sudah login dengan CLI claude? Wizard mendeteksinya. Model Claude berjalan di langganan Claude Anda. Tidak ada yang perlu diisi.",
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
