import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Lampiran",
    description:
      "Di alat, masukkan jalur atau referensi file yang tersimpan (@path).",
  },
  replyProtection: {
    allowSecondReply: "Izinkan balasan kedua",
    secondReplyReason: "Alasan mengirim balasan kedua",
  },
  tags: {
    supportTickets: "Tiket dukungan",
    bugReports: "Laporan bug",
    featureRequests: "Usulan fitur",
    supportQueue: "Antrean dukungan",
  },

  enums: {
    assignee: {
      me: "Ditugaskan ke saya",
      unassigned: "Belum ditugaskan",
    },
    category: {
      bug: "Bug",
      featureRequest: "Usulan fitur",
      question: "Pertanyaan",
      billing: "Tagihan",
      other: "Lainnya",
    },
    author: {
      user: "Pelanggan",
      support: "Dukungan",
      note: "Catatan internal",
    },
    replyKind: {
      reply: "Balasan ke pelanggan",
      note: "Catatan internal",
      userEmail: "Email dari pelanggan",
    },
  },

  /** Contact status values, labelled in this scope too. */
  status: {
    new: "Terbuka",
    inProgress: "Sedang diproses",
    waitingForUser: "Menunggu pelanggan",
    resolved: "Terselesaikan",
    closed: "Ditutup",
  },
  /** Contact priority values, labelled in this scope too. */
  priority: {
    low: "Rendah",
    medium: "Sedang",
    high: "Tinggi",
    urgent: "Mendesak",
  },
  /** Contact form subjects, labelled in this scope too. */
  subject: {
    helpSupport: "Bantuan dan dukungan",
    generalInquiry: "Pertanyaan umum",
    technicalSupport: "Bantuan teknis",
    accountQuestion: "Pertanyaan seputar akun",
    billingQuestion: "Pertanyaan seputar tagihan",
    salesInquiry: "Pertanyaan seputar penjualan",
    featureRequest: "Usulan fitur",
    bugReport: "Laporan bug",
    feedback: "Masukan",
    complaint: "Keluhan",
    partnership: "Kemitraan",
    investment: "Investasi",
    other: "Lainnya",
  },

  fields: {
    assignee: "Ditugaskan ke",
    supportAgents: "Tim dukungan",
    accessToken: {
      label: "Token akses",
      description:
        "Dari tautan tiket di email dukungan. Membuka tiket ini saja tanpa masuk akun.",
    },
    id: "ID",
    ticketId: {
      label: "Tiket",
      description: "Nomor tiket seperti T-42, atau ID tiket.",
      placeholder: "T-42",
    },
    ticketRef: "Tiket",
    ticketUrl: "Tautan tiket",
    title: "Judul",
    category: "Kategori",
    status: "Status",
    priority: "Prioritas",
    subject: "Subjek formulir kontak",
    messageCount: "Pesan",
    lastMessagePreview: "Pesan terakhir",
    lastMessageAuthor: "Terakhir dari",
    lastActivityAt: "Aktivitas terakhir",
    createdAt: "Dibuka",
    authorType: "Dari",
    authorName: "Nama",
    body: "Pesan",
    emailDelivered: "Email terkirim",
    emailWaiting: "Email menunggu dikirim",
    sourceMailbox: "Kotak surat",
    requesterName: "Pelanggan",
    requesterEmail: "Email",
    isGuest: "Tamu",
    waitingOnSupport: "Perlu dibalas",
    userId: "ID pengguna",
    leadId: "ID lead",
    locale: "Bahasa",
    page: "Dikirim dari halaman",
  },

  list: {
    title: "Tiket dukungan saya",
    titleShort: "Tiket dukungan",
    description:
      "Laporan bug, usulan fitur, dan pertanyaan Anda ke tim dukungan, lengkap dengan status dan balasan terakhir. Cek jawabannya di sini, tidak perlu buka kotak masuk.",
    openCount: "Tiket terbuka",
    status: {
      label: "Status",
      description: "Tampilkan hanya tiket dengan status ini.",
      placeholder: "Semua status",
    },
    success: {
      title: "Tiket dimuat",
      description: "Tiket dukungan Anda sudah terbaru.",
    },
  },

  detail: {
    title: "Tiket dukungan",
    titleShort: "Tiket",
    description:
      "Salah satu tiket dukungan Anda dengan percakapan lengkap: pesan Anda dan setiap balasan dari tim dukungan.",
    success: {
      title: "Tiket dimuat",
      description: "Seluruh percakapan ditampilkan.",
    },
  },

  reply: {
    title: "Balas tiket dukungan",
    titleShort: "Balas",
    description:
      "Tambahkan pesan ke salah satu tiket dukungan Anda. Tiket yang sudah selesai atau ditutup akan terbuka lagi, dan tim dukungan menerima pesan Anda. AI hanya mengirimnya jika orangnya meminta atau setuju, tidak pernah tentang dirinya atau kontennya, tanpa mengarang. Orangnya membaca seluruh teks dan mengonfirmasinya dulu.",
    message: {
      label: "Pesan",
      description: "Hal yang ingin Anda sampaikan ke tim dukungan.",
      placeholder: "Tulis balasan Anda…",
    },
    response: {
      success:
        "Pesan Anda sudah masuk ke tiket {{ticketRef}}. Tim dukungan sudah menerimanya.",
    },
    success: {
      title: "Pesan terkirim",
      description: "Tim dukungan sudah menerima pesan Anda.",
    },
  },

  resolve: {
    title: "Tandai tiket dukungan sudah beres",
    titleShort: "Tandai beres",
    description:
      "Konfirmasi bahwa salah satu tiket dukungan Anda sudah beres. Statusnya jadi selesai; kirim pesan lagi untuk membukanya kembali. AI hanya melakukannya jika orangnya bilang sudah beres atau memintanya.",
    response: {
      success:
        "Tiket {{ticketRef}} sudah selesai. Tulis lagi kapan saja untuk membukanya kembali.",
    },
    success: {
      title: "Tiket selesai",
      description:
        "Senang semuanya sudah jalan. Tiket ditutup sebagai selesai.",
    },
  },

  autoResolve: {
    title: "Selesaikan otomatis tiket tanpa balasan",
    titleShort: "Selesaikan tiket otomatis",
    description:
      "Menyelesaikan tiket yang belum dibalas setelah semua tugas terkait selesai.",
    dryRun: {
      label: "Uji coba",
      description:
        "Hanya hitung tiket yang jatuh tempo, tanpa mengubah apa pun.",
    },
    resolved: "Diselesaikan",
    due: "Jatuh tempo",
    success: {
      title: "Pemeriksaan selesai",
      description: "Tiket dukungan yang memenuhi syarat telah diproses.",
    },
    taskName: "Tiket dukungan: selesaikan otomatis",
    taskDescription:
      "Menyelesaikan tiket yang belum dibalas setelah semua tugas terkait selesai.",
  },

  feedback: {
    impactLabel: "Dampak masukan",
    tasksLabel: "Tugas Proyek terkait",
    stateLabel: "Hadiah untuk masukan",
    grantedLabel: "Kredit yang diberikan",
    summaryLabel: "Perubahan yang dirilis",
    summaryHelp:
      "Jelaskan perubahan dalam bahasa pelapor. Pelapor akan melihat teks ini. Hadiah baru dibayarkan setelah teks ini diisi.",
    tasksHelp:
      "Ganti tautan dengan daftar ID tugas ini. Kirim daftar kosong untuk menghapus semua tautan.",
    topUpLabel: "Tambahan kredit yang dijanjikan",
    topUpHelp:
      "Penuhi janji sebelumnya dengan memberikan selisih dari hadiah lama.",
    legacyGrantLabel: "Hadiah masukan sebelumnya",
    legacyGrantHelp:
      "Tautkan hadiah lama terverifikasi yang dicatat tanpa referensi tiket.",
    invalidTasks: "Satu atau beberapa tugas Proyek tidak ditemukan.",
    invalidLegacyGrant:
      "Transaksi ini bukan pemberian hadiah masukan yang sah untuk pelapor.",
    impact: {
      criticalBug: "Bug kritis (1.500)",
      bug: "Perbaikan bug (800)",
      feature: "Fitur dirilis (400)",
      smallFix: "Perbaikan kecil pada antarmuka atau teks (200)",
      none: "Pertanyaan, duplikat, atau masalah yang sudah diketahui (0)",
    },
    state: {
      unclassified: "Dampak belum ditentukan",
      noReward: "Tidak ada hadiah",
      needsAccount: "Akun pelapor diperlukan",
      needsTasks: "Belum ada tugas terkait",
      needsSummary: "Perubahan yang dirilis belum diisi",
      waiting: "Menunggu rilis",
      legacyPaid: "Sudah diberikan sesuai aturan lama",
      granted: "Kredit sudah diberikan",
    },
    shipped: "Perubahan untuk laporan Anda “{{title}}” sudah tersedia.",
    credited: "+{{amount}} kredit untuk masukan Anda. Terima kasih!",
    save: "Simpan data masukan",
    linkTask: "Tautkan tugas",
    unlinkTask: "Lepas tautan “{{title}}”",
    unavailableTask: "Tugas tidak tersedia",
    empty: "Tidak ada",
  },

  notes: {
    feedbackNoAccount:
      "Tiket ini tidak terhubung ke akun yang bisa menerima kredit.",
  },
  mailSync: {
    customer: "Email pelanggan",
    reviewedMatches:
      "Kecocokan yang sudah diperiksa (satu tiket dan Message-ID per baris)",
    title: "Masukkan balasan dari kotak surat ke tiket",
    titleShort: "Sinkron email tiket",
    description:
      "Membuat tiket dari email yang masuk ke alamat dukungan dan menambahkan balasan dari kotak surat tim. Mencari utas email terlebih dahulu, lalu tiket terbuka dari pengirim yang sama. Email tidak ditandai sebagai sudah dibaca.",
    dryRun: {
      label: "Uji coba",
      description:
        "Hanya laporkan apa yang akan dimasukkan, tanpa mengubah apa pun.",
    },
    days: {
      label: "Hari ke belakang",
      description:
        "Berapa hari ke belakang kedua folder dibaca. 2 untuk putaran biasa, lebih banyak untuk mengisi tiket lama.",
    },
    mailboxes: "Kotak surat",
    listed: "Email ditemukan",
    repliesFiled: "Balasan dimasukkan",
    answersFiled: "Tanggapan pelanggan dimasukkan",
    alreadyOnTicket: "Sudah ada di tiket",
    unsubscribed: "Berhenti langganan dari balasan",
    ticketRefs: "Tiket",
    failedMailboxes: "Kotak surat tak terjangkau",
    success: {
      title: "Kotak surat tersinkron",
      description: "Setiap balasan ke pelanggan ada di tiketnya.",
    },
    taskName: "Tiket dukungan: sinkron balasan kotak surat",
    taskDescription:
      "Setiap 5 menit: memasukkan ke tiket balasan yang dikirim dari kotak surat dukungan dan tanggapan pelanggan atasnya.",
    errors: {
      notConfigured: "Instance ini belum punya kotak masuk dukungan.",
      mailbox: "Kotak surat dukungan tidak bisa dibaca. Periksa log error.",
    },
  },
  mailIntake: {
    title: "Masukkan balasan email pelanggan ke tiket",
    titleShort: "Email tiket",
    description:
      "Membaca email belum dibaca di kotak masuk dukungan yang membawa kode tiket seperti [#T-42]. Jika pengirimnya pelanggan pemilik tiket, teks barunya masuk ke tiket sebagai pesannya, tiket dibuka lagi dan email ditandai sudah dibaca. Email lain tetap belum dibaca. Berjalan setiap 5 menit.",
    dryRun: {
      label: "Uji coba",
      description:
        "Hanya laporkan apa yang akan dimasukkan, tanpa mengubah apa pun.",
    },
    limit: {
      label: "Email per putaran",
      description:
        "Berapa email tiket terbaru yang belum dibaca dibaca dalam satu putaran.",
    },
    scanned: "Email dibaca",
    filed: "Masuk ke tiket",
    skipped: "Dibiarkan belum dibaca",
    ticketRefs: "Tiket",
    success: {
      title: "Kotak masuk diperiksa",
      description: "Balasan pelanggan sudah ada di tiket mereka.",
    },
    taskName: "Tiket dukungan: masukkan balasan email",
    taskDescription:
      "Setiap 5 menit: memasukkan balasan pelanggan dari kotak masuk dukungan ke tiket mereka.",
    errors: {
      notConfigured: "Instance ini belum punya kotak masuk dukungan.",
      mailbox: "Kotak masuk dukungan tidak bisa dibaca. Periksa log error.",
    },
  },
  admin: {
    workflow: {
      byPerson: "Waktu tunggu per orang",
      byTicket: "Lihat setiap permintaan",
      waitingPeople: "Orang yang menunggu jawaban: {{count}}",
      replyHistory: "Riwayat waktu tanggapan",
      allFigures: "Tampilkan semua angka",
      more: "Lainnya",
      moreViews: "Tampilan lainnya",
      waitingNow: "Permintaan yang menunggu jawaban: {{count}}",
      longestCurrentWait: "Waktu tunggu terlama: {{duration}}",
      answerOldest: "Jawab permintaan terlama",
      sendAndSolve: "Kirim jawaban dan tandai selesai",
      longestReplyTimes: "Waktu tunggu terlama untuk balasan pertama",
      replyTimes: "Waktu hingga balasan pertama",
      averageReplyTime: "Rata-rata waktu hingga balasan pertama",
      replyTimeScope:
        "Semua permintaan dukungan yang dibuka pada periode ini. Balasan pertama yang dihitung: {{count}}.",
      otherMessages: "Catatan internal atau email masuk",
      previousMessages: "Pesan sebelumnya",
      requestDetails: "Detail permintaan",
      sendAndWait: "Kirim balasan dan tunggu",
      nowWaiting: "Sekarang kamu menunggu balasan pelanggan.",
      currentStatus: "Status saat ini: {{status}}",
      shortMessage: "Tulis minimal dua karakter.",
      reasonRequired: "Tulis alasan kamu perlu membalas lagi.",
      openRequest: "Buka permintaan",
      updateSaved: "Perubahan tersimpan.",
    },
    list: {
      waitingSince: "Waktu tunggu",
      title: "Antrean dukungan",
      titleShort: "Antrean dukungan",
      description:
        "Semua tiket dukungan dari formulir kontak dan alat kontak AI. Saring menurut status, kategori, dan prioritas, lalu buka tiket untuk membalas.",
      openTickets: "Tiket terbuka",
      completedTickets: "Selesai atau ditutup",
      countsByStatus: "Tiket per status",
      summary:
        "{{open}} terbuka · {{waiting}} menunggu pelanggan · {{done}} selesai",
      empty: "Tidak ada tiket yang cocok dengan filter ini.",
      search: {
        label: "Cari",
        description: "Nama, email, isi pesan, atau nomor tiket.",
        placeholder: "T-42, nama, atau teks…",
      },
      category: {
        label: "Kategori",
        description: "Tampilkan hanya kategori ini.",
        placeholder: "Semua kategori",
      },
      priority: {
        label: "Prioritas",
        description: "Tampilkan hanya prioritas ini.",
        placeholder: "Semua prioritas",
      },
      assignee: {
        label: "Penanggung jawab",
        description:
          "Tampilkan tiket yang ditugaskan ke Anda atau belum ke siapa pun.",
        placeholder: "Siapa saja",
      },
      presets: {
        mine: "Tiket saya",
        unassigned: "Belum ditugaskan",
        needsReply: "Perlu dibalas",
        waiting: "Menunggu pelanggan",
        bugs: "Bug",
        features: "Usulan fitur",
      },
      success: {
        title: "Antrean dimuat",
        description: "Antrean dukungan sudah terbaru.",
      },
    },
    detail: {
      title: "Tiket dukungan (tampilan tim dukungan)",
      titleShort: "Tiket",
      description:
        "Tiket seperti yang dilihat tim dukungan: data pelanggan, percakapan lengkap, dan catatan internal.",
      success: {
        title: "Tiket dimuat",
        description: "Percakapan dan catatan ditampilkan.",
      },
    },
    update: {
      assignee: {
        description:
          "Admin dukungan yang menangani tiket. Kosongkan untuk melepas. Balasan pertama pada tiket tanpa penanggung jawab menugaskannya ke orang yang membalas.",
      },
      title: "Perbarui tiket dukungan",
      titleShort: "Perbarui tiket",
      description: "Ubah status, prioritas, atau kategori tiket.",
      status: {
        description: "Status baru. Pelanggan melihatnya di tiket mereka.",
      },
      priority: {
        description: "Seberapa mendesak ini bagi tim dukungan.",
      },
      category: {
        description: "Bug, usulan fitur, pertanyaan, tagihan, atau lainnya.",
      },
      success: {
        title: "Tiket diperbarui",
        description: "Perubahan sudah disimpan.",
      },
    },
    reply: {
      title: "Balas tiket dukungan (tim dukungan)",
      titleShort: "Balas",
      description:
        "Jawab tiket pelanggan: balasan disimpan di tiket dan dikirim ke email mereka beserta tautan tiketnya. Pilih jenis 'catatan' untuk catatan internal, atau 'email dari pelanggan' untuk mencatat email yang dikirim pelanggan. Email dikirim dari kotak surat tim dukungan, jadi jawaban pelanggan kembali ke tim dukungan. Tim dukungan menjawab tiket dengan alat ini.",
      body: {
        label: "Pesan",
        description: "Balasan, catatan, atau isi email dari pelanggan.",
        placeholder: "Tulis balasan…",
      },
      kind: {
        label: "Jenis",
        description:
          "Balasan dikirim ke email pelanggan. Catatan internal hanya untuk tim dukungan. Email dari pelanggan mencatat email yang mereka kirim.",
      },
      status: {
        label: "Status sesudahnya",
        description:
          "Biarkan kosong: balasan mengubah status ke 'menunggu pelanggan', email pelanggan yang dicatat membuka tiket lagi, catatan tidak mengubah status.",
      },
      response: {
        mailed:
          "Balasan tersimpan di {{ticketRef}} dan sudah dikirim ke email pelanggan.",
        noAddress:
          "Balasanmu untuk {{ticketRef}} sudah disimpan. Tidak ada email yang dikirim.",
        mailWaiting:
          "Balasan tersimpan di {{ticketRef}}, emailnya belum terkirim. Kotak surat sudah mencapai batas per jam. Email akan terkirim sendiri begitu ada ruang.",
        mailFailed:
          "Balasan tersimpan di {{ticketRef}}, tetapi email ke pelanggan gagal terkirim. Periksa log error lalu kirim ulang.",
        note: "Catatan internal tersimpan di {{ticketRef}}.",
        userEmail: "Email pelanggan tercatat di {{ticketRef}}.",
      },
      success: {
        title: "Tersimpan di tiket",
        description: "Pesan sudah masuk ke tiket.",
      },
    },
  },

  staffNotifications: {
    title: "Notifikasi untuk tim dukungan",
    queued: "Dalam antrean",
    claimed: "Sedang dikirim",
    accepted: "Diterima oleh server email",
    deferred: "Menunggu percobaan ulang",
    unknown: "Penerimaan SMTP belum diketahui · menunggu peninjauan",
    failed: "Ditolak oleh SMTP",
    skipped: "Notifikasi dilewati",
    legacy: "Tidak ada riwayat notifikasi",
    downstreamFailure: "Pengiriman lanjutan gagal",
    downstreamDelay: "Pengiriman lanjutan tertunda",
  },
  widget: {
    customerAccount: "Akun pelanggan",
    noPlan: "Tidak ada paket aktif",
    noEarlierTickets: "Tidak ada tiket sebelumnya",
    exportConversation: "Unduh percakapan dengan pelanggan",
    attachedChat: "Percakapan terlampir (dibagikan oleh pengguna)",
    attachedChatFiles: "Lampiran",
    customerSupportActivity: "Tiket bantuan",
    unassigned: "Tidak ada",
    assigneeMe: "{{name}} (saya)",
    loading: "Memuat tiket…",
    you: "Anda",
    supportBy: "Dukungan · {{name}}",
    noteBy: "Catatan internal · {{name}}",
    waitingForYou: "Menunggu balasan Anda",
    waitingHint:
      "Tim dukungan sudah menjawab. Kalau masalahnya belum beres, balas di bawah dan tiket akan terbuka lagi.",
    markSolved: "Sudah beres",
    autoResolveHint:
      "Jika semua tugas terkait sudah selesai, tiket dapat ditandai selesai setelah {{days}} hari tanpa balasan.",
    backToList: "Semua tiket",
    openedOn: "Dibuka {{date}}",
    send: "Kirim",
    sending: "Mengirim…",
    save: "Simpan",
    saving: "Menyimpan…",
    replyHint: "Tim dukungan langsung melihat balasan Anda.",
    reopenHint: "Tiket ini sudah ditutup. Membalas akan membukanya lagi.",
    filters: {
      all: "Semua",
      open: "Terbuka",
      waiting: "Menunggu Anda",
      done: "Selesai",
    },
    newTicket: "Tiket baru",
    emptyTitle: "Belum ada tiket dukungan",
    emptyHint:
      "Laporan bug, usulan fitur, dan pertanyaan yang Anda kirim ke tim dukungan akan muncul di sini, lengkap dengan setiap balasannya.",
    openTicket: "Buka tiket {{ticketRef}}",
    guest: "Tamu",
    noEmail: "Email tidak diisi",
    noPriority: "Tanpa prioritas",
    account: "Akun",
    requester: "Pelanggan",
    triage: "Triase",
    mailDelivered: "Terkirim ke email pelanggan",
    mailWaiting: "Belum terkirim, akan terkirim sendiri",
    mailFailed: "Email ke pelanggan gagal terkirim",
    sentByMail: "Dikirim lewat email dari {{mailbox}}",
    receivedByMail: "Diterima lewat email di {{mailbox}}",
    composer: {
      reply: {
        placeholder: "Balas pelanggan…",
        send: "Kirim balasan",
        hint: "Dikirim ke {{email}} dan disimpan di tiket.",
        noEmail:
          "Alamat email belum tercatat. Balasanmu akan disimpan di sini.",
      },
      note: {
        placeholder: "Catatan untuk tim dukungan…",
        send: "Simpan catatan",
      },
      userEmail: {
        placeholder: "Tempel email dari pelanggan…",
        send: "Catat email pelanggan",
      },
    },
  },

  email: {
    reply: {
      subject: "{{tag}} Re: {{title}}",
      title: "Jawaban atas permintaan dukungan Anda ({{ticketRef}})",
      notice: "Tim dukungan sudah membalas tiketmu.",
      previewText: "Balasan baru untuk: {{title}}",
      cta: "Lihat jawaban dukungan",
      credited:
        "Hadiah masukan Anda untuk {{ticketRef}}: +{{amount}} kredit, masuk ke akun Anda pada {{date}}.",
      answerHint:
        "Masih ada pertanyaan? Balas email ini atau tulis di halaman tiket. Nomor tiket {{ticketRef}} tetap ada di subjek, sehingga balasan Anda masuk ke tiket yang benar.",
    },
    userMessage: {
      subject: "{{tag}} Pesan baru dari {{name}}: {{title}}",
      title: "Pesan baru di tiket {{ticketRef}}",
      previewText: "{{name}} menulis di tiketnya",
      intro: "{{name}} menambahkan pesan ke tiket {{ticketRef}} ({{title}}):",
      cta: "Buka tiket",
    },
  },

  emailTemplates: {
    category: "Tiket dukungan",
    reply: {
      name: "Balasan tiket dukungan",
      description:
        "Jawaban tim dukungan untuk pelanggan, dengan tautan tiket dan nomor tiket di subjek.",
    },
    userMessage: {
      name: "Tiket dukungan: pesan baru dari pelanggan",
      description:
        "Memberi tahu tim dukungan bahwa pelanggan menambahkan pesan ke tiketnya.",
    },
  },

  errors: {
    assigneeNotSupport: "Hanya admin dukungan yang bisa menangani tiket.",
    ticketNotFound: "Tiket {{ticketId}} tidak ditemukan untuk akun ini.",
    noSuchTicket:
      "Tiket {{ticketId}} tidak ada. Yang terbaru adalah {{newest}}.",
    attachmentNotForTools:
      "Alat tidak bisa membuka file di tiket. Buka tiket {{ticketId}} di browser untuk mengunduhnya.",
    attachmentNotFound: "Tiket {{ticketId}} tidak memiliki file ini.",
    ticketNotFoundStaff:
      "Tiket {{ticketId}} bukan milik akun ini. Staf membuka tiket apa pun dengan support-ticket-admin.",
    database: "Tiket tidak bisa dibaca atau disimpan: {{error}}",
    messageNotSaved: "Pesan tidak tersimpan. Coba lagi.",
    nothingToUpdate: "Isi status, prioritas, atau kategori yang ingin diubah.",
    validation: {
      title: "Periksa isian Anda",
      description: "Beberapa kolom kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat tiket dukungan Anda.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Akun Anda tidak bisa membuka ini.",
    },
    notFound: {
      title: "Tiket tidak ditemukan",
      description: "Tiket ini tidak ada atau milik orang lain.",
    },
    serverError: {
      title: "Error server",
      description: "Ada masalah di sisi kami. Coba lagi sebentar lagi.",
    },
    unknown: {
      title: "Error tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Kirim atau buang pesan Anda dulu.",
    },
    conflict: {
      title: "Tiket berubah",
      description:
        "Seseorang memperbarui tiket ini. Muat ulang lalu coba lagi.",
    },
  },
};
