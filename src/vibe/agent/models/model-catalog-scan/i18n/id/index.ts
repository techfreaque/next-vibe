import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agen",
  tags: {
    models: "Model",
  },

  get: {
    title: "Pemindaian katalog model",
    titleShort: "Pemindaian katalog",
    description:
      "Hasil pemindaian terbaru atas daftar model semua penyedia. Cakupannya meliputi model baru yang belum tersedia di sini, perubahan harga, ID yang dihapus, dan penghentian yang diumumkan. Hanya baca.",
    success: {
      title: "Hasil pemindaian dimuat",
      description: "Hasil pemindaian katalog model terbaru sudah dimuat.",
    },
  },

  post: {
    title: "Pindai katalog model",
    titleShort: "Jalankan pemindaian",
    description:
      "Ambil daftar model dan harga terkini semua penyedia, bandingkan dengan definisi kita, simpan laporannya, lalu kirim ke kotak masuk tim operasional. Kode tidak akan diubah.",
    fields: {
      force: {
        label: "Pindai lagi meski baru dipindai",
        description:
          "Pindai lagi meski laporan hari ini sudah ada. Tanpa opsi ini, laporan hari ini yang ditampilkan.",
      },
      sendEmail: {
        label: "Kirim laporan lewat email",
        description: "Kirim laporan ke hi@ dan thea@unbottled.ai.",
      },
    },
    success: {
      title: "Pemindaian selesai",
      description: "Hasil pemindaian katalog model sudah disimpan.",
    },
  },

  response: {
    scan: "Pemindaian",
    report: "Laporan",
    history: "Pemindaian sebelumnya",
    skipped: "Dilewati (baru dipindai)",
    reportText: "Laporan",
  },

  widget: {
    model: "Model",
    providerModel: "Penyedia dan ID model",
    details: "Rincian",
    kind: "Jenis",
    publishedAt: "Tanggal rilis",
    expiresAt: "Tanggal penghentian",
    back: "Kembali",
    runNow: "Pindai sekarang",
    running: "Memindai...",
    empty: {
      title: "Belum pernah dipindai",
      message:
        "Pemindaian pertama berjalan sesuai jadwal harian. Pindai sekarang untuk melihat perubahan di penyedia.",
    },
    skipped:
      'Laporan hari ini sudah ada, jadi data baru belum diambil. Centang "Pindai lagi meski baru dipindai" untuk memulai pemindaian baru.',
    scannedAt: "Waktu pemindaian",
    newSince: "Baru sejak",
    emailedTo: "Dikirim lewat email ke",
    notEmailed: "Belum dikirim lewat email",
    emailError: "Pengiriman email gagal",
    metrics: {
      newModels: "Model baru",
      uncensored: "Diduga tanpa sensor",
      priceChanges: "Perubahan harga",
      missing: "Hilang dari daftar penyedia",
      deprecations: "Penghentian yang diumumkan",
      sourceErrors: "Sumber gagal dimuat",
    },
    sections: {
      newModels: "Model baru dari penyedia",
      priceChanges: "Perubahan harga dan kapasitas konteks",
      missing: "Hilang dari daftar penyedia",
      deprecations: "Penghentian yang diumumkan",
      sources: "Sumber",
      history: "Pemindaian sebelumnya",
    },
    legacy: "versi lama",
    suspect: "hasil meragukan, periksa pengambil data",
    uncensored: "tanpa sensor",
    ok: "ok",
    failed: "gagal",
    models: "model",
    perMillion: "per 1 juta",
    context: "konteks",
  },

  reportEmail: {
    subject:
      "Pemindaian katalog model pada {{date}}: {{new}} model baru, {{changes}} perubahan harga{{underPriced}}, {{gone}} model dihapus",
    since:
      "Model baru dari penyedia sejak {{date}}. Pemindaian ini tidak mengubah apa pun secara otomatis.",
    underPriced: "{{count}} harga terlalu rendah",
    belowLive: "Harga katalog lebih rendah dari harga saat ini",
    rises: "Kenaikan harga hingga rilis berikutnya",
    riseRates: "harga lama → baru",
    riseUnits: {
      tokens: "input / output / cache, USD per 1 juta token",
      imageTokens: "per 1 juta token gambar",
      image: "per gambar",
      clip: "per lagu",
      second: "per detik",
      character: "per 1.000 karakter",
      request: "per permintaan",
    },
    riseCost:
      "dengan pemakaian saat ini, biayanya bagi kita sekitar {{cost}} per hari",
    riseCostUnknown: "biaya per hari belum diketahui",
    observed: "Harga katalog lebih rendah dari biaya terukur",
    observedRow:
      "Median biaya per giliran adalah {{ratio}} kali harga katalog ({{samples}} giliran, total menurut katalog {{listed}}, perkiraan biaya {{observed}})",
    additional: "{{count}} entri lain dalam laporan tersimpan",
    fullReport: "Laporan lengkap: {{command}}",
    input: "masukan",
    output: "keluaran",
  },

  task: {
    name: "Pemindaian katalog model",
    description:
      "Setiap hari, bandingkan daftar model dan harga dari penyedia dengan katalog kita. Simpan laporan dan kirim lewat email jika ada yang baru.",
  },

  errors: {
    scanFailed: "Pemindaian katalog model gagal: {{error}}",
    loadFailed: "Gagal memuat hasil pemindaian katalog model: {{error}}",
    server: {
      title: "Kesalahan server",
      description: "Pemindaian gagal diselesaikan. Periksa log server.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Server tidak dapat dijangkau.",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak terduga.",
    },
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa opsi pemindaian.",
    },
    unauthorized: {
      title: "Belum masuk",
      description:
        "Masuk sebagai admin untuk melihat hasil pemindaian katalog.",
    },
    forbidden: {
      title: "Khusus admin",
      description:
        "Hanya admin yang dapat melihat hasil atau menjalankan pemindaian katalog.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada hasil pemindaian katalog.",
    },
    conflict: {
      title: "Konflik",
      description: "Pemindaian lain sedang berjalan. Coba lagi sebentar lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu.",
    },
  },
};
