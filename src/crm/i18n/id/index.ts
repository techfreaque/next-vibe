import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Kesepakatan gagal",
    wonCount: "Kesepakatan dimenangkan",
  },
  category: "CRM",
  inquiry: {
    home: "Calon pelanggan",
    newInquiry: "Catat permintaan",
    saveInquiry: "Simpan permintaan",
    inquirySaved: "Permintaan tersimpan",
    inquiryNext: "Buka permintaan untuk menjadwalkan telepon lanjutan.",
    scheduleCall: "Jadwalkan telepon",
    tomorrow: "Besok",
    recordCall: "Catat telepon",
    callNote: "Apa yang dibicarakan?",
    callNoteExample: "Contoh: ingin tahu harga 20 kursi.",
    nextCall: "Telepon berikutnya",
    nextCallHint: "Kosongkan jika tidak perlu menelepon lagi.",
    callSaved: "Telepon tercatat",
    callDate: "Telepon berikutnya pada {{date}}.",
    noNextCall: "Belum ada jadwal telepon berikutnya.",
    todayCalls: "Telepon hari ini",
    allInquiries: "Semua permintaan",
    allActivities: "Semua tugas",
    filters: "Saring laporan",
    possibleSalesHint: "Jumlah perkiraan nilai dari semua permintaan terbuka.",
    likelySalesHint:
      "Setiap nilai dihitung sesuai kemungkinan penawaran diterima.",
    openInquiries: "Permintaan terbuka",
  },
  tags: {
    crm: "CRM",
    pipeline: "Pipeline",
    opportunity: "Peluang",
    activity: "Aktivitas",
    stage: "Tahap",
    report: "Laporan",
  },
  enums: {
    opportunityStatus: {
      open: "Terbuka",
      won: "Menang",
      lost: "Kalah",
    },
    activityKind: {
      call: "Telepon",
      email: "Email",
      meeting: "Rapat",
      todo: "Tugas",
    },
    activityDue: {
      overdue: "Terlambat",
      today: "Jatuh tempo hari ini",
      week: "Jatuh tempo minggu ini",
    },
  },
  stages: {
    new: "Baru",
    qualified: "Terkualifikasi",
    proposal: "Penawaran dikirim",
    negotiation: "Negosiasi",
    won: "Menang",
  },
  errors: {
    validation: {
      title: "Periksa input Anda",
      description: "Ada nilai yang kosong atau di luar batas.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk dulu untuk mengelola pipeline.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Peran Anda di perusahaan ini tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Peluang tidak ditemukan",
      description: "Peluang ini tidak ada atau milik perusahaan lain.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description: "Data sudah berubah. Muat ulang lalu coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Perubahan gagal disimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda terlebih dahulu.",
    },
    noCompany: "Buat atau bergabung dengan perusahaan terlebih dahulu.",
    stageNotFound: "Tahap ini tidak ada atau milik perusahaan lain.",
    activityNotFound: "Aktivitas ini tidak ada atau milik perusahaan lain.",
    stageInUse:
      "Masih ada peluang terbuka di tahap ini. Pindahkan dulu ke tahap lain.",
    lastStage: "Pipeline harus punya minimal satu tahap aktif.",
    reorderMismatch: "Cantumkan setiap tahap aktif tepat satu kali.",
    stageNameRequired: "Beri nama untuk tahap ini.",
    invalidReference: "Tahap, pemilik, atau kontak bukan milik perusahaan ini.",
    lostReasonRequired: "Tulis alasan peluang ini kalah.",
    notOpen:
      "Peluang yang sudah ditutup tidak bisa dipindah. Buka kembali dulu.",
    alreadyOpen: "Peluang ini sudah terbuka.",
    alreadyWon: "Peluang ini sudah menang.",
    alreadyLost: "Peluang ini sudah ditandai kalah.",
    quoteExists: "Peluang ini sudah punya penawaran.",
    quoteNeedsCustomer:
      "Penawaran butuh pelanggan. Isi dulu nama perusahaan, nama kontak, atau email.",
    alreadyDone: "Aktivitas ini sudah selesai.",
    invalidPeriod:
      "Tanggal mulai harus sama dengan atau sebelum tanggal akhir.",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang pipeline-nya sedang Anda kelola.",
      placeholder: "Pilih perusahaan",
    },
    search: {
      label: "Cari",
      description: "Peluang, pelanggan, atau nilai",
      placeholder: "Peluang, pelanggan, atau nilai",
    },
    activitySearch: {
      description:
        "Cari aktivitas berdasarkan ringkasan, nama peluang, atau catatan.",
      placeholder: "Aktivitas, peluang, atau catatan",
    },
    stageId: {
      first: "Tahap pertama",
      label: "Tahap",
      description: "Tahap di pipeline.",
      placeholder: "Pilih tahap",
    },
    status: {
      label: "Status",
      description: "Terbuka, menang, atau kalah.",
      placeholder: "Semua status",
    },
    mine: {
      label: "Hanya milik saya",
      description: "Hanya yang ditugaskan kepada Anda.",
    },
    ownerUserId: {
      self: "Saya sendiri",
      unassigned: "Tidak ada",
      label: "Tenaga penjual",
      description: "Siapa yang memegang peluang ini. Harus anggota perusahaan.",
      placeholder: "Pilih tenaga penjual",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman.",
    },
    pageSize: {
      label: "Per halaman",
      description: "Jumlah baris per halaman.",
    },
    opportunityId: {
      label: "Peluang",
      description: "Peluang yang dipilih.",
      placeholder: "Pilih peluang",
    },
    title: {
      label: "Peluang",
      description: 'Apa yang ingin Anda jual, misalnya "20 kursi kantor".',
      placeholder: "20 kursi kantor untuk PT Maju Jaya",
    },
    partnerId: {
      label: "Pelanggan",
      description:
        "Kontak yang sudah ada. Kosongkan untuk calon pelanggan baru.",
      placeholder: "Pilih kontak",
    },
    contactName: {
      label: "Narahubung",
      description: "Orang yang Anda ajak bicara.",
      placeholder: "Siti Rahayu",
    },
    companyName: {
      label: "Perusahaan pelanggan",
      description: "Nama perusahaan calon pelanggan.",
      placeholder: "PT Maju Jaya",
    },
    email: {
      label: "Email",
      description: "Email kontak.",
      placeholder: "siti@example.com",
    },
    phone: {
      label: "Telepon",
      description: "Nomor telepon kontak.",
      placeholder: "+62 21 1234567",
    },
    expectedRevenue: {
      description: "Jumlah bersih yang Anda perkirakan akan ditagih.",
      placeholder: "4800",
    },
    currency: {
      label: "Mata uang",
      description: "Mata uang perkiraan pendapatan.",
      placeholder: "Mata uang perusahaan",
    },
    probability: {
      label: "Probabilitas (%)",
      description:
        "Peluang menang, 0 sampai 100. Jika kosong, dipakai probabilitas tahap.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Perkiraan closing",
      description: "Kapan Anda perkirakan keputusannya keluar.",
      placeholder: "Pilih tanggal",
    },
    source: {
      label: "Sumber",
      description:
        "Dari mana lead ini datang, misalnya pameran atau situs web.",
      placeholder: "Situs web",
    },
    tags: {
      label: "Tag",
      description: "Label singkat untuk menyortir dan mencari peluang.",
      placeholder: "Tambah tag",
    },
    description: {
      label: "Catatan",
      description: "Catatan internal tentang deal ini.",
      placeholder: "Pengiriman harus sebelum Maret.",
    },
    lostReason: {
      label: "Alasan kalah",
      description: "Kenapa pelanggan menolak.",
      placeholder: "Harga terlalu mahal",
    },
    name: {
      label: "Nama tahap",
      description: "Tampil sebagai kolom di pipeline.",
      placeholder: "Demo terjadwal",
    },
    stageProbability: {
      label: "Probabilitas (%)",
      description: "Probabilitas untuk peluang yang masuk ke tahap ini.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Tahap menang",
      description: "Peluang yang dipindah ke sini otomatis ditandai menang.",
    },
    isFolded: {
      label: "Diciutkan",
      description: "Tampilkan kolom dalam keadaan diciutkan di kanban.",
    },
    stageIds: {
      label: "Urutan tahap",
      description: "Semua ID tahap aktif dalam urutan baru.",
    },
    activityId: {
      label: "Aktivitas",
      description: "Aktivitas yang dipilih.",
      placeholder: "Pilih aktivitas",
    },
    kind: {
      label: "Jenis",
      description: "Telepon, email, rapat, atau tugas.",
      placeholder: "Pilih jenis",
    },
    summary: {
      label: "Ringkasan",
      description: "Apa yang harus dilakukan.",
      placeholder: "Telepon soal penawaran",
    },
    note: {
      label: "Catatan",
      description: "Detail untuk orang yang mengerjakannya.",
      placeholder: "Tanyakan tanggal pengiriman.",
    },
    dueDate: {
      label: "Tenggat",
      description: "Kapan harus selesai.",
      placeholder: "Pilih tanggal",
    },
    assignedUserId: {
      self: "Tugaskan kepada saya",
      unassigned: "Belum ditugaskan",
      label: "Ditugaskan ke",
      description:
        "Anggota perusahaan yang mengerjakannya. Jika kosong, berarti Anda.",
      placeholder: "Pilih anggota",
    },
    due: {
      label: "Jatuh tempo",
      description: "Terlambat, jatuh tempo hari ini, atau minggu ini.",
      placeholder: "Semua tanggal",
    },
    includeDone: {
      label: "Termasuk yang selesai",
      description: "Tampilkan juga aktivitas yang sudah selesai.",
    },
    from: {
      label: "Dari",
      description: "Hari pertama periode untuk deal yang menang dan kalah.",
      placeholder: "Pilih tanggal",
    },
    to: {
      label: "Sampai",
      description: "Hari terakhir periode untuk deal yang menang dan kalah.",
      placeholder: "Pilih tanggal",
    },
  },
  response: {
    platform: "Pelanggan situs",
    id: "ID",
    canWrite: "Bisa diedit",
    total: "Total",
    title: "Peluang",
    customer: "Pelanggan",
    stageName: "Tahap",
    status: "Status",
    expectedRevenue: "Perkiraan nilai pesanan",
    weightedRevenue: "Proyeksi (nilai × peluang terjual)",
    currency: "Mata uang",
    probability: "Probabilitas (%)",
    expectedCloseDate: "Perkiraan closing",
    ownerName: "Tenaga penjual",
    nextActivityDate: "Aktivitas berikutnya",
    nextActivityOverdue: "Terlambat",
    estimateId: "Penawaran",
    revenueTotals: "Total perkiraan nilai pesanan",
    weightedTotals: "Proyeksi berdasarkan peluang penjualan",
    stageCounts: "Peluang per tahap",
    stageTotals: "Perkiraan nilai per tahap",
    stages: "Tahap",
    stage: "Tahap",
    name: "Nama",
    sequence: "Urutan",
    isWonStage: "Tahap menang",
    isFolded: "Diciutkan",
    openCount: "Peluang terbuka",
    opportunity: "Peluang",
    activity: "Aktivitas",
    activities: "Aktivitas",
    kind: "Jenis",
    summary: "Ringkasan",
    note: "Catatan",
    dueDate: "Tenggat",
    assignedName: "Ditugaskan ke",
    doneAt: "Selesai pada",
    opportunityTitle: "Peluang",
    contactName: "Narahubung",
    companyName: "Perusahaan pelanggan",
    email: "Email",
    phone: "Telepon",
    source: "Sumber",
    tags: "Tag",
    description: "Catatan",
    lostReason: "Alasan kalah",
    wonAt: "Menang pada",
    lostAt: "Kalah pada",
    createdAt: "Dibuat",
    estimateNumber: "Nomor penawaran",
    estimateStatus: "Status penawaran",
    estimateTotal: "Total penawaran",
    partnerCreated: "Kontak dibuat",
    count: "Jumlah",
    wonCount: "Menang",
    lostCount: "Kalah",
    winRate: "Rasio menang (%)",
    avgDaysToWin: "Rata-rata hari sampai menang",
    wonRevenue: "Pendapatan dari deal menang",
    byStage: "Pipeline terbuka per tahap",
    byOwner: "Kesepakatan per tenaga penjualan",
    periodFrom: "Dari",
    periodTo: "Sampai",
  },
  stageList: {
    title: "Tahap pipeline",
    titleShort: "Tahap",
    description:
      "Kolom-kolom pipeline Anda beserta urutan dan probabilitas menangnya.",
    success: {
      title: "Tahap dimuat",
      description: "Tahap pipeline Anda sudah terbaru.",
    },
    widget: {
      empty: "Belum ada tahap.",
      add: "Tambah tahap",
      reorder: "Ubah urutan",
      edit: "Edit",
      archive: "Arsipkan",
      wonBadge: "Tahap menang",
      foldedBadge: "Diciutkan",
      openCount: "{{count}} terbuka",
      moveUp: "Naikkan",
      moveDown: "Turunkan",
    },
  },
  stageCreate: {
    title: "Tambah tahap",
    titleShort: "Tambah tahap",
    description: "Tambahkan kolom baru ke pipeline Anda.",
    success: {
      title: "Tahap ditambahkan",
      description: "Tahap ini sekarang tampil di pipeline Anda.",
    },
  },
  stageUpdate: {
    title: "Edit tahap",
    titleShort: "Edit tahap",
    description: "Ganti nama tahap atau ubah probabilitasnya.",
    success: {
      title: "Tahap disimpan",
      description: "Perubahan Anda sudah disimpan.",
    },
  },
  stageReorder: {
    title: "Urutkan ulang tahap",
    titleShort: "Urutkan",
    description: "Atur urutan kolom di pipeline.",
    success: {
      title: "Urutan disimpan",
      description: "Pipeline kini menampilkan tahap dalam urutan baru.",
    },
  },
  stageArchive: {
    title: "Arsipkan tahap",
    titleShort: "Arsipkan",
    description:
      "Hapus tahap dari pipeline. Hanya bisa jika tidak ada peluang terbuka di dalamnya.",
    success: {
      title: "Tahap diarsipkan",
      description: "Tahap ini tidak lagi tampil di pipeline.",
    },
    widget: {
      consequence:
        "Kolom ini hilang dari pipeline. Riwayat peluang yang menang dan kalah tetap tersimpan.",
    },
  },
  opportunityCreate: {
    title: "Peluang baru",
    titleShort: "Baru",
    description: "Tambahkan deal ke pipeline Anda.",
    success: {
      title: "Peluang dibuat",
      description: "Peluang ini sekarang tampil di pipeline Anda.",
    },
  },
  opportunityList: {
    title: "Pipeline",
    titleShort: "Pipeline",
    description:
      "Deal terbuka Anda per tahap, lengkap dengan perkiraan pendapatan, pendapatan tertimbang, dan aktivitas berikutnya.",
    success: {
      title: "Pipeline dimuat",
      description: "Pipeline Anda sudah terbaru.",
    },
    widget: {
      presetMine: "Pipeline saya",
      presetWon: "Menang",
      presetLost: "Kalah",
      empty: "Belum ada peluang.",
      emptyHint: "Tambahkan deal pertama untuk memulai pipeline.",
      noCompany: "Buat atau bergabung dengan perusahaan untuk memakai CRM.",
      noActivity: "Belum ada aktivitas terjadwal",
      kanban: "Kanban",
      list: "Daftar",
    },
  },
  opportunityGet: {
    title: "Peluang",
    titleShort: "Peluang",
    description:
      "Satu deal lengkap dengan tahap, pelanggan, pendapatan, aktivitas, dan penawaran.",
    success: {
      title: "Peluang dimuat",
      description: "Peluang ini sudah terbaru.",
    },
    widget: {
      nextQuote: "Kirim penawaran ke pelanggan. Kontak dan judul sudah terisi.",
      nextSend: "Penawaran belum sampai ke pelanggan.",
      nextAnswer: "Penawaran ada di pelanggan. Apakah mereka setuju?",
      select: "Buka",
      edit: "Edit",
      markWon: "Tandai menang",
      markLost: "Tandai kalah",
      reopen: "Buka kembali",
      createQuote: "Penawaran baru",
      openQuote: "Buka penawaran",
      scheduleActivity: "Jadwalkan aktivitas",
      markDone: "Selesai",
      deal: "Deal",
      customer: "Pelanggan",
      quote: "Penawaran",
      activities: "Aktivitas",
      noActivities: "Belum ada rencana. Jadwalkan langkah berikutnya.",
      noValue: "Belum diisi",
      overdue: "Terlambat",
      moveFailed: "Tahap gagal diubah.",
    },
  },
  opportunityUpdate: {
    title: "Edit peluang",
    titleShort: "Edit",
    description: "Ubah deal, pelanggan, atau pendapatan.",
    success: {
      title: "Peluang disimpan",
      description: "Perubahan Anda sudah disimpan.",
    },
  },
  opportunityMove: {
    title: "Pindah tahap",
    titleShort: "Pindah",
    description:
      "Pindahkan peluang ke tahap lain. Probabilitas tahap yang dipakai, kecuali Anda mengisi sendiri.",
    success: {
      title: "Tahap diubah",
      description: "Peluang sudah pindah ke tahap baru.",
    },
  },
  opportunityWon: {
    title: "Tandai menang",
    titleShort: "Menang",
    description: "Tutup deal sebagai menang.",
    success: {
      title: "Deal menang",
      description: "Peluang ini ditandai menang.",
    },
    widget: {
      consequence: "Peluang pindah ke tahap menang dengan probabilitas 100%.",
    },
  },
  opportunityLost: {
    title: "Tandai kalah",
    titleShort: "Kalah",
    description: "Tutup deal sebagai kalah dan catat alasannya.",
    success: {
      title: "Ditandai kalah",
      description: "Peluang ini ditutup sebagai kalah.",
    },
    widget: {
      consequence:
        "Peluang keluar dari pipeline terbuka. Anda bisa membukanya kembali nanti.",
    },
  },
  opportunityReopen: {
    title: "Buka kembali",
    titleShort: "Buka kembali",
    description:
      "Kembalikan peluang yang menang atau kalah ke pipeline terbuka.",
    success: {
      title: "Dibuka kembali",
      description: "Peluang ini terbuka lagi.",
    },
    widget: {
      consequence:
        "Peluang terbuka lagi di tahapnya. Peluang yang menang kembali ke tahap terakhir sebelum menang.",
    },
  },
  opportunityQuote: {
    title: "Penawaran baru",
    titleShort: "Penawaran",
    description:
      "Buat draf penawaran untuk peluang ini. Jika belum ada kontak terhubung, kontak baru dibuat dari data pelanggan.",
    success: {
      title: "Penawaran dibuat",
      description: "Draf penawaran sudah terhubung ke peluang.",
    },
    widget: {
      consequence:
        "Membuat draf penawaran untuk pelanggan. Tambahkan item lalu kirim dari halaman penawaran.",
    },
  },
  activityCreate: {
    title: "Jadwalkan aktivitas",
    titleShort: "Jadwalkan",
    description: "Rencanakan langkah berikutnya untuk sebuah peluang.",
    success: {
      title: "Aktivitas dijadwalkan",
      description: "Aktivitas tampil di peluang dan di daftar aktivitas Anda.",
    },
  },
  activityList: {
    title: "Aktivitas",
    titleShort: "Aktivitas",
    description: "Telepon, email, rapat, dan tugas di seluruh pipeline Anda.",
    success: {
      title: "Aktivitas dimuat",
      description: "Aktivitas Anda sudah terbaru.",
    },
    widget: {
      presetOverdue: "Terlambat milik saya",
      presetToday: "Hari ini",
      presetWeek: "Minggu ini",
      empty: "Tidak ada aktivitas yang cocok.",
      markDone: "Selesai",
    },
  },
  activityDone: {
    title: "Tandai aktivitas selesai",
    titleShort: "Selesai",
    description: "Catat bahwa aktivitas ini sudah dilakukan.",
    success: {
      title: "Aktivitas selesai",
      description: "Aktivitas pindah ke riwayat peluang.",
    },
  },
  activityUpdate: {
    title: "Edit aktivitas",
    titleShort: "Edit",
    description: "Ubah jenis, ringkasan, tenggat, atau penanggung jawab.",
    success: {
      title: "Aktivitas disimpan",
      description: "Perubahan Anda sudah disimpan.",
    },
  },
  pipelineReport: {
    figures: "Metrik alur penjualan",
    period: "Periode laporan",
    allSalespeople: "Semua staf penjualan",
    title: "Analisis pipeline",
    titleShort: "Analisis",
    description:
      "Pipeline terbuka per tahap, deal menang dan kalah dalam suatu periode, rasio menang, dan lama hari sampai menang, per tenaga penjual.",
    success: {
      title: "Analisis dimuat",
      description: "Angka dihitung dari peluang Anda.",
    },
    widget: {
      platformTitle: "Pelanggan situs",
      platformHint:
        "Dihitung dari pembayaran nyata: setiap akun yang pada periode ini memulai checkout, membayar pertama kali, atau membatalkannya.",
      platformStarted: "Checkout dimulai",
      platformNewCustomers: "Pelanggan baru yang membayar",
      platformOpen: "Menunggu pembayaran",
      platformAbandoned: "Checkout ditinggalkan",
      platformRevenue: "Penjualan situs",
      openPipeline: "Pipeline terbuka",
      closed: "Ditutup dalam periode",
      noOwner: "Belum ditugaskan",
      empty: "Belum ada peluang.",
      days: "{{days}} hari",
    },
  },
  widget: {
    sectionMore: "Detail lainnya",
    back: "Kembali",
    cancel: "Batal",
    save: "Simpan",
    create: "Buat",
    confirm: "Konfirmasi",
    openOpportunity: "Buka peluang",
    openPipeline: "Buka pipeline",
    noValue: "Belum diisi",
  },
};
