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
    badge: "Open source sejak {{sinceYear}}",
    title: "Chat AI milik Anda sendiri.",
    titleHighlight: "Dengan paket AI yang sudah Anda bayar.",
    subtitle:
      "Chat, agen, dan tugas terjadwal berjalan di paket ChatGPT, Claude, atau Google Anda tanpa biaya per token. Model tanpa sensor cukup sekali masuk.",
    ctaStart: "Unduh",
    ctaGithub: "Lihat di GitHub",
    copyLink: "Salin tautan untuk komputer",
    copied: "Tersalin. Buka di komputer Anda.",
    ctaMeta:
      "Gratis untuk Windows, macOS, dan Linux. Siap dalam 5 sampai 15 menit, sekitar 5 GB.",
    noPlan:
      "Belum punya paket AI? Pakai akun {{appName}} dengan model tanpa sensor, mulai {{subPrice}} per bulan",
    receipt: {
      caption:
        "Contoh rincian biaya untuk pemilik: biaya tambahan {{cost}} dengan paket ChatGPT, atau {{value}} sesuai tarif API.",
      question:
        "Cek kotak masuk saya setiap pagi pukul {{time}} {{timezone}}. Beri tahu email mana yang perlu dibalas dan siapkan drafnya.",
      answer:
        "Saya menyimpan {{count}} balasan di folder Draf emailmu. Besok pukul {{time}} {{timezone}}, saya akan memeriksa kotak masuk lagi.",
      taskName: "Cek email setiap pagi",
      taskPrompt:
        "Periksa email yang belum dibaca dari 24 jam terakhir. Buka pesan jika perlu konteks tambahan. Simpan balasan yang diperlukan di folder Draf dan laporkan jumlahnya.",
      drafts: {
        dentist: {
          subject: "Janji temu dokter gigi",
          snippet:
            "Kami perlu menjadwalkan ulang kunjungan Anda. Apakah Selasa depan bisa?",
          reply:
            "Terima kasih sudah memberi tahu. Jam berapa saja yang tersedia Selasa depan?",
        },
        school: {
          subject: "Relawan untuk kegiatan sekolah",
          snippet:
            "Bisa membantu saat kegiatan sekolah? Tolong beri kabar sebelum Jumat.",
          reply:
            "Terima kasih sudah menghubungi saya. Bantuan diperlukan dari jam berapa sampai jam berapa?",
        },
      },
    },
  },
  proof: {
    same: "Kode yang sama yang menjalankan {{appName}}",
    license: "MIT + GPL-3.0 (inti framework)",
  },
  power: {
    eyebrow: "Pilih AI Anda",
    title: "Pakai paket yang sudah ada. Tambah yang belum ada.",
    intro:
      "Tiap opsi bisa dipakai sendiri. Gabungkan di satu instance dan pilih modelnya per chat.",
    shot: {
      alt: "Wizard penyiapan {{appName}}, langkah 3: hubungkan penyedia AI",
      caption:
        "Wizard penyiapan, langkah 3 dari 3. Claude Code sudah terdeteksi di komputer ini, jadi tidak perlu kunci API.",
    },
    plans: {
      title: "ChatGPT, Claude, atau Google",
      body: "Aplikasi menjalankan CLI resmi dari penyedianya di komputer Anda. Cukup masuk sekali, modelnya datang dari CLI itu.",
      cli: "lewat {{cli}}",
      rows: {
        chatgpt: { account: "Paket ChatGPT", cli: "Codex CLI" },
        claude: { account: "Paket Claude", cli: "Claude Code" },
        google: {
          account: "Akun Google",
          cli: "Antigravity",
        },
      },
      cost: "Tanpa biaya per token untuk pemakaian ini. Kuota paket Anda tetap berlaku.",
      admin:
        "Berjalan lewat CLI resmi penyedia, masuk dengan akun Anda. Hanya login admin Anda yang bisa memakainya.",
    },
    account: {
      badge: "Tanpa sensor",
      title: "Akun {{appName}}",
      body: "Cukup masuk sekali di wizard penyiapan, dan instance Anda dapat seluruh katalog, termasuk model tanpa sensor. Panggilan model memotong kredit Anda.",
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
        body: "Di bawah setiap jawaban: paket atau kunci mana yang membayar, biaya nyata, dan harga daftar.",
      },
      pace: {
        title: "Tugas malam tidak menghabiskan minggu Anda",
        body: "Tugas latar belakang dapat jatah harian dari tiap paket. Sisa hari ini bisa dipakai nanti.",
      },
      reserve: {
        title: "Chat Anda selalu kebagian",
        body: "Sisihkan sebagian tiap paket untuk Anda sendiri. Tugas latar belakang berhenti sebelum menyentuh bagian itu.",
      },
      override: {
        title: "Butuh lebih hari ini? Naikkan batasnya.",
        body: "Jeda sebuah paket, naikkan jatah hariannya sampai tengah malam, atau lepas sisanya sebelum reset.",
      },
    },
    data: {
      title: "Datamu tersimpan di instans sendiri.",
      body: "Instans Anda menyimpan datanya di database sendiri, di disk atau server Anda.",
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
          calls:
            "Instruksi dan lampiran yang kamu kirim ke penyedia model pilihanmu",
          sync: "Data yang kamu pilih untuk disinkronkan dengan instans {{appName}} lain",
        },
      },
    },
  },
  suite: {
    eyebrow: "Yang Anda instal",
    title: "Chat, agen, dan urusan kantor dalam satu instalasi.",
    intro:
      "Satu codebase, satu database, satu login admin. Semua di bawah ini sudah ikut di unduhan.",
    link: "Lihat suite bisnisnya",
    modules: {
      title: "Juga ada di instalasi",
    },
    chat: {
      title: "Chat AI",
      stat: "model dengan akun {{appName}}",
      body: "Mainstream, terbuka, dan tanpa sensor. Ganti model di tiap chat, percakapannya tetap.",
      rows: {
        memory: {
          label: "Ingatan dan berkas",
          text: "Mengingat percakapan sebelumnya serta bisa membaca, membuat, dan mengedit berkasmu.",
        },
        browserDesktop: {
          label: "Browser dan desktop",
          text: "Mencari di web, mengoperasikan browser sendiri, dan mengendalikan desktop kamu di Windows atau Linux dengan KDE Wayland.",
        },
        media: {
          label: "Media",
          text: "Gambar, video, dan musik di chat yang sama",
        },
      },
    },
    agent: {
      title: "Thea, agen bawaan",
      body: "Jadwalkan tugas berulang dengan bahasamu sendiri. Thea bisa mengakses email, bekerja lewat SSH, dan menjalankan agen untuk mengubah kode dan menjalankan pengujian.",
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
      note: "Tugas terjadwal bisa berjalan di sini atau di instans lain yang kamu hubungkan. Thea melaporkan hasilnya di chat.",
    },
    cards: {
      books: {
        title: "Akuntansi dan ERP",
        body: "Buku besar, faktur, tagihan, inventaris, dan point of sale.",
      },
      customers: {
        title: "Pelanggan",
        body: "CRM, newsletter, dan satu kotak masuk untuk email, SMS, dan WhatsApp.",
      },
      payments: {
        title: "Pembayaran",
        body: "Checkout Stripe dan kripto, sudah termasuk refund.",
      },
      build: {
        title: "Fitur Anda sendiri",
        body: "Satu file menjadi halaman, perintah CLI, dan tool AI.",
      },
    },
  },
  downloadMobile:
    "Installer ini aplikasi desktop. Buka halaman ini di komputer untuk memasangnya.",
  start: {
    eyebrow: "Untuk developer",
    title: "Tiga perintah, lalu lanjut di browser.",
    intro:
      "Clone, instal, jalankan. Wizard penyiapan terbuka sendiri di {{url}}. Tidak ada file konfigurasi yang perlu diedit.",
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
  },
  server: {
    title: "Di server",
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
      tokens: {
        q: "Apakah saya bayar token lagi di paket ChatGPT atau Claude?",
        a: "Tidak. Pemakaian lewat langganan memotong kuota paket Anda dan tercatat dengan biaya tunai 0 dolar AS. Struk di bawah jawaban menunjukkan porsi kuota mingguan yang terpakai, kalau CLI melaporkannya.",
      },
      terms: {
        q: "Bolehkah paket ChatGPT atau Claude saya dipakai seperti ini?",
        a: "Aplikasi menjalankan CLI resmi penyedia (Codex, Claude Code, atau Antigravity) yang masuk dengan akun Anda, sama seperti saat Anda memakainya di terminal. Ketentuan penyedia tetap berlaku seperti biasa. Karena itu hanya login admin Anda yang bisa memakai paket ini.",
      },
      gpu: {
        q: "Apakah saya butuh GPU?",
        a: "Tidak. Modelnya berjalan di server penyedia: OpenAI, Anthropic, Google, atau katalog {{appName}}. Laptop biasa sudah cukup.",
      },
      updates: {
        q: "Bagaimana cara memperbaruinya?",
        a: "Di komputer, launcher punya tombol Perbarui yang mengambil kode terbaru dari GitHub. Di server, jalankan `git pull`, lalu `vibe rebuild` untuk pembaruan tanpa downtime.",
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
    title: "Chat AI milik sendiri dalam 15 menit.",
    subtitle:
      "Pasang di komputer Anda, hubungkan AI di wizard penyiapan, ajukan pertanyaan pertama.",
  },
  help: {
    title: "Buntu, atau menjalankannya untuk tim?",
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
