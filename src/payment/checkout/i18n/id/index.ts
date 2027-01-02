import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Jika berusia di bawah 18 tahun, Anda perlu persetujuan orang tua atau wali sah untuk melakukan pembelian dan berlangganan.",
  // Main checkout titles and descriptions
  title: "Mulai pembayaran langganan",
  titleShort: "Pembayaran",
  description: "Buat sesi pembayaran Stripe untuk langganan",
  category: "Langganan",

  // Tags
  tags: {
    subscription: "langganan",
    checkout: "pembayaran",
    stripe: "stripe",
  },

  // Form configuration
  form: {
    title: "Pengaturan pembayaran",
    description: "Atur parameter sesi pembayaran",
    fields: {
      planId: {
        label: "Paket langganan",
        description: "Pilih paket langganan",
        placeholder: "Pilih paket",
      },
      billingInterval: {
        label: "Periode penagihan",
        description: "Pilih seberapa sering tagihan dikirim",
        placeholder: "Pilih periode penagihan",
      },
      payOnce: {
        label: "Bayar sekali untuk 30 hari",
        description:
          "UPI, khusus di India. Satu pembayaran berlaku untuk 30 hari paket bulanan dan tidak pernah diperpanjang.",
      },
      prefillPaymentEmail: {
        label: "Isi email saya di halaman pembayaran",
        description:
          "Hanya untuk kripto dan kartu lewat NOWPayments. Kami mengirim email terkonfirmasi Anda ke ChangeNOW, yang menjalankan halaman pembayaran itu, jadi Anda tidak perlu mengetiknya. Jika dimatikan, kolomnya kosong.",
      },
      provider: {
        label: "Penyedia pembayaran",
        description: "Pilih cara bayar",
        placeholder: "Pilih penyedia pembayaran",
      },
      metadata: {
        label: "Metadata",
        description: "Metadata tambahan untuk sesi pembayaran",
        placeholder: "Masukkan metadata dalam format JSON",
      },
    },
  },

  // Response fields
  response: {
    success: "Sesi pembayaran berhasil dibuat",
    sessionId: "ID sesi Stripe",
    checkoutUrl: "URL pembayaran",
    message: "Pesan status",
  },

  // Error types
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Koneksi jaringan bermasalah",
    },
    unauthorized: {
      title: "Autentikasi diperlukan",
      description: "Autentikasi diperlukan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    serverError: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak dikenal",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik data",
    },
  },

  // Success types
  success: {
    title: "Berhasil",
    description: "Sesi pembayaran berhasil dibuat",
  },

  // POST endpoint specific translations
  post: {
    title: "Buat sesi pembayaran",
    description: "Buat sesi pembayaran baru untuk langganan",
    form: {
      title: "Pengaturan sesi pembayaran",
      description: "Atur parameter sesi pembayaran",
    },
    response: {
      title: "Respons pembayaran",
      description: "Data respons sesi pembayaran",
    },
    errors: {
      planUnknown:
        "Kami tidak bisa membaca paket Anda saat ini, jadi pembayaran tidak dibuka. Tidak ada yang ditagih. Coba lagi sebentar lagi.",
      alreadySubscribed: {
        detail: "Anda sudah memiliki langganan aktif (pengguna {{userId}})",
        title: "Sudah berlangganan",
        description: "Anda sudah memiliki langganan aktif",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pembayaran tidak valid",
        reason: {
          yearlyNotAvailable:
            "Penagihan tahunan hanya tersedia untuk paket {{plan}}. Pilih penagihan bulanan.",
        },
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan bermasalah",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        detail: "Akun untuk pengguna {{userId}} tidak ditemukan",
        title: "Tidak ditemukan",
        description: "Sesi pembayaran tidak ditemukan",
      },
      server: {
        detail: "Gagal memulai pembayaran: {{error}}",
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Berhasil",
      description: "Sesi pembayaran berhasil dibuat",
    },
  },

  // General error message
  error: "Terjadi kesalahan saat pembayaran",
  errorDetail: "Pembayaran gagal: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Bulanan",
    yearly: "Tahunan",
  },
  partialCrypto: {
    shortfall: "Kurang {{shortfall}} {{currency}}.",
    proportional: "{{credits}} dari {{fullCredits}} kredit diberikan.",
    scheduled:
      "{{credits}} dari {{fullCredits}} kredit akan diberikan saat periode yang dibayar dimulai.",
    active:
      "Paket Anda aktif selama periode tagihan normal. Perpanjangan berikutnya dikenakan harga penuh.",
    remainderHelp: "Hubungi tim dukungan untuk membayar sisanya",
    credited: "{{credits}} kredit ditambahkan ke saldo Anda.",
    title: "Pembayaran kripto kurang",
    checkTitle: "Periksa pembayaran kripto Anda",
    reference: "Referensi NOWPayments {{paymentId}}.",
    amounts: "Diterima {{received}} dari {{expected}} {{currency}}.",
    body: "Pembayaran ini belum menambahkan kredit. Hubungi tim dukungan sebelum mengirim dana tambahan.",
    checkBody:
      "Pembaruan pembayaran mungkin memerlukan waktu. Muat ulang halaman ini untuk memeriksa status atau hubungi tim dukungan sebelum mengirim dana tambahan.",
    support: "Hubungi tim dukungan",
    sendExact:
      "Untuk pembayaran kripto, pastikan NOWPayments menerima jumlah penuh yang tertera saat pembayaran. Jika dompet atau bursa Anda memotong biaya penarikan, tambahkan biaya tersebut ke jumlah yang dikirim.",
  },
  availability: {
    purchaseDeclined:
      "Pembelian ini tidak bisa dibayar dengan kartu. Untuk mendapatkan bantuan, hubungi tim dukungan dari akun Anda.",
    purchaseDeclinedCrypto:
      "Pembelian ini tidak bisa dibayar dengan kartu. Pilih kripto jika tersedia saat pembayaran, atau hubungi tim dukungan dari akun Anda.",
    purchaseDeclinedForNow:
      "Saat ini pembayaran dengan kartu belum bisa dilakukan. Tidak ada dana yang ditarik. Coba lagi dengan kartu dalam {{minutes}} menit.",
    upiLabel: "UPI",
    upiDescription:
      "Sekali bayar untuk {{days}} hari. Tidak diperpanjang otomatis. Kamu membayar dalam rupee dengan kurs Whop.",
    upiUnavailable:
      "UPI hanya bisa dipakai di India dan untuk paket bulanan. Pilih cara bayar lain.",
    cardRenewsDescription:
      "Visa, Mastercard, dan kartu lainnya. Diperpanjang tiap bulan sampai Anda batalkan.",
    whopCardLabel: "Kartu",
    whopCardDescription:
      "Visa, Mastercard, dan kartu lainnya. Pembayaran aman melalui Whop.",
    cardPaused:
      "Pembayaran dengan kartu sedang dijeda. Anda bisa langsung membayar dengan kripto.",
    cardPausedError:
      "Pembayaran dengan kartu sedang dijeda. Pilih kripto untuk menyelesaikan pembayaran.",
    cardBlocked:
      "Pembayaran dengan kartu dinonaktifkan pada akun ini untuk melindungi dari penipuan kartu curian. Anda tetap bisa membayar dengan kripto.",
    cardBlockedNoCrypto:
      "Pembayaran dengan kartu dinonaktifkan pada akun ini untuk melindungi dari penipuan kartu curian.",
    cardBlockedAppeal: "Ajukan banding atas keputusan ini",
    prefillEmail: "Isi email saya di halaman pembayaran (dikirim ke ChangeNOW)",
    continueToPayment: "Lanjut ke pembayaran",
    nowpaymentsCardLabel: "Kartu atau kripto (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay, atau Bitcoin, Ethereum, dan lainnya",
    cryptoAmountBelowMinimum:
      "Jumlah ini di bawah batas minimum pembayaran kripto. Tambahkan paket kredit atau pilih paket langganan yang lebih besar.",
    providerFailedError:
      "Pembayaran dengan kartu sedang tidak merespons. Coba lagi dalam satu menit atau bayar dengan kripto.",
    cryptoFailedError:
      "Pembayaran dengan kripto sedang tidak merespons. Coba lagi dalam satu menit.",
  },
  processing: {
    bankAlreadyPending:
      "Pembayaran lewat debit rekening untuk pembelian ini sedang diproses. Tunggu sampai selesai sebelum mencoba lagi.",
    failed: "Pembayaran tidak berhasil. Anda bisa mencoba metode lain.",
    title: "Pembayaran sedang diproses",
    bank: "Debit bank biasanya memakan waktu 2 hingga 5 hari kerja. Beberapa bank memerlukan waktu lebih lama.",
    delayed:
      "Penyedia pembayaran masih memproses pembayaran Anda. Proses ini bisa memakan waktu beberapa hari kerja.",
    plan: "Paket Anda otomatis aktif setelah pembayaran dikonfirmasi.",
    credits: "Kredit otomatis masuk setelah pembayaran dikonfirmasi.",
    switchCard: "Bayar dengan kartu sekarang",
    switchHelp:
      "Jika kedua pembayaran berhasil, kami akan mengembalikan salah satunya.",
    switchError:
      "Halaman pembayaran kartu tidak bisa dibuka. Coba lagi atau tunggu konfirmasi pembayaran.",
  },
  retry: {
    pendingItem: "{{item}}: belum dibayar",
    failedItem: "{{item}}: pembayaran gagal",
    failedTitle: "Pembayaran gagal",
    pendingTitle: "Pembayaran belum selesai",
    nothingCharged: "Anda belum dikenai biaya.",
    confirmingTitle: "Pembayaran Anda sedang dikonfirmasi",
    confirmingBody: "Hanya butuh beberapa detik.",
    confirmingSlow:
      "Konfirmasi masih berjalan. Kami akan mengirim email begitu selesai.",
    idCheck: "Minta verifikasi identitas",
    pendingBody: "Lanjutkan pembayaran atau pilih cara bayar lain.",
    reason: {
      funds: "Menurut bank, dana pada kartu Anda tidak mencukupi.",
      bankDeclined: "Bank Anda menolak pembayaran.",
      notAllowed:
        "Kartu Anda memblokir jenis pembelian ini. Cek di aplikasi bank apakah pembayaran online atau internasional diaktifkan.",
      security:
        "Bank menahan pembayaran untuk pemeriksaan keamanan. Setujui melalui aplikasi bank atau gunakan kartu lain.",
      cardDetails:
        "Detail kartu tidak diterima. Periksa nomor kartu, tanggal kedaluwarsa, dan CVC.",
      other: "Pembayaran ditolak.",
      verificationFailed: "Verifikasi pembayaran di bank Anda belum selesai.",
      verificationExpired:
        "Waktu untuk memverifikasi pembayaran di bank Anda telah habis.",
      reviewVoided: "Pemeriksaan keamanan kami menghentikan pembayaran ini.",
    },
    resumeCheckout: "Kembali ke pembayaran",
    resumeCheckoutHint:
      "Pilihan Anda tetap tersimpan. Lihat metode yang tersedia di halaman pembayaran.",
    retryCard: "Coba lagi dengan kartu",
    retryCardHint: "Anda bisa memakai kartu lain di halaman yang sama.",
    payCrypto: "Bayar dengan kripto",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum, dan 100+ koin. Pembayaran langsung tanpa perantara bank.",
    packMethods:
      "Kartu terus gagal? Halaman pembayaran yang sama juga menerima Apple Pay, Google Pay, dan di beberapa negara debit langsung SEPA.",
    planMethods:
      "Langganan diperpanjang setiap periode, jadi pembayarannya memerlukan kartu atau kripto.",
    seePlans: "Lihat paket langganan",
    seePacks: "Beli kredit",
    dismiss: "Nanti saja",
    opening: "Membuka halaman pembayaran",
  },
};
