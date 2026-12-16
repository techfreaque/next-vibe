import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Host Chat AI Sendiri dengan ChatGPT, Claude, dan Gemini",
    description:
      "Pakai akun ChatGPT, Claude, atau Google untuk chat AI yang Anda host sendiri, plus subagen dan tugas terjadwal. Hubungkan {{appName}} untuk model tanpa sensor.",
    category: "Self-Host",
    imageAlt: "Self-host {{appName}} di perangkat Anda sendiri",
    keywords:
      "self-host, chat AI self-hosted, next-vibe, {{appName}}, open source, AI privat, AI lokal, AI tanpa sensor, akuntansi self-hosted, ERP open source, CRM self-hosted",
  },
  hero: {
    badge: "Gratis dan open source",
    title: "Chat AI milik Anda sendiri.",
    titleHighlight: "Dengan paket AI yang sudah Anda bayar.",
    subtitle:
      "Chat, agen, dan tugas terjadwal berjalan di paket ChatGPT, Claude, atau Google Anda tanpa biaya per token, di laptop atau server Anda. Model tanpa sensor mulai {{subPrice}} per bulan.",
    ctaStart: "Unduh installer",
    ctaGithub: "Lihat di GitHub",
    copyLink: "Salin tautan untuk komputer",
    copied: "Tersalin. Buka di komputer Anda.",
    ctaMeta:
      "Windows, macOS, dan Linux. Siap dalam 5 sampai 15 menit, sekitar 5 GB.",
    facts: {
      free: "Gratis dipasang",
      noKey: "Tanpa kunci API",
      uncensored: "Model tanpa sensor, cukup sekali masuk",
      data: "Chat tersimpan di database Anda sendiri",
    },
    receipt: {
      caption:
        "Baris abu-abu itu struk yang hanya Anda lihat: 0 dolar AS dibayar lewat paket ChatGPT, {{value}} dengan harga API.",
      question:
        "Container Postgres saya restart tiap malam jam 3:00 dan lognya bilang kehabisan memori. Servernya cuma 4 GB. Mulai cek dari mana ya?",
      answer:
        "Kalau selalu jam 3:00, penyebabnya hampir pasti tugas terjadwal, bukan lalu lintas biasa. Cek dengan urutan ini:\n\n1. **Apa yang jalan jam 3:00.** `crontab -l` dan `systemctl list-timers`. Backup dan job `VACUUM` biasanya tersangka utamanya.\n2. **Pengaturan memori Postgres.** Dengan 4 GB, set `shared_buffers` sekitar 1 GB dan `maintenance_work_mem` paling besar 256 MB.\n3. **Batas memori container.** Tanpa `mem_limit`, kernel yang memilih proses mana yang dimatikan. Pasang batasnya supaya yang gagal job-nya, bukan database-nya.\n\nKirim crontab-nya, nanti saya carikan job-nya.",
    },
  },
  proof: {
    since: "Open source sejak {{sinceYear}} (next-vibe)",
    same: "Kode yang sama yang menjalankan {{appName}}",
    license: "MIT + GPL-3.0 (inti framework)",
  },
  power: {
    ctaNote: "Pasang dulu, pilih AI di wizard penyiapan",
    eyebrow: "Pilih AI Anda",
    title: "Pakai paket yang sudah ada. Tambah yang belum ada.",
    intro:
      "Tiap opsi bisa dipakai sendiri. Gabungkan di satu instance dan pilih modelnya per chat.",
    plans: {
      title: "ChatGPT, Claude, atau Google",
      body: "Aplikasi menjalankan CLI resmi dari penyedianya di komputer Anda. Cukup masuk sekali, modelnya datang dari CLI itu.",
      cli: "lewat {{cli}}",
      modelCount: "{{count}} model",
      signIn: "Masuk di komputer host",
      rows: {
        chatgpt: { account: "Paket ChatGPT", cli: "Codex CLI" },
        claude: { account: "Paket Claude", cli: "Claude Code" },
        google: {
          account: "Akun Google",
          cli: "Antigravity",
          note: "Antigravity juga bisa menjalankan model Claude dengan kuota Google Anda.",
        },
      },
      cost: "Tanpa biaya per token untuk pemakaian ini. Kuota paket Anda tetap berlaku.",
      admin:
        "Paket ini hanya dipakai lewat login admin Anda. Ketentuan penyedia berlaku.",
    },
    account: {
      badge: "Tanpa sensor",
      title: "Akun {{appName}}",
      body: "Cukup masuk sekali di wizard penyiapan, dan instance Anda dapat seluruh katalog, termasuk model tanpa sensor. Panggilan model memotong kredit Anda.",
      points: {
        models: "Model populer, terbuka, dan tanpa sensor dalam satu katalog",
        local:
          "Chat tetap di database Anda. Sinkronisasi chat mati secara default.",
        sync: "Memori, dokumen, skill, dan favorit ikut tersinkron. Masing-masing punya tombol sendiri.",
        paid: "Aktif dengan langganan {{appName}} atau paket kredit apa pun. Maksimal {{maxConnections}} instance per akun.",
      },
      cta: "Dapatkan model tanpa sensor mulai {{subPrice}}",
    },
    keys: {
      title: "Kunci API milik sendiri",
      body: "Tidak perlu akun di kami. Tempel kunci di wizard dan bayar langsung ke penyedianya.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
    },
  },
  control: {
    eyebrow: "Tetap pegang kendali",
    title: "Atur batasnya sekali. Lihat biaya tiap jawaban.",
    intro:
      "Kalau agen kerja semalaman, kuota mingguan cepat habis. Empat pengaturan ini yang menjaganya.",
    cards: {
      receipt: {
        title: "Setiap jawaban menunjukkan biayanya",
        body: "Di bawah setiap jawaban: paket atau kunci mana yang membayar, biaya nyata, dan harga daftar. Plus porsi kuota mingguan Anda, jika CLI melaporkannya.",
      },
      pace: {
        title: "Tugas malam tidak menghabiskan minggu Anda",
        body: "Beri tugas latar belakang jatah harian dari tiap paket. Yang tidak terpakai hari ini tetap tersedia sampai reset.",
      },
      reserve: {
        title: "Chat Anda selalu kebagian",
        body: "Sisihkan sebagian tiap paket untuk Anda sendiri. Tugas latar belakang berhenti sebelum menyentuhnya.",
      },
      override: {
        title: "Butuh lebih hari ini? Naikkan batasnya.",
        body: "Jeda sebuah paket, naikkan jatah harian sampai tengah malam, atau biarkan tugas memakai sisanya sebelum reset.",
      },
    },
    data: {
      title: "Apa yang keluar dari komputer Anda",
      local: {
        label: "Tetap di komputer Anda",
        points: {
          chats: "Chat, memori, dan unggahan",
          books: "Pembukuan, pelanggan, dan faktur",
          logs: "Log, job, dan pengaturan",
        },
      },
      remote: {
        label: "Keluar",
        points: {
          calls: "Prompt tiap panggilan model, ke penyedia yang Anda pilih",
          sync: "Item yang disinkronkan, kalau Anda menghubungkan akun {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Yang Anda instal",
    title: "Chat, agen, dan urusan kantor dalam satu instalasi.",
    intro:
      "Satu codebase, satu database, satu login admin. Semua di bawah ini sudah ikut di unduhan.",
    link: "Lihat paket bisnis lengkapnya",
    chat: {
      title: "Chat AI",
      stat: "model dengan akun {{appName}}",
      body: "Mainstream, terbuka, dan tanpa sensor. Ganti model di tiap chat, percakapannya tetap.",
      rows: {
        memory: {
          label: "Memori",
          text: "Ingat apa yang Anda ceritakan, lintas chat",
        },
        search: {
          label: "Pencarian web",
          text: "Menjawab dengan sumber terbaru",
        },
        media: {
          label: "Media",
          text: "Gambar, video, dan musik di chat yang sama",
        },
      },
    },
    agent: {
      title: "Thea, agen bawaan",
      body: "Beri Thea tugas dan jadwal. Thea bekerja dengan SSH, browser, dan email Anda, lalu melapor di chat.",
      jobs: {
        inbox: {
          when: "Tiap hari 07:00",
          task: "Rapikan inbox, siapkan draf balasan",
        },
        server: {
          when: "Tiap malam 03:30",
          task: "Cek ruang disk dan backup lewat SSH",
        },
        prices: {
          when: "Sen 09:00",
          task: "Bandingkan harga pesaing di browser",
        },
      },
      note: "Hanya contoh. Tulis tugasnya dengan kata-kata biasa dan pilih jamnya.",
    },
    cards: {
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
        body: "Checkout Stripe dan kripto untuk apa pun yang Anda jual, dengan webhook dan refund.",
      },
      build: {
        title: "Fitur Anda sendiri",
        body: "Satu file definisi menjadi halaman web, perintah CLI, tool MCP, dan tool AI.",
      },
    },
  },
  downloadMobile:
    "Installer ini aplikasi desktop. Buka halaman ini di komputer untuk memasangnya.",
  start: {
    eyebrow: "Untuk developer",
    title: "Tiga perintah, lalu lanjut di browser.",
    intro:
      "Clone, instal, jalankan. Wizard penyiapan terbuka sendiri. Tidak ada file konfigurasi yang perlu diedit. Di server, ganti perintah terakhir dengan build produksi.",
    local: "Di laptop Anda",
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
          title: "Hubungkan AI Anda",
          body: "Pakai paket lewat CLI? Masuk di komputer host dan lewati langkah ini. Untuk model tanpa sensor, masuk dengan akun {{appName}} Anda di sini.",
        },
        extras: {
          title: "Tambahan, saat dibutuhkan",
          body: "Email, pembayaran Stripe, penyimpanan S3. Semuanya opsional. Lewati dan kembali nanti.",
        },
      },
      done: "Selesaikan penyiapan. Mulai chat.",
    },
  },
  server: {
    title: "Pasang di server",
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
  faq: {
    eyebrow: "Pertanyaan",
    title: "Sebelum memasang",
    items: {
      free: {
        q: "Beneran gratis?",
        a: "Ya. Kodenya terbuka di GitHub: MIT, dengan GPL-3.0 untuk inti framework. Anda hanya membayar AI yang dipakai: paket ChatGPT, Claude, atau Google Anda, kunci API sendiri, atau kredit {{appName}}.",
      },
      tokens: {
        q: "Apakah saya bayar token lagi di paket ChatGPT atau Claude?",
        a: "Tidak. Pemakaian lewat langganan memotong kuota paket Anda dan tercatat dengan biaya tunai 0 dolar AS. Struk di bawah jawaban menunjukkan porsi kuota mingguan yang terpakai, kalau CLI melaporkannya.",
      },
      team: {
        q: "Bisakah pengguna lain di instance saya memakai paket saya?",
        a: "Di chat, tidak. Model langganan butuh login admin. Pengguna lain chat dengan model {{appName}} atau kunci API Anda, dan membayar dengan kredit di instance Anda.",
      },
      uncensored: {
        q: "Bagaimana cara mendapat model tanpa sensor?",
        a: "Hubungkan akun {{appName}} di wizard penyiapan. Langganan {{appName}} atau paket kredit apa pun membuka seluruh katalog {{modelCount}} model di instance Anda.",
      },
      requirements: {
        q: "Apa saja yang dibutuhkan?",
        a: "Windows 10 atau 11, macOS, atau Linux dengan ruang disk sekitar 5 GB. Installer mengunduh git, Bun, dan aplikasinya. Postgres sudah termasuk.",
      },
    },
  },
  final: {
    title: "Chat AI milik sendiri, tinggal sekali unduh.",
    subtitle:
      "Unduh, hubungkan AI Anda di wizard penyiapan, ajukan pertanyaan pertama. Chat Anda tetap di database Anda sendiri.",
  },
  help: {
    title: "Buntu, atau menjalankannya untuk tim?",
    description:
      "Bantuan penyiapan, instalasi tim, integrasi kustom. Setiap pesan dibaca manusia.",
    cta: "Hubungi kami",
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
        a: "Bisa. Pasang Codex CLI di komputer yang menjalankan aplikasi. Jalankan `codex login`, masuk ke ChatGPT, lalu pilih {{models}} di chat privat sebagai admin.",
      },
      claude: {
        q: "Bagaimana cara memakai langganan Claude?",
        a: "Pasang Claude Code di komputer host dan masuk ke akun. Asisten penyiapan memeriksa apakah Claude Code terpasang. Setelah penyiapan, pilih {{models}} di pemilih model.",
      },
      google: {
        q: "Bagaimana cara memakai akun Google dengan Antigravity?",
        a: "Pasang CLI Antigravity di komputer host dan jalankan `agy acp --login`. Masuk dengan akun Google, lalu pilih {{models}} di pemilih model.",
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
};
