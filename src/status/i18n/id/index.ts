import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Status sistem",
  },
  enums: {
    component: {
      platform: "Situs dan API",
      database: "Basis data",
      aiChat: "Chat AI",
    },
    state: {
      operational: "Berjalan normal",
      degraded: "Terganggu",
      down: "Mati",
      maintenance: "Pemeliharaan",
      noData: "Tidak ada data",
    },
    impact: {
      minor: "Ringan",
      major: "Berat",
      maintenance: "Pemeliharaan",
    },
    incidentState: {
      scheduled: "Terjadwal",
      investigating: "Sedang diperiksa",
      identified: "Penyebab ditemukan",
      monitoring: "Dipantau",
      resolved: "Selesai",
    },
  },
  get: {
    title: "Status sistem",
    titleShort: "Status",
    description:
      "Semua berjalan? Kondisi terkini situs, basis data, dan chat AI, ketersediaan 90 hari terakhir, dan setiap insiden beserta perkembangannya.",
    success: "Status dimuat",
  },
  page: {
    metaTitle: "Status AI: ChatGPT, Claude, Gemini, atau Grok sedang down?",
    metaDescription:
      "Laporan OpenAI, Anthropic, Google, dan xAI tentang AI mereka saat ini, diperbarui tiap menit. Plus status {{appName}} dengan ketersediaan 90 hari terakhir.",
    aiMetaTitle: "{{name}} down? Cek statusnya sekarang",
    aiMetaDescription:
      "Laporan {{maker}} tentang {{name}} saat ini, setiap gangguan dalam {{days}} hari terakhir, cara tahu apakah hanya Anda yang kena, dan model yang tetap menjawab.",
    aiHeading: "Apakah {{name}} sedang down?",
    keywords: "status ai",
    aiKeywords: "{{name}} down, {{name}} error, status {{name}}",
    otherAis: "Mencari AI lain?",
  },
  ai: {
    title: "AI Anda sedang down?",
    titleShort: "Status AI",
    description:
      "Laporan pembuat ChatGPT, Claude, Gemini, Grok, DeepSeek, dan Perplexity tentang layanan mereka sendiri saat ini, beberapa hari terakhir, dan model yang tetap menjawab di sini.",
    service: "AI",
    serviceHint: "AI yang ingin ditampilkan. Kosongkan untuk melihat semua.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Tidak ada gangguan dilaporkan",
      problem: "Gangguan dilaporkan",
      outage: "Layanan mati dilaporkan",
      unknown: "Belum bisa dibaca",
      noData: "Tidak ada data",
    },
    verdict: {
      ok: "Kata {{maker}}, tidak.",
      problem: "Ya, sebagian.",
      outage: "Ya.",
      unknown: "Kami tidak tahu.",
    },
    answer: {
      ok: "Halaman status resmi tidak menunjukkan gangguan pada {{name}}.",
      problem: "{{maker}} melaporkan gangguan pada {{name}}.",
      outage: "{{maker}} melaporkan bahwa {{name}} mati.",
      unknown:
        "Halaman status {{maker}} sedang tidak bisa dibaca, jadi riwayat beberapa hari terakhir juga tidak ada di sini.",
    },
    since: "Sejak {{time}}",
    readAt: "Sumber: halaman status {{maker}}, {{time}}",
    openSource: "Buka halaman status resmi",
    lastProblem: "Gangguan terakhir yang dilaporkan: {{time}}",
    lag: "Di tempat Anda masih tidak jalan? Halaman resmi kadang terlambat.",
    steps: "Coba empat langkah ini",
    affected: "Terdampak: {{parts}}",
    answeredHour: "Model {{maker}} menjawab di sini dalam satu jam terakhir.",
    answeredDay: "Model {{maker}} menjawab di sini dalam 24 jam terakhir.",
    answeredNote: "Ini tidak menjelaskan kondisi aplikasi {{name}}.",
    alternative: {
      title: "Tetap bekerja sementara itu",
      titleIdle: "Butuh jawaban sekarang?",
      sameMaker:
        "{{model}} di {{app}} juga model {{maker}}. Model ini sudah menjawab sejak gangguan dimulai.",
      other: "{{model}} di {{app}} membaca teks dan gambar serta menulis kode.",
      answeredHour: "Model ini menjawab dalam satu jam terakhir.",
      free: "Coba gratis, tanpa akun.",
      button: "Tanya {{model}} sekarang",
    },
    daysTitle: "{{days}} hari terakhir",
    daysSummary: "Hari dengan gangguan dilaporkan: {{count}} dari {{days}}",
    pickDay: "Pilih satu hari untuk melihat laporannya.",
    incidentsTitle: "Yang dilaporkan {{maker}}",
    noIncidents: "Tidak ada dalam {{days}} hari terakhir.",
    ongoing: "Masih berlangsung",
    took: "Ditutup {{duration}} setelah dilaporkan",
    solved: "Selesai",
    tips: {
      title: "Hanya Anda yang kena?",
      privateWindow:
        "Buka {{name}} di jendela penyamaran. Jika di sana jalan, keluar lalu masuk lagi, atau hapus cookie situsnya.",
      network:
        "Ganti Wi-Fi ke data seluler dan matikan VPN. Jika berhasil, penyebabnya jaringan Anda.",
      device:
        "Coba aplikasinya, bukan situsnya, atau sebaliknya. Sering kali hanya salah satu yang terganggu.",
      newChat:
        "Mulai chat baru. Chat yang sangat panjang bisa gagal padahal chat baru lancar.",
    },
    source: {
      title: "Dari mana data ini",
      body: "Server kami membaca feed status publik {{maker}} paling sering sekali per menit. Status di atas adalah pernyataan {{maker}}, bukan dugaan kami.",
      gemini:
        "Google melaporkan Gemini di dasbor status Workspace. Gangguan aplikasi Gemini pribadi mungkin tidak tercantum di sana.",
    },
    listTitle: "Apakah AI lain sedang down?",
    listIntro:
      "Laporan tiap pembuat tentang layanannya sendiri. Batangnya menunjukkan {{days}} hari terakhir.",
  },
  fields: {
    overall: "Keseluruhan",
    checkedAt: "Pemeriksaan terakhir",
    components: "Komponen",
    incidents: "Insiden",
  },
  probe: {
    title: "Jalankan pemeriksaan status",
    titleShort: "Pemeriksaan status",
    description:
      "Memeriksa situs, basis data, dan chat AI sekali lalu menyimpan hasilnya untuk halaman status. Berjalan otomatis setiap 5 menit.",
    dryRun: "Uji coba",
    dryRunHint: "Hanya periksa, tidak menyimpan apa pun.",
    checks: "Pemeriksaan",
    aiTurns: "Jawaban AI (30 menit)",
    aiFailures: "Jawaban AI gagal (30 menit)",
    pruned: "Pemeriksaan lama dihapus",
    saved: "Tersimpan",
    submit: "Periksa sekarang",
    success: "Pemeriksaan selesai",
    taskDescription:
      "Setiap 5 menit: memeriksa situs, basis data, dan chat AI untuk halaman status.",
  },
  incidentCreate: {
    title: "Umumkan insiden",
    titleShort: "Insiden baru",
    description:
      "Beri tahu pengguna tentang gangguan, perlambatan, atau pemeliharaan terjadwal. Langsung tampil di halaman status, dengan pesan Anda sebagai pembaruan pertama.",
    submit: "Umumkan insiden",
    success: "Insiden diumumkan",
  },
  incidentUpdate: {
    title: "Perbarui insiden",
    titleShort: "Pembaruan",
    description:
      'Menambah langkah ke riwayat insiden. "Selesai" menutupnya; status lain membukanya kembali.',
    submit: "Kirim pembaruan",
    success: "Pembaruan terkirim",
  },
  incident: {
    id: "Insiden",
    title: "Judul",
    titleHint: "Apa yang dirasakan pengguna, dalam beberapa kata.",
    impact: "Dampak",
    impactHint:
      "Ringan: lebih lambat atau sebagian tidak jalan. Berat: tidak bisa dipakai. Pemeliharaan: pekerjaan terjadwal.",
    components: "Terdampak",
    componentsHint: "Bagian layanan mana yang kena.",
    componentsKeepHint: "Kosongkan untuk mempertahankan daftar saat ini.",
    state: "Status",
    stateHint: "Sampai mana pekerjaannya.",
    message: "Pesan",
    messageHint:
      "Apa yang terjadi dan apa yang bisa dilakukan pengguna. Tampil publik.",
    startsAt: "Mulai",
    startsAtHint:
      "Kosong berarti sekarang. Pemeliharaan di masa depan disimpan sebagai terjadwal.",
  },
  widget: {
    loading: "Memuat status…",
    latency: "{{ms}} ms",
    yes: "Ya",
    no: "Tidak",
    overall: {
      operational: "Semua sistem berjalan normal",
      degraded: "Beberapa layanan lambat atau sebagian terganggu",
      down: "Sedang ada gangguan",
      maintenance: "Pemeliharaan sedang berjalan",
    },
    checkedAt: "Pemeriksaan terakhir {{time}}",
    noProbeYet: "Belum ada pemeriksaan otomatis.",
    openIncidents: "Insiden saat ini",
    components: "Komponen",
    postIncident: "Umumkan insiden",
    addUpdate: "Tambah pembaruan",
    uptime: "Ketersediaan {{percent}}%",
    noUptime: "Belum ada data ketersediaan",
    historyLabel: "Kondisi harian {{days}} hari terakhir",
    daysAgo: "{{days}} hari lalu",
    today: "Hari ini",
    pastIncidents: "Insiden sebelumnya (30 hari)",
    noIncidents: "Tidak ada insiden dalam 30 hari terakhir.",
    since: "sejak {{from}}",
    lasted: "{{from}} sampai {{to}}",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Beberapa kolom kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengubah halaman status.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description:
        "Hanya admin yang bisa mengumumkan insiden atau menjalankan pemeriksaan.",
    },
    notFound: {
      title: "Insiden tidak ditemukan",
      description: "Insiden ini tidak ada.",
    },
    server: {
      title: "Status tidak tersedia",
      description: "Status tidak bisa dimuat atau disimpan. Coba lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Ada kesalahan tak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Sudah berubah",
      description:
        "Orang lain mengubah insiden ini. Muat ulang lalu coba lagi.",
    },
  },
};
