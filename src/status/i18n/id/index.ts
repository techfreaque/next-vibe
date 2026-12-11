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
    metaTitle: "Status sistem",
    metaDescription:
      "Kondisi terkini situs, basis data, dan chat AI, ketersediaan 90 hari terakhir, dan setiap insiden beserta perkembangannya.",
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
