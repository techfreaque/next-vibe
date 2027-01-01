import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Lampiran",
    hint: "Pilih atau seret hingga {{count}} dokumen atau gambar dengan ukuran total maksimal {{size}}.",
    description:
      "Di alat, masukkan jalur atau referensi file yang tersimpan (@path).",
    invalid: "Pilih dokumen atau gambar dengan format yang didukung.",
    tooLarge: "Ukuran total lampiran maksimal {{size}}.",
    unreadable: "Lampiran tidak dapat dibaca.",
    tooMany: "Pilih maksimal {{count}} file.",
    remove: "Hapus lampiran",
  },
  dailyMail: {
    previous: "Perbandingan dengan periode sebelumnya",
    action:
      "Tinjau galat baru dan peringatan keuangan sebelum mengambil tindakan berdasarkan angka ini.",
    subject: "Status harian",
    window: "Status platform selama {{hours}} jam terakhir",
    generated: "Dibuat",
    skipped: "Bagian yang dilewati",
    failed: "gagal",
    missing: "Tabel {{table}} tidak tersedia",
    finance: "Keuangan",
    signups: "Pendaftaran",
    subscriptions: "Langganan",
    credits: "Kredit",
    funnel: "Tahapan konversi",
    incidents: "Insiden tugas",
    tasks: "Eksekusi cron",
    errors: "Kesalahan produksi",
    newUsers: "Pengguna baru",
    totalUsers: "Total pengguna",
    automated:
      "Pendaftaran otomatis: {{count}} (termasuk dalam jumlah pengguna baru)",
    wave: "Sekelompok akun yang mendaftar serentak kini berbagi kredit gratis: {{count}} akun, {{wave}}. Batalkan: {{command}}",
    activeSubs: "Langganan aktif",
    newSubs: "Baru",
    canceled: "Dibatalkan",
    spent: "Kredit terpakai: {{credits}} ({{events}} peristiwa penggunaan)",
    purchased: "Kredit dibeli",
    visits: "Kunjungan",
    chats: "Percakapan",
    signup: "Pendaftaran",
    paid: "Pembayaran",
    retained: "Tetap aktif",
    opened: "Dibuka dalam periode ini",
    open: "Masih terbuka",
    runs: "Eksekusi",
    failedRuns: "Gagal atau kehabisan waktu",
    distinct: "Kesalahan berbeda: {{count}} ({{total}} kejadian)",
    occurrences: "{{count}} kejadian",
  },
  category: "Kotak surat platform",
  tag: "Kotak surat platform",

  task: {
    description:
      "Susun laporan status internal harian dan kirim dari kotak surat platform.",
  },

  send: {
    title: "Kirim email platform",
    titleShort: "Kirim email",
    description:
      "Kirim satu email transaksional dari kotak surat platform dan simpan di folder Terkirim.",
    container: {
      title: "Kirim email platform",
      description:
        "Satu pesan untuk satu penerima. Setelah terkirim, pesan masuk ke folder Terkirim.",
    },
    fields: {
      to: {
        label: "Penerima",
        description: "Satu alamat email",
        placeholder: "name@example.com",
      },
      subject: {
        label: "Subjek",
        description: "Subjek email",
        placeholder: "Apa isi pesannya?",
      },
      body: {
        label: "Pesan",
        description: "Isi pesan dalam teks biasa",
        placeholder: "Tulis pesan...",
      },
      html: {
        label: "Isi pesan dalam HTML",
        description: "Versi HTML sederhana (opsional)",
        placeholder: "<p>HTML opsional</p>",
      },
    },
    response: {
      messageId: "ID pesan",
      from: "Dari",
      to: "Sampai",
      storedInSent: "Disimpan di Terkirim",
      sentFolder: "Folder Terkirim",
      sentLastHour: "Terkirim dalam satu jam terakhir",
      rateLimitPerHour: "Batas per jam",
      waiting: "Menunggu dikirim",
    },
    widget: {
      submit: "Kirim email",
      submitting: "Mengirim...",
      sent: "Email terkirim",
      filed: "Tersimpan di Terkirim",
      waiting:
        "Belum terkirim: batas per jam tercapai. Email akan terkirim sendiri.",
      notFiled: "Email terkirim, tetapi gagal disimpan di Terkirim.",
      yes: "Ya",
      no: "Tidak",
    },
    success: {
      title: "Email terkirim",
      description: "Server email telah menerima pesan.",
    },
  },

  inbox: {
    folders: {
      inbox: "Kotak masuk",
      sent: "Terkirim",
    },
    title: "Kotak masuk platform",
    titleShort: "Kotak masuk platform",
    description:
      "Tampilkan pesan terbaru dalam folder INBOX kotak surat platform.",
    container: {
      title: "Kotak masuk platform",
      description:
        "Pesan terbaru tampil lebih dulu. Membuka pesan tidak mengubah statusnya menjadi dibaca.",
    },
    fields: {
      limit: {
        label: "Batas",
        description: "Jumlah pesan yang ditampilkan (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Sebelum UID",
        description:
          "Tampilkan pesan yang lebih lama dari UID ini. Kosongkan untuk melihat pesan terbaru.",
      },
      unreadOnly: {
        label: "Hanya yang belum dibaca",
        description: "Tampilkan hanya pesan yang belum dibaca.",
      },
      folder: {
        label: "Folder",
        description:
          "Folder surat yang ditampilkan (Kotak masuk atau Terkirim)",
      },
    },
    response: {
      nextBeforeUid: "Batas UID untuk halaman berikutnya",
      address: "Kotak surat",
      messages: {
        forwardedFrom: "Diteruskan dari {{sender}}",
        forwardedFromLabel: "Pengirim asli",
        title: "Pesan",
        uid: "UID",
        from: "Dari",
        subject: "Subjek",
        date: "Tanggal",
        snippet: "Cuplikan",
        unread: "Belum dibaca",
      },
    },
    widget: {
      clearFilters: "Hapus filter",
      search: "Cari email",
      previousPage: "Pesan lebih baru",
      nextPage: "Pesan lebih lama",
      submit: "Muat ulang kotak masuk",
      submitting: "Memuat...",
      empty: "Tidak ada pesan",
      emptyDescription: "Tidak ada pesan yang cocok dengan filter ini.",
      unread: "Belum dibaca",
      noSubject: "(tanpa subjek)",
      open: "Dibuka",
    },
    success: {
      title: "Kotak masuk dimuat",
      description: "Pesan dari kotak surat platform berhasil dimuat.",
    },
  },

  message: {
    attachmentExport: {
      title: "Simpan lampiran email",
      description:
        "Jalankan mail-read-attachment di CLI dengan UID pesan, nilai UIDVALIDITY kotak masuk, dan ID bagian dari mail-read.",
      done: "Lampiran disimpan",
    },
    title: "Baca email platform",
    titleShort: "Baca email",
    description:
      "Ambil satu pesan dari folder INBOX kotak surat platform berdasarkan UID.",
    container: {
      title: "Baca email platform",
      description: "Lihat isi lengkap sebuah pesan. Status dibaca tetap sama.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "UID pesan dari daftar kotak masuk",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "Dari",
      to: "Sampai",
      subject: "Subjek",
      date: "Tanggal",
      messageId: "ID pesan",
      unread: "Belum dibaca",
      bodyText: "Isi pesan",
      attachments: {
        title: "Lampiran",
        partId: "ID bagian",
        filename: "Nama file",
        mimeType: "Tipe MIME",
        size: "Ukuran",
      },
    },
    widget: {
      submit: "Baca pesan",
      submitting: "Memuat...",
      unread: "Belum dibaca",
      noSubject: "(tanpa subjek)",
      unnamedAttachment: "(lampiran tanpa nama)",
    },
    success: {
      title: "Pesan dimuat",
      description: "Pesan dari kotak surat platform berhasil diambil.",
    },
  },

  report: {
    title: "Laporan status harian",
    titleShort: "Laporan harian",
    description:
      "Susun laporan platform untuk 24 jam terakhir dan kirim dari kotak surat platform.",
    container: {
      title: "Laporan status harian",
      description:
        "Pendaftaran, langganan, pemakaian kredit, corong konversi, insiden tugas, dan kesalahan. Format teks biasa.",
    },
    fields: {
      to: {
        label: "Penerima",
        description:
          "Kosongkan untuk memakai alamat laporan yang sudah ditetapkan.",
        placeholder: "name@example.com",
      },
      dryRun: {
        label: "Pratinjau saja",
        description: "Susun laporan tanpa mengirimnya.",
      },
    },
    response: {
      subject: "Subjek",
      body: "Laporan",
      recipient: "Penerima",
      sent: "Terkirim",
      sections: "Bagian yang disertakan",
      skippedSections: "Bagian yang dilewati",
    },
    widget: {
      submit: "Kirim laporan",
      submitting: "Menyusun...",
      sent: "Laporan terkirim",
      preview: "Pratinjau",
    },
    success: {
      title: "Laporan siap",
      description: "Laporan status harian selesai disusun.",
    },
  },

  replyProtection: {
    allowSecondReply: "Izinkan balasan kedua",
    secondReplyReason: "Alasan mengirim balasan kedua",
    answered: "Sudah dibalas",
    inReplyTo: "ID pesan In-Reply-To",
    references: "References",
    referencesDescription:
      "Masukkan ID pesan yang dipisahkan spasi, mulai dari yang terlama. Jika In-Reply-To kosong, ID terakhir menunjukkan pesan yang dibalas.",
  },
  ops: {
    readEInvoice: "Baca sebagai faktur elektronik",
    replyDraft: {
      title: "Simpan draf balasan",
      description: "Menyimpan balasan di folder Draf email untuk ditinjau.",
      folder: "Folder Draf",
      done: "Draf tersimpan",
      submit: "Simpan draf",
      submitting: "Menyimpan draf…",
    },
    unreadCount: "Belum dibaca",
    matchingCount: "Pesan yang cocok",
    uidValidity: {
      label: "Nilai UIDVALIDITY kotak masuk",
      description: "Salin nilai UIDVALIDITY dari daftar kotak masuk.",
    },
    body: {
      label: "Pesan Markdown",
      description:
        "Gunakan judul, daftar, dan tabel. Email juga memuat salinan teks biasa.",
    },
    tagLinks: {
      label: "Beri tag pada tautan penjangkauan",
      description:
        "Tambahkan parameter UTM pada tautan unbottled.ai. Biarkan nonaktif untuk backlink dan artikel.",
    },
    utmCampaign: "Kampanye UTM (opsional)",
    utmContent: "Konten UTM (opsional)",
    markSeen: {
      title: "Tandai email sudah dibaca",
      description:
        "Tandai pesan tertentu di kotak masuk sebagai sudah dibaca berdasarkan UID IMAP.",
      uids: "UID pesan",
      uidDescription: "Salin setiap UID dari daftar kotak masuk.",
      marked: "Sudah ditandai sebagai dibaca",
      missing: "UID yang tidak ditemukan di kotak masuk",
      none: "Tidak ada",
      submit: "Tandai sudah dibaca",
      submitting: "Memperbarui…",
      done: "Status email diperbarui",
      doneDescription:
        "Lihat UID yang berhasil ditandai dan yang tidak ditemukan.",
    },
    suppression: {
      title: "Impor aturan larangan kontak",
      description:
        "Tambahkan aturan alamat dan domain ke daftar larangan kontak bersama.",
      digests: "Sidik jari aturan",
      digestDescription:
        "Masukkan hash SHA-256 dalam huruf kecil untuk aturan yang telah dinormalisasi.",
      accepted: "Aturan diterima",
      added: "Aturan baru ditambahkan",
      submit: "Impor aturan",
      importing: "Mengimpor…",
      done: "Aturan larangan kontak diimpor",
      doneDescription:
        "Aturan yang diterima kini berlaku untuk balasan dari kotak surat dan pengiriman Markdown.",
    },
    ticketRef: {
      label: "Tersimpan di tiket",
      description:
        "Tiket tempat email ini tersimpan sebagai jawaban tim dukungan. Kosong jika subjek tidak menyebut tiket.",
    },
    reply: {
      title: "Balas email",
      description:
        "Kirim balasan Markdown dalam percakapan pesan yang dipilih dari kotak masuk. Jika subjek memuat nomor tiket seperti [#T-42] dan balasan dikirim ke pelanggan tiket itu, balasan juga tersimpan di tiket sebagai jawaban tim dukungan.",
      submit: "Kirim balasan",
    },
    send: {
      title: "Kirim email Markdown",
      description:
        "Kirim pesan dari kotak surat Thea kepada satu penerima. Cantumkan nomor tiket seperti [#T-42] di subjek, maka email juga tersimpan di tiket itu sebagai jawaban tim dukungan.",
      recipient: "Masukkan alamat email penerima.",
    },
    fileInvoice: {
      title: "Catat lampiran email sebagai faktur pemasok",
      titleShort: "Catat faktur lampiran",
      description:
        "Ambil lampiran PDF dari pesan kotak masuk lalu proses lewat alur unggah faktur pemasok (pembacaan, deduplikasi SHA-256, pencocokan bank, draf tagihan).",
      fields: {
        partId: {
          label: "ID bagian lampiran",
          description: "ID bagian lampiran PDF dari mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Perusahaan",
          description: "Perusahaan yang menerima faktur ini.",
        },
        vendorId: {
          label: "Pemasok",
          description: "Pemasok yang mengirim faktur ini.",
        },
        filename: {
          label: "Nama file",
          description:
            "Nama file opsional untuk arsip. Secara bawaan memakai nama lampiran.",
        },
        debitAccountId: {
          label: "Catat ke akun",
          description:
            "Akun beban untuk tagihan ini, atau akun saldo prabayar untuk isi ulang.",
        },
        reference: {
          label: "Nomor faktur",
          description: "Perbaiki jika hasil pembacaan kurang tepat.",
        },
        date: {
          label: "Tanggal faktur",
          description: "Tanggal yang tertera pada faktur.",
        },
        currency: {
          label: "Mata uang",
          description: "Mata uang faktur.",
        },
        grossAmount: {
          label: "Total termasuk pajak",
          description:
            "Total yang ditagih pemasok termasuk pajak dengan titik desimal, mis. 119.00.",
        },
        taxAmount: {
          label: "Pajak",
          description: "Pajak yang tertera di faktur. Isi 0 jika tidak ada.",
        },
        bankDraftBillId: {
          label: "Pembayaran sudah dicatat",
          description:
            "Draf tagihan dari mutasi bank yang masih menunggu faktur ini.",
        },
        dryRun: {
          label: "Baca saja, jangan simpan",
          description:
            "Menampilkan hasil pembacaan dan pembayaran yang cocok tanpa menyimpan tagihan.",
        },
      },
      response: {
        documentSha256: "SHA-256 dokumen",
        outcome: "Hasil",
        extracted: "Dibaca dari PDF",
        issue: "Masalah pembacaan",
        missing: "Masih kurang",
        billId: "Tagihan",
        archivedOriginalId: "Dokumen asli tersimpan",
        bankMatches: "Pembayaran bank yang cocok",
      },
      widget: {
        actionButton: "Catat sebagai faktur pemasok",
        attachmentSummary: "Lampiran",
      },
      success: {
        title: "Lampiran faktur diproses",
        description:
          "Lampiran PDF telah diproses melalui alur unggah faktur pemasok.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "Balasan dengan subjek “{{subject}}” sudah dikirim pada {{time}}.",
    replyReserved:
      "Pengiriman balasan dengan subjek “{{subject}}” dicadangkan pada {{time}}. Pengiriman masih berlangsung atau belum dapat dikonfirmasi.",
    secondReplyReasonRequired: "Masukkan alasan mengirim balasan kedua.",
    invalidReplyHeaders:
      "Gunakan ID pesan yang valid pada In-Reply-To dan References.",
    replyCheckFailed:
      "Balasan tidak dapat diperiksa atau dicadangkan. Tidak ada email yang dikirim.",
    mailDeliveryFailed: "Server email gagal menerima pesan.",
    mailConnectionFailed: "Gagal terhubung ke kotak surat.",
    cannotReply: "Pesan ini harus memiliki tepat satu alamat balasan.",
    replyInvalidMessageId: "Message-ID pesan ini tidak valid.",
    replySelfAddress: "Alamat balasan mengarah ke kotak surat ini.",
    replyOriginalUnresolved:
      "Pesan asli dalam terusan ini tidak dapat diidentifikasi.",
    staleInbox:
      "ID kotak masuk telah berubah. Muat ulang kotak masuk, lalu gunakan ID terbaru.",
    suppressionUnavailable: "Daftar larangan kontak bersama tidak tersedia.",
    suppressedRecipient: "Penerima ada dalam daftar larangan kontak.",
    neverContactRecipient:
      "Alamat ini ada di daftar jangan-hubungi. Tidak ada yang terkirim.",
    unauthorized: {
      title: "Perlu masuk",
      description: "Perlu autentikasi",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Hanya admin yang dapat memakai kotak surat platform.",
    },
    server: {
      title: "Kesalahan server",
      description: "Permintaan ke kotak surat platform gagal.",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak dikenal.",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    notConfigured:
      "Kotak surat platform belum dikonfigurasi. Tetapkan THEA_MAIL_ADDRESS, THEA_MAIL_HOST, dan THEA_MAIL_PASSWORD.",
    invalidRecipient: "Penerima harus berupa satu alamat email yang valid.",
    noRecipient:
      "Belum ada penerima. Masukkan satu alamat atau tetapkan THEA_MAIL_REPORT_TO.",
    smtpFailed: "Server email menolak pesan: {{error}}",
    imapFailed: "Gagal menjangkau kotak surat: {{error}}",
    messageNotFound:
      "Tidak ada pesan dengan UID tersebut di folder ini. Setiap folder menomori pesannya sendiri: ambil UID dan folder dari system-mail-inbox.",
    attachmentNotFound:
      "Tidak ada lampiran dengan ID bagian tersebut pada pesan ini.",
    attachmentNotPdf: "Lampiran yang dipilih bukan file PDF yang valid.",
    attachmentTooLarge: "Lampiran yang dipilih lebih besar dari 2 MB.",
    reportFailed: "Gagal menyusun laporan: {{error}}",
  },
};
