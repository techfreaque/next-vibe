import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Akses API",
  enums: {
    unlockSource: {
      noCardPayment: "Tanpa pembayaran kartu",
      waitingPeriod: "Masa tunggu selesai",
      verified: "Identitas terverifikasi",
      admin: "Akun admin",
      locked: "Dibatasi",
    },
    verificationStatus: {
      pending: "Menunggu pemeriksaan",
      approved: "Disetujui",
      rejected: "Ditolak",
    },
    documentType: {
      passport: "Paspor",
      idCard: "KTP / kartu identitas",
      drivingLicence: "SIM",
    },
    rejectReason: {
      nameMismatch: "nama tidak sama dengan nama pada pembayaran kartu",
      unreadable: "foto buram atau terpotong sehingga tidak terbaca",
      notAnId: "file bukan paspor, kartu identitas, atau SIM",
      expired: "masa berlaku dokumen sudah habis",
      other: "kami tidak bisa memastikannya dari foto ini",
    },
    decision: {
      approve: "Setujui",
      reject: "Tolak",
    },
  },
  errors: {
    validation: {
      title: "Periksa isian Anda",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Masuk untuk melihat atau membuka akses API Anda.",
    },
    server: {
      title: "Ada masalah di sistem kami",
      description: "Proses ini gagal diselesaikan. Coba lagi sebentar lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda, lalu coba lagi.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Akun Anda tidak bisa melakukan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Akun atau verifikasi identitas ini tidak ditemukan.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description:
        "Ini bentrok dengan kondisi saat ini. Muat ulang, lalu coba lagi.",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Kirim atau buang perubahan Anda dulu.",
    },
  },
  status: {
    title: "Buka akses API",
    titleShort: "Buka API",
    description:
      "Alasan pemakaian API Anda dibatasi, kapan batasnya dibuka, dan cara membukanya sekarang juga lewat verifikasi identitas.",
    response: {
      status: "Status akses",
    },
    success: {
      title: "Status dimuat",
      description: "Status akses API Anda sudah terbaru.",
    },
    widget: {
      lockedTitle: "Pemakaian API Anda dibatasi untuk sementara",
      why: "Kartu curian dipakai untuk menguras kredit AI lewat API, dan setiap chargeback masih menambah biaya bagi kami. Karena itu, kredit yang dibayar dengan kartu baru bisa dipakai penuh di API {{days}} hari setelah pembayaran kartu pertama Anda, atau langsung setelah identitas Anda kami verifikasi.",
      meanwhile:
        "Di chat, kredit Anda tetap bisa dipakai seperti biasa. API bisa memakai hingga {{cap}} kredit per hari, cukup untuk menguji integrasi Anda.",
      usedToday: "Kredit API terpakai hari ini: {{spent}} dari {{cap}}",
      resets: "Jatah harian diatur ulang setiap tengah malam UTC.",
      trusted:
        "Ditambah {{credits}} kredit dari pembayaran kripto atau hadiah yang bisa dipakai penuh di API.",
      unlocksAt: "Terbuka otomatis dalam {{remaining}}, pada {{date}}.",
      remainingDays: "{{count}} hari",
      remainingHours: "{{count}} jam",
      verifyOnly:
        "Karena ada refund, sengketa pembayaran, atau verifikasi yang ditolak, akun ini hanya bisa dibuka dengan verifikasi identitas yang disetujui.",
      pending:
        "Verifikasi identitas dikirim pada {{date}}. Tim kami memeriksanya langsung, biasanya dalam satu hari kerja. Hasilnya kami kirim lewat email.",
      rejected:
        "Verifikasi terakhir Anda ditolak: {{reason}}. Anda bisa mengirim yang baru.",
      verifyCta: "Buka sekarang dengan verifikasi identitas",
      unlockedTitle: "Akses API penuh",
      source: {
        noCardPayment:
          "Akun ini tidak punya pembayaran kartu, jadi tidak ada yang perlu dibuka.",
        waitingPeriod:
          "Terbuka: pembayaran kartu pertama Anda sudah lebih dari {{days}} hari.",
        verified: "Terbuka berkat verifikasi identitas yang disetujui.",
        admin: "Akun admin: tidak pernah dibatasi.",
      },
      loading: "Memuat status API Anda...",
    },
  },
  submit: {
    title: "Buka akses API dengan verifikasi identitas",
    titleShort: "Verifikasi identitas",
    description:
      "Kirim foto paspor, kartu identitas, atau SIM Anda. Kami mencocokkan namanya dengan nama pada pembayaran kartu, lalu membuka akses API.",
    intro:
      "Kirim foto paspor, kartu identitas, atau SIM Anda. Kami mencocokkan namanya dengan nama pada pembayaran kartu Anda. Jika cocok, akses API penuh langsung terbuka.",
    privacy: {
      title: "Apa yang terjadi dengan foto Anda",
      manual:
        "Seseorang dari tim kami memeriksanya secara manual. Tanpa pencocokan wajah otomatis dan tanpa layanan verifikasi pihak ketiga.",
      noStorage:
        "Foto tidak pernah disimpan di aplikasi atau database kami. Foto hanya ada di kotak email pemeriksaan sampai kami memutuskan.",
      deletion:
        "Begitu keputusan dibuat, disetujui atau tidak, foto langsung kami hapus. Yang kami simpan hanya keputusan dan tanggalnya.",
      redact:
        "Nomor dokumen boleh Anda tutup. Kami hanya perlu nama dan foto Anda terlihat jelas.",
    },
    fields: {
      documentType: {
        label: "Dokumen",
        description: "Dokumen apa yang ada di foto.",
      },
      document: {
        label: "Foto dokumen",
        description:
          "JPG, PNG, WebP, HEIC, atau PDF, maksimal 8 MB. Sisi yang memuat nama dan foto Anda.",
        validation: {
          required: "Tambahkan foto dokumen Anda.",
          tooLarge: "Ukuran file lebih dari 8 MB.",
        },
      },
      selfie: {
        label: "Selfie sambil memegang dokumen (opsional)",
        description:
          "Mempercepat pemeriksaan. Di ponsel, Anda bisa langsung memotretnya di sini.",
      },
      consent: {
        label:
          "Saya setuju unbottled.ai memeriksa dokumen ini untuk membuka akses API saya dan menghapusnya setelah keputusan dibuat.",
        description:
          "Wajib. Tanpa persetujuan ini, kami tidak boleh melihat dokumen.",
        validation: {
          required: "Centang kotak ini agar kami bisa memeriksa dokumen.",
        },
      },
    },
    response: {
      verificationId: "Verifikasi identitas",
      status: "Status",
    },
    backButton: "Kembali",
    submitButton: {
      label: "Kirim untuk diperiksa",
      loading: "Mengirim...",
    },
    success: {
      title: "Verifikasi terkirim",
      description:
        "Tim kami memeriksanya langsung, biasanya dalam satu hari kerja. Hasilnya kami kirim lewat email.",
    },
    done: "Sudah kami terima. Kami memeriksanya secara manual, biasanya dalam satu hari kerja, lalu mengirim hasilnya lewat email. Foto Anda langsung dihapus setelah keputusan dibuat.",
    errors: {
      alreadyUnlocked:
        "Akses API Anda sudah terbuka. Verifikasi identitas tidak diperlukan.",
      alreadyPending:
        "Anda sudah mengirim verifikasi. Tunggu hasilnya sebelum mengirim lagi.",
      badDocument:
        "File ini tidak bisa dibaca. Kirim JPG, PNG, WebP, HEIC, atau PDF maksimal 8 MB.",
      badSelfie:
        "Selfie tidak bisa dibaca. Kirim JPG, PNG, WebP, atau HEIC maksimal 8 MB.",
      mailFailed:
        "Verifikasi Anda gagal diteruskan untuk diperiksa. Tidak ada yang disimpan. Coba lagi beberapa menit lagi.",
    },
  },
  review: {
    list: {
      title: "Verifikasi identitas untuk diperiksa",
      titleShort: "Verifikasi",
      description:
        "Verifikasi dari pembeli dengan kartu yang ingin akses API penuh sebelum masa tunggu selesai. Gambarnya ada di email pemeriksaan.",
      response: {
        pending: "Menunggu keputusan",
      },
      success: {
        title: "Daftar dimuat",
        description: "Verifikasi ini menunggu keputusan.",
      },
      widget: {
        empty: "Tidak ada verifikasi yang menunggu.",
        submitted: "Dikirim {{date}}",
        selfie: "dengan selfie",
        sameDocument: "{{count}} akun lain mengirim file yang persis sama",
        approve: "Setujui",
        reject: "Tolak",
      },
    },
    decide: {
      title: "Putuskan verifikasi",
      titleShort: "Putuskan",
      description:
        "Setujui atau tolak verifikasi identitas. Email pemeriksaan beserta gambarnya langsung dihapus sesudahnya.",
      fields: {
        verificationId: {
          label: "Verifikasi identitas",
          description: "ID dari subjek email pemeriksaan.",
        },
        decision: {
          label: "Keputusan",
          description: "Menyetujui langsung membuka akses API.",
        },
        rejectReason: {
          label: "Alasan (jika ditolak)",
          description: "Ditampilkan kepada pengguna di email hasil.",
        },
      },
      response: {
        status: "Status",
        decidedAt: "Diputuskan pada",
        documentDeleted: "Email pemeriksaan dihapus",
      },
      backButton: "Kembali",
      submitButton: {
        label: "Simpan keputusan",
        loading: "Menyimpan...",
      },
      success: {
        title: "Keputusan disimpan",
        description: "Pengguna menerima email berisi hasilnya.",
      },
      widget: {
        deleted: "Email pemeriksaan beserta gambarnya sudah dihapus.",
        notDeleted:
          "Email pemeriksaan gagal dihapus. Hapus sekarang juga secara manual dari kotak masuk.",
      },
      errors: {
        reasonRequired: "Pilih alasan penolakan.",
        notPending: "Verifikasi ini tidak ada atau sudah diputuskan.",
      },
    },
  },
  mail: {
    approved: {
      subject: "Akses API Anda sudah terbuka",
      greeting: "Halo {{name}},",
      body: "kami sudah memverifikasi identitas Anda. Akses API Anda kini terbuka: tanpa batas harian, dan kredit Anda bisa dipakai penuh di API.",
    },
    rejected: {
      subject: "Verifikasi identitas Anda belum lolos",
      greeting: "Halo {{name}},",
      body: "kami belum bisa menyetujui verifikasi identitas Anda: {{reason}}.",
      next: "Anda bisa mengirim foto baru di halaman kunci API. Kredit Anda tetap bisa dipakai di chat, dan API tetap mendapat jatah harian.",
    },
    deleted: "Foto dokumen Anda sudah kami hapus setelah keputusan ini.",
    link: "Kunci API Anda: {{url}}",
  },
};
