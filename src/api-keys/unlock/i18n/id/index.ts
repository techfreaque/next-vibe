import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  reviewMail: {
    appealCooldown:
      "Akun tetap dibatasi. Banding berikutnya dapat diajukan setelah {{days}} hari.",
    appeal: "Banding pembukaan akses API {{id}}",
    check: "Verifikasi identitas untuk membuka akses API {{id}}",
    person: "Verifikasi identitas oleh petugas untuk membuka akses API {{id}}",
    refund: "Banding pengembalian dana preventif {{id}}",
    instructions:
      "Untuk mencegah pembelian dengan kartu curian, cocokkan nama pada dokumen dengan pemegang kartu, periksa wajah dan kode tulisan tangan, lalu baca banding sebelum memutuskan.",
    personInstructions:
      "Petugas harus memeriksa nama, data kartu, wajah pada swafoto, dan kode sebelum memutuskan. Peninjauan ini tidak boleh diserahkan kepada AI.",
    rejectReason: "Alasan penolakan sebelumnya",
    message: "Pesan pengguna",
    document: "Dokumen identitas",
    absent: "Tidak ada lampiran",
    selfie: "Swafoto dengan dokumen dan kode terlampir",
    noSelfie: "Swafoto tidak ada",
    code: "Kode tulisan tangan yang diharapkan: {{code}}. Tolak jika wajah, dokumen, atau kode persisnya tidak terlihat.",
    duplicates:
      "Akun lain yang mengirimkan berkas yang sama: {{count}}. Periksa pemakaian ulang.",
    unique: "Tidak ada akun lain yang mengirimkan berkas yang sama.",
    cards: "Pembayaran kartu, terbaru dahulu",
    noCards: "Pembayaran tidak ditemukan",
    holder: "Pemegang kartu",
    approve: "Setujui",
    reject: "Tolak",
    keep: "Simpan lampiran di kotak masuk peninjauan sampai pemeriksaan selesai.",
    cleanup:
      "Keputusan memicu pembersihan kotak masuk. Jika gagal, hapus pesan dan lampiran secara manual.",
    personTime:
      "Tanggapi dalam {{hours}} jam sejak pengajuan, sesuai janji kepada pengguna.",
    open: "Buka peninjauan di web",
    database: "Foto disimpan di basis data dan akan dihapus setelah keputusan.",
    refundDetails:
      "Tinjau banding {{id}} di bagian banding risiko pembayaran. Dokumen dan swafoto tersedia di sana hingga keputusan dibuat.",
  },
  lockedCase: {
    refundSubject: "API dikunci setelah pengembalian dana atau sengketa",
    capSubject: "Akun yang dikunci mencapai batas API",
    insufficientSubject: "Permintaan API melebihi sisa kuota akun yang dikunci",
    refundIntro:
      "Permintaan /v1 ditolak karena pembayaran kartu pada akun ini dikembalikan atau disengketakan.",
    capIntro:
      "Akun yang didanai dengan kartu telah menghabiskan kuota /v1 selama masa tunggu.",
    insufficientIntro:
      "Permintaan /v1 ini membutuhkan lebih banyak kredit daripada sisa kredit akun yang dikunci.",
    lockedSince: "Dikunci sejak",
    user: "Pengguna",
    unlockCondition:
      "Pembayaran kartu baru memulai masa tunggu baru. Verifikasi identitas yang disetujui juga membuka akses API.",
    allowance: "Sisa kuota",
    window: "Kuota selama masa tunggu",
    unlockAt: "Pembukaan otomatis",
    rejected:
      "Setelah pemeriksaan identitas ditolak, akses API hanya bisa dibuka lewat banding yang disetujui.",
    waiting:
      "Setelah pengembalian dana atau sengketa, pembayaran kartu berikutnya memulai masa tunggu baru.",
    cause:
      "Pelanggan kartu baru mendapat {{window}} kredit untuk API sampai masa tunggu selesai. Batasnya bekerja sesuai rencana.",
    ifNothing:
      "Tidak ada yang rusak. API menolak akun ini sampai terbuka, dan chat tetap berjalan.",
    step: "Lihat pembayaran akun ini",
    stepEffect:
      "Hanya perlu jika orangnya menghubungi kita. Tidak mengubah apa pun.",
    stepLink: "Buka pembayaran",
    over: "Selesai: {{subject}}",
  },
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
    verificationKind: {
      idCheck: "Verifikasi identitas",
      appeal: "Permintaan peninjauan",
      refundAppeal: "Keberatan atas pengembalian dana",
    },
    unlockHold: {
      cardVerification: "Verifikasi pembayaran kartu",
      paymentRisk: "Pembayaran kartu memerlukan verifikasi identitas",
      rejectedCheck: "Verifikasi ditolak",
      awaitingCardPayment: "Setelah refund: menunggu pembayaran kartu baru",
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
    reviewer: {
      ai: "Asisten AI kami, Thea, yang memeriksa identitas saya",
      person: "Saya ingin identitas saya diperiksa manusia, bukan AI",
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
      "Alasan pemakaian API Anda dibatasi, kapan batasnya terbuka otomatis, dan cara membukanya lebih awal lewat verifikasi identitas opsional.",
    response: {
      status: "Status akses",
    },
    success: {
      title: "Status dimuat",
      description: "Status akses API Anda sudah terbaru.",
    },
    widget: {
      paymentRiskTitle: "Verifikasi identitas untuk memakai API",
      cardVerificationError:
        "Bank Anda tidak dapat mengonfirmasi alamat penagihan pada dua pembayaran kartu pertama. Permintaan ini melebihi sisa kuota API Anda sebesar {{remaining}} kredit. Batas ini berakhir pada {{date}} (UTC). Pembayaran kartu yang diverifikasi melalui 3D Secure atau pemeriksaan identitas yang disetujui dapat menghapus batas ini lebih awal. Lihat {{url}} untuk detailnya.",
      cardVerificationWhy:
        "Bank Anda tidak dapat mengonfirmasi alamat penagihan pada dua pembayaran kartu pertama. Batas kredit API tetap berlaku hingga tanggal yang ditampilkan. Batas ini dapat dicabut lebih awal jika bank memverifikasi pembayaran kartu melalui 3D Secure atau jika pemeriksaan identitas Anda disetujui.",
      paymentRiskWhy:
        "Ini untuk mencegah penipuan dengan kartu curian. Selama verifikasi identitas belum selesai, API hanya dapat memakai kredit yang dibayar dengan kripto. Kredit lainnya tetap bisa Anda gunakan di chat.",
      paymentRiskError:
        "Kredit yang dibayar dengan kripto tidak cukup untuk permintaan API ini. Bayar dengan kripto atau verifikasi identitas Anda di {{url}} untuk menggunakan kredit yang dibayar dengan kartu.",
      cryptoCredits:
        "{{credits}} kredit yang dibayar dengan kripto tersedia untuk API.",
      paymentRiskVerify: "Mulai verifikasi identitas",
      paymentRiskSupport: "Hubungi tim dukungan soal verifikasi",
      lockedTitle: "Pemakaian API Anda dibatasi untuk sementara",
      why: "Pembayaran kartu bisa saja berasal dari kartu curian, dan penipuan seperti itu sering baru ketahuan beberapa hari kemudian. Karena itu akses penuh ke API terbuka otomatis {{days}} hari setelah pembayaran kartu pertama. Kredit yang dibayar dengan kripto langsung bisa dipakai di API. Verifikasi identitas opsional membuka akses penuh lebih cepat.",
      meanwhile:
        "Selama masa tunggu, API dan instans terhubung berbagi satu kuota sebesar {{cap}} kredit. Anda tetap bisa menggunakan kredit untuk chat di sini.",
      usedInWindow:
        "{{spent}} dari {{cap}} kredit dipakai oleh API dan instans terhubung",
      trusted:
        "Ditambah {{credits}} kredit dari pembayaran kripto atau hadiah yang bisa dipakai penuh di API.",
      unlocksAt: "Terbuka otomatis dalam {{remaining}}, pada {{date}}.",
      remainingDays: "{{count}} hari",
      remainingHours: "{{count}} jam",
      whyNoId:
        "Pembayaran kartu bisa saja berasal dari kartu curian, dan penipuan seperti itu sering baru ketahuan beberapa hari kemudian. Karena itu akses penuh ke API terbuka {{days}} hari setelah pembayaran kartu pertama. Pembayaran kripto langsung berlaku di API.",
      afterRefund:
        "Ada pembayaran di akun ini yang di-refund atau disengketakan. API penuh terbuka {{days}} hari setelah pembayaran kartu berikutnya. Pembayaran kripto langsung berlaku di API.",
      rejectedHold:
        "Karena verifikasimu ditolak, akun ini tidak terbuka dengan sendirinya. Kamu bisa minta kami meninjau ulang keputusan itu.",
      appealPending:
        "Anda mengajukan banding pada {{date}}. Anggota tim kami akan membaca permintaan Anda dan mengirim hasilnya lewat email.",
      appealRejected:
        "Kami sudah meninjau permintaanmu dan tidak bisa membuka API.",
      appealHint:
        "Ada yang kami lewatkan? Beri tahu kami dan anggota tim kami akan memeriksa kembali keputusan itu.",
      appealCta: "Minta peninjauan",
      appealLater: "Kamu bisa minta peninjauan lagi mulai {{date}}.",
      idCheckSoon: "Verifikasi identitas segera hadir.",
      code: "Kode untuk selfie-mu:",
      codeHow:
        "Tulis kode ini dengan tangan di secarik kertas. Lalu ambil selfie sambil memegang dokumen identitas dan kertas itu, dengan wajah, dokumen, dan kode terbaca jelas. Contoh: kertas bertuliskan {{example}} di samping paspor.",
      codeExpires:
        "Berlaku sampai {{date}}. Setelah itu kamu mendapat kode baru.",
      pending:
        "Permintaan verifikasi Anda masuk pada {{date}}. Asisten AI kami, Thea, akan memeriksanya dan kami akan mengirim hasilnya lewat email.",
      pendingPerson:
        "Permintaan verifikasi Anda masuk pada {{date}}. Anggota tim kami akan memeriksanya, dan ini bisa memakan waktu hingga {{hours}} jam. Kami akan mengirim hasilnya lewat email.",
      rejected: "Kami tidak dapat mengonfirmasi pemegang kartu.",
      verifyCta: "Buka lebih awal dengan verifikasi opsional",
      waitingTitle: "Akses API penuh mulai {{date}}",
      idCheckOptional:
        "Verifikasi identitas bersifat opsional. Tanpanya, API tetap terbuka otomatis pada tanggal tersebut.",
      unlockedTitle: "Akses API penuh",
      source: {
        noCardPayment:
          "Akun ini tidak punya pembayaran kartu, jadi tidak ada yang perlu dibuka.",
        waitingPeriod:
          "Terbuka: pembayaran kartu pertama Anda sudah lebih dari {{days}} hari.",
        verified: "Terbuka berkat verifikasi identitas yang disetujui.",
        appeal: "Terbuka setelah kami meninjau permintaanmu.",
        admin: "Akun admin: tidak pernah dibatasi.",
      },
      loading: "Memuat status API Anda...",
      remoteRiskError:
        "Kredit yang dibayar dengan kripto tidak cukup untuk permintaan API ini. Bayar dengan kripto atau verifikasi identitas Anda di {{url}} untuk menggunakan kredit yang dibayar dengan kartu.",
      remoteAllowanceError:
        "Penyedia terhubung membatasi pemakaian kredit untuk mencegah pembelian dengan kartu curian, dan sisa {{remaining}} kredit dalam batas tersebut belum cukup untuk permintaan ini ({{url}}).",
      remoteWaitingError:
        "Penyedia terhubung membatasi pemakaian kredit selama {{days}} hari setelah pembayaran kartu, karena penipuan dengan kartu curian sering baru ketahuan beberapa hari kemudian. Sisa {{remaining}} kredit belum cukup untuk permintaan ini. Akses penuh terbuka otomatis pada {{date}} UTC. Kredit yang dibayar dengan kripto langsung bisa dipakai, dan verifikasi identitas opsional membuka akses penuh lebih cepat: {{url}}",
      remoteVerify: "Buka verifikasi identitas",
      remoteReviewPrivacy:
        "Asisten AI Thea memeriksa identitas dan swafoto Anda dengan data pembayaran kartu dan kode sekali pakai, lalu keputusan itu memicu penghapusan foto dari kotak masuk verifikasi.",
      remoteErrorWithPrivacy: "{{reason}} {{privacy}}",
      reviewPrivacy:
        "Asisten AI kami, Thea, memeriksa dokumen dan swafoto Anda dengan data pembayaran kartu dan kode sekali pakai. Setelah keputusan diambil, penghapusan foto dari kotak masuk verifikasi dimulai, dan Anda dapat meminta peninjauan oleh tim kami.",
    },
  },
  submit: {
    title: "Buka akses API dengan verifikasi identitas",
    titleShort: "Verifikasi identitas",
    description:
      "Kami memeriksa identitas karena kartu curian pernah digunakan untuk membeli kredit. Asisten AI kami, Thea, memeriksa dokumen dan swafoto dengan data pembayaran kartu dan kode, lalu keputusannya memicu penghapusan foto dari kotak masuk verifikasi.",
    intro:
      "Kami memeriksa identitas karena kartu curian pernah digunakan untuk membeli kredit. Kirim foto paspor, kartu identitas, atau SIM serta swafoto sambil memegang dokumen dan kode.",
    privacy: {
      title: "Apa yang terjadi dengan foto Anda",
      aiReview:
        "Asisten AI kami, Thea, mencocokkan nama pada dokumen dengan nama pada pembayaran kartu, membandingkan wajah Anda dengan foto pada dokumen, dan memeriksa kode tulisan tangan. Lalu Thea memutuskan apakah verifikasi disetujui.",
      provider:
        "Anthropic (AS) memproses foto dan data verifikasi untuk pemeriksaan oleh AI, secara langsung atau melalui OpenRouter.",
      human:
        "Jika Thea menolak verifikasi, Anda bisa meminta anggota tim kami meninjau keputusan dari halaman ini.",
      noStorage:
        "Foto Anda masuk ke kotak email verifikasi. Catatan verifikasi kami simpan di basis data.",
      deletion:
        "Keputusan memicu penghapusan email berisi foto dari kotak masuk verifikasi. Kami menyimpan catatan pemeriksaan dan sidik digital file untuk mendeteksi berkas yang sama pada beberapa akun.",
      redact:
        "Anda boleh menutupi nomor dokumen. Biarkan nama, foto, jenis dokumen, dan tanggal kedaluwarsanya tetap terlihat.",
      personReview:
        "Anggota tim kami, yaitu pengelola layanan, mencocokkan nama pada dokumen dengan pembayaran kartu Anda, membandingkan wajah Anda dengan foto pada dokumen, memeriksa kode tulisan tangan, lalu memutuskan.",
      personNoAi:
        "Foto Anda tidak dikirim ke penyedia AI mana pun. Foto disimpan di database kami pada server kami di Jerman, dan hanya pengelola yang melihatnya di area admin kami.",
      personDeletion:
        "Begitu keputusan diambil, kami menghapus foto Anda dari database kami. Kami menyimpan catatan pemeriksaan dan sidik digital file untuk mendeteksi berkas yang sama pada beberapa akun.",
      linkPrefix: "Detail lengkap:",
      link: "Kebijakan privasi, verifikasi identitas untuk API",
    },
    fields: {
      reviewer: {
        label: "Siapa yang memeriksa identitas Anda",
        description:
          "Secara default, asisten AI kami, Thea, yang memeriksa. Jika Anda memilih manusia, foto Anda tidak dikirim ke penyedia AI mana pun.",
      },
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
        label: "Selfie dengan dokumen dan kode",
        description:
          "Kamu, memegang dokumen di samping kertas berisi kode sekali pakai dari halaman kunci API yang ditulis tangan. JPG, PNG, WebP, atau HEIC, maksimal 8 MB.",
        validation: {
          required: "Tambahkan selfie dengan dokumen dan kode.",
        },
      },
      consent: {
        label:
          "Saya setuju asisten AI Thea memeriksa foto dokumen dan data pembayaran kartu saya serta memutuskan apakah akses API saya dapat dibuka. Anthropic (AS) memproses foto dan data verifikasi, dan saya dapat meminta anggota tim meninjau keputusan itu.",
        description:
          "Persetujuan wajib (Pasal 6(1)(a) dan 22(2)(c) GDPR). Anda bisa menariknya kapan saja.",
        validation: {
          required: "Centang kotak ini agar Thea boleh memeriksa dokumen Anda.",
        },
      },
      biometricConsent: {
        label:
          "Saya setuju Thea membandingkan wajah saya pada swafoto dengan foto pada dokumen identitas. Pemeriksaan ini dapat melibatkan data biometrik.",
        personLabel:
          "Saya setuju anggota tim unbottled.ai membandingkan wajah saya pada swafoto dengan foto pada dokumen identitas. Pemeriksaan ini dapat melibatkan data biometrik.",
        description:
          "Persetujuan terpisah wajib (Pasal 9(2)(a) GDPR). Keputusan memicu penghapusan swafoto dari kotak masuk verifikasi.",
        validation: {
          required:
            "Centang kotak ini agar Thea boleh mencocokkan swafoto Anda dengan dokumen.",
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
        "Asisten AI kami, Thea, akan memeriksa foto dengan data pembayaran kartu dan kode. Kami akan mengirim hasilnya lewat email.",
    },
    done: "Terima kasih sudah mengirim foto. Asisten AI kami, Thea, akan memeriksanya dengan data pembayaran kartu dan kode, lalu kami akan mengirim hasilnya lewat email.",
    donePerson:
      "Terima kasih sudah mengirim foto. Anggota tim kami akan memeriksanya dengan data pembayaran kartu dan kode. Ini bisa memakan waktu hingga {{hours}} jam, lalu kami akan mengirim hasilnya lewat email.",
    personTiming:
      "Jika diperiksa oleh orang, prosesnya bisa memakan waktu hingga {{hours}} jam.",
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
        "Kami tidak bisa mengirim foto ke kotak masuk verifikasi. Coba lagi dalam beberapa menit.",
      disabled:
        "Unggah dokumen identitas belum tersedia. Buka halaman Kunci API untuk melihat langkah selanjutnya.",
      useAppeal:
        "Verifikasimu ditolak. Minta peninjauan, jangan kirim verifikasi baru.",
      selfieRequired:
        "Tambahkan selfie dengan dokumen dan kode tulisan tangan. Kami butuh kedua foto.",
      codeExpired:
        "Kodemu sudah kedaluwarsa. Muat ulang halaman untuk kode baru, lalu ambil selfie lagi.",
    },
  },
  appeal: {
    title: "Minta peninjauan verifikasi identitasmu",
    titleShort: "Minta peninjauan",
    description:
      "Kami memeriksa identitas karena kartu curian pernah digunakan untuk membeli kredit. Jika verifikasi ditolak, Anda bisa meminta anggota tim kami meninjau keputusannya.",
    intro:
      "Kami memeriksa identitas karena kartu curian pernah digunakan untuk membeli kredit. Ceritakan apa yang perlu kami ketahui, dan anggota tim kami akan meninjau banding Anda.",
    privacy: {
      decision:
        "Anggota tim kami yang memutuskan hasil banding. Jika Anda mengirim foto baru, foto itu dipakai untuk memeriksa pembayaran kartu dan asisten AI kami, Thea, dapat membantu mencocokkan datanya.",
      deletion:
        "Keputusan memicu penghapusan foto baru dari kotak masuk verifikasi. Kami menyimpan pesan dan catatan peninjauan, termasuk sidik digital file jika Anda mengirim dokumen baru.",
    },
    fields: {
      message: {
        label: "Pesanmu",
        description: "10 sampai 1.000 karakter. Apa yang perlu kami tahu?",
        placeholder:
          "Kartunya milik istri saya, kami memakai akun ini bersama.",
        validation: {
          tooShort: "Tulis minimal 10 karakter.",
          tooLong: "Maksimal 1.000 karakter.",
        },
      },
      documentType: {
        label: "Dokumen (opsional)",
        description: "Dokumen apa yang ada di foto baru.",
      },
      document: {
        label: "Foto dokumen baru (opsional)",
        description:
          "JPG, PNG, WebP, HEIC, atau PDF, maksimal 8 MB. Hanya kalau foto baru membantu.",
      },
      consent: {
        label:
          "Saya setuju unbottled.ai memeriksa foto baru serta data pembayaran kartu untuk banding saya. Anggota tim mengambil keputusan, dan asisten AI Thea dapat membantu mencocokkan data melalui Anthropic (AS).",
        description: "Wajib hanya kalau kamu menambahkan foto.",
      },
    },
    response: {
      verificationId: "Permintaan peninjauan",
      status: "Status",
    },
    backButton: "Kembali",
    submitButton: {
      label: "Kirim permintaan",
      loading: "Mengirim...",
    },
    success: {
      title: "Permintaan terkirim",
      description:
        "Anggota tim kami akan membaca permintaan Anda dan mengirim hasilnya lewat email.",
    },
    done: "Terima kasih sudah menjelaskan situasinya. Anggota tim kami akan meninjau banding dan mengirim hasilnya lewat email.",
    errors: {
      notRejected: "Peninjauan hanya bisa diminta setelah verifikasi ditolak.",
      alreadyPending:
        "Kamu masih punya permintaan yang menunggu. Tunggu hasilnya sebelum mengirim lagi.",
      cooldown: "Kamu bisa minta peninjauan lagi mulai {{date}}.",
      documentDisabled: "Unggah foto belum tersedia. Kirim pesanmu tanpa foto.",
      documentTypeRequired: "Pilih dokumen apa yang ada di foto.",
      mailFailed:
        "Kami tidak bisa mengirim permintaan Anda ke kotak masuk verifikasi. Coba lagi dalam beberapa menit.",
    },
  },
  review: {
    list: {
      title: "Verifikasi identitas untuk diperiksa",
      titleShort: "Verifikasi",
      description:
        "Verifikasi identitas dan banding membantu mencegah pembelian dengan kartu curian. Foto untuk pemeriksaan oleh Thea ada di kotak masuk verifikasi. Foto dari pemeriksaan yang dikirim pengguna ke manusia dibuka di sini.",
      response: {
        pending: "Menunggu keputusan",
      },
      success: {
        title: "Daftar dimuat",
        description: "Verifikasi ini menunggu keputusan.",
      },
      widget: {
        cardHolderNames: "Pemegang kartu: {{names}}",
        empty: "Tidak ada verifikasi yang menunggu.",
        submitted: "Dikirim {{date}}",
        selfie: "dengan selfie",
        sameDocument: "{{count}} akun lain mengirim file yang persis sama",
        approve: "Setujui",
        reject: "Tolak",
        noDocument: "tanpa dokumen",
        message: "Pesan: {{message}}",
        code: "kode {{code}}",
        person: "diperiksa manusia",
        viewPhotos: "Lihat foto",
      },
    },
    decide: {
      title: "Putuskan verifikasi",
      titleShort: "Putuskan",
      description:
        "Setujui atau tolak verifikasi identitas atau banding. Saat keputusan disimpan, sistem mencoba menghapus email beserta lampirannya dari kotak masuk verifikasi.",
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
          description:
            "Wajib untuk verifikasi identitas, opsional untuk permintaan peninjauan. Ditampilkan ke pengguna di email hasil.",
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
        deleted:
          "Email verifikasi beserta lampirannya sudah dihapus dari kotak masuk verifikasi.",
        notDeleted:
          "Penghapusan email dari kotak masuk verifikasi belum terkonfirmasi. Hapus email itu secara manual di kotak masuk tersebut.",
      },
      errors: {
        reasonRequired: "Pilih alasan penolakan.",
        notPending: "Verifikasi ini tidak ada atau sudah diputuskan.",
        personOnly:
          "Pengguna meminta petugas memeriksa identitasnya. Catat keputusan di panel admin web.",
      },
    },
    files: {
      title: "Foto verifikasi identitas",
      titleShort: "Foto",
      description:
        "Foto dan detail pembayaran untuk verifikasi identitas yang menunggu pemeriksaan oleh petugas.",
      fields: {
        verificationId: {
          label: "Verifikasi",
          description: "ID dari email notifikasi atau daftar pemeriksaan.",
        },
      },
      response: {
        accountName: "Nama pada akun",
        selfieCode: "Kode swafoto yang diharapkan",
        cardHolderNames: "Nama pemegang kartu",
        document: "Dokumen",
        selfie: "Swafoto",
        details: "Akun dan pembayaran kartu",
      },
      backButton: "Kembali",
      success: {
        title: "Foto dimuat",
        description: "Bandingkan, lalu setujui atau tolak.",
      },
      widget: {
        unavailable: "Tidak tersedia",
        personOnly:
          "Pengguna meminta manusia, bukan AI. Putuskan sendiri dan jangan pernah meneruskan foto ini ke AI.",
        missing: "Tidak ada foto tersimpan.",
        openFile: "Buka file",
      },
      errors: {
        viewerOnly: "Hanya admin yang dapat membuka berkas ini.",
        notFound:
          "Tidak ada verifikasi tertunda untuk manusia dengan ID ini. Mungkin sudah diputuskan atau sedang diperiksa Thea.",
      },
    },
  },
  waitOverride: {
    get: {
      title: "Masa tunggu API untuk satu akun",
      titleShort: "Masa tunggu",
      description:
        "Lihat masa tunggu setelah pembayaran kartu yang berlaku untuk satu akun: nilai khusus akun itu atau nilai global.",
      success: {
        title: "Masa tunggu dimuat",
        description: "Ini masa tunggu yang berlaku untuk akun ini.",
      },
    },
    post: {
      title: "Atur masa tunggu API untuk satu akun",
      titleShort: "Atur masa tunggu",
      description:
        "Beri satu akun masa tunggu kartu yang berbeda, atau hapus agar nilai global berlaku lagi.",
      submitButton: {
        label: "Simpan",
        loading: "Menyimpan...",
      },
      success: {
        title: "Masa tunggu disimpan",
        description: "API akun ini sekarang mengikuti masa tunggu yang baru.",
      },
    },
    fields: {
      userId: {
        label: "ID pengguna",
        description: "Akun yang ingin diubah.",
      },
      days: {
        label: "Masa tunggu dalam hari",
        description:
          "Jumlah hari setelah pembayaran kartu pertama sampai API penuh terbuka. 0 langsung membukanya.",
      },
      clear: {
        label: "Pakai masa tunggu global",
        description: "Menghapus nilai khusus akun ini.",
      },
    },
    response: {
      overrideDays: "Nilai khusus akun ini",
      globalDays: "Masa tunggu global",
      effectiveDays: "Masa tunggu yang berlaku",
    },
    widget: {
      days: "{{count}} hari",
      none: "tidak ada",
      change: "Ubah",
      explain:
        "Penipuan kartu sering baru ketahuan beberapa hari setelah pembayaran. Masa tunggu yang lebih singkat untuk satu akun berarti Anda lebih memercayainya.",
    },
    errors: {
      daysRequired:
        "Masukkan jumlah hari, atau centang kotak untuk menghapus nilainya.",
    },
  },
  mail: {
    approved: {
      subject: "Akses API Anda sudah terbuka",
      body: "Verifikasi identitas Anda lolos. API kini berjalan dengan semua kredit Anda: model tanpa sensor yang sama seperti di chat, dengan kunci Anda sendiri.",
    },
    rejected: {
      subject: "Verifikasi identitas tidak lolos. Chat Anda tetap jalan.",
      body: "Kami tidak bisa memastikan bahwa kartu itu milik Anda, jadi API tetap terkunci untuk sementara. Chat dan kredit tidak terpengaruh: Anda tetap chat tanpa sensor seperti biasa.",
      next: "Ada dua jalan: ajukan banding jika kartu itu milik Anda, atau langsung pakai API dengan kredit yang dibayar dengan kripto.",
    },
    appealApproved: {
      subject: "Akses API-mu sudah terbuka",
      body: "Banding Anda disetujui. Sekarang Anda bisa memakai seluruh kredit melalui API.",
    },
    appealRejected: {
      subject: "Permintaan peninjauanmu tidak disetujui",
      body: "Kami sudah meninjau banding Anda dan belum bisa membuka akses API.",
      next: "Mulai {{date}} Anda bisa mengirim permintaan baru di halaman kunci API. Kredit yang dibayar dengan kripto langsung bisa dipakai di API. Chat dan kredit tetap berjalan.",
    },
    deleted:
      "Setelah keputusan diambil, kami menghapus foto dokumen dan swafoto Anda dari kotak masuk verifikasi.",
    cta: {
      keys: "Buka kunci API Anda",
      appeal: "Ajukan banding",
      crypto: "Bayar dengan kripto",
    },
    idReview:
      "Kami meminta verifikasi identitas karena kartu curian pernah digunakan untuk membeli kredit. Asisten AI kami, Thea, telah memeriksa dokumen dan swafoto Anda dengan data pembayaran kartu dan kode sekali pakai.",
    appealReview:
      "Kami memeriksa identitas karena kartu curian pernah digunakan untuk membeli kredit. Banding Anda sudah ditinjau oleh anggota tim kami.",
    appealPhotoReview:
      "Foto baru yang Anda kirim kami pakai untuk memeriksa pembayaran kartu.",
    deletionUnconfirmed:
      "Kami belum bisa memastikan foto dokumen dan swafoto Anda sudah terhapus dari kotak masuk verifikasi.",
    idReviewPerson:
      "Kami meminta verifikasi identitas karena kartu curian pernah digunakan untuk membeli kredit. Anggota tim kami telah membandingkan dokumen dan swafoto Anda dengan data pembayaran kartu dan kode sekali pakai.",
    deletedPerson:
      "Setelah keputusan diambil, kami menghapus foto dokumen dan swafoto Anda dari database kami.",
    deletionUnconfirmedPerson:
      "Kami belum bisa memastikan foto dokumen dan swafoto Anda sudah terhapus dari database kami. Kami akan menghapusnya secara manual.",
  },
};
