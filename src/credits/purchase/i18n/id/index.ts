import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },
  post: {
    title: "Beli kredit",
    titleShort: "Beli kredit",
    description: "Buat sesi pembayaran Stripe untuk pembelian paket kredit",
    container: {
      title: "Beli kredit",
      description: "Beli paket kredit untuk memakai fitur AI",
    },
    quantity: {
      label: "Jumlah",
      description: "Jumlah paket kredit yang ingin dibeli (1-10)",
      placeholder: "Masukkan jumlah (1-10)",
    },
    productId: {
      label: "Paket kredit",
      description: "Pilih ukuran paket yang ingin dibeli",
      placeholder: "Pilih paket",
    },
    prefillPaymentEmail: {
      label: "Isi email saya di halaman pembayaran",
      description:
        "Hanya untuk kripto dan kartu lewat NOWPayments. Kami mengirim email terkonfirmasi Anda ke ChangeNOW, yang menjalankan halaman pembayaran itu, jadi Anda tidak perlu mengetiknya. Jika dimatikan, kolomnya kosong.",
    },
    provider: {
      label: "Pilih metode pembayaran",
      description: "Pilih cara membayar paket kredit Anda.",
      placeholder: "Pilih penyedia pembayaran",
      stripe: "Kartu, PayPal, dan dompet digital",
      stripeDescription:
        "Kartu, PayPal, Apple Pay, dan Google Pay lewat Stripe",
      nowpayments: "Aset kripto",
      nowpaymentsDescription:
        "Bayar dengan Bitcoin, Ethereum, dan aset kripto lainnya",
      cryptoMinimumDisabled:
        "Pembayaran kripto memerlukan minimal {{min}} paket",
    },
    checkoutUrl: {
      content: "URL pembayaran",
    },
    sessionId: {
      content: "ID sesi",
    },
    totalAmount: {
      content: "Total pembayaran (sen)",
    },
    totalCredits: {
      content: "Total kredit",
    },
    pack: {
      addPack: "Tambah satu paket",
      removePack: "Kurangi satu paket",
      qtyCredits: "{{count}} kredit",
      title: "Paket kredit",
      description:
        "Tambah kredit langganan Anda. Kredit ini tidak kedaluwarsa.",
      perPack: "/ paket",
      features: {
        credits: "Termasuk {{count}} kredit",
        expiry: "Kredit tidak kedaluwarsa",
        bestFor: "Tambahan untuk kredit bulanan Anda",
      },
      planRequired: {
        title: "Isi ulang kredit langganan",
        body: "Mulai langganan dulu, lalu beli paket kapan saja saat kredit menipis. Langganan mulai {{price}} per bulan.",
        cta: "Lihat pilihan langganan",
      },
      logIn: "Masuk",
      signUp: "Buat akun",
      signInToBuy:
        "Paket ini menambah kredit langganan. Buat akun gratis dan mulai berlangganan terlebih dahulu.",
      totalSummary: "Total {{totalCredits}} kredit · Bayar {{totalPrice}}",
    },
    submit: {
      text: "Beli paket kredit",
      loading: "Sedang memproses...",
    },
    redirecting: "Membuka halaman pembayaran...",
    openCheckout: "Buka halaman pembayaran",
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Beli kredit",
      loadingText: "Sedang memproses...",
    },
    success: {
      title: "Sesi pembayaran dibuat",
      description: "Sesi pembayaran Stripe berhasil dibuat",
    },
    errors: {
      planRequired: {
        title: "Perlu langganan",
        description:
          "Paket ini menambah kredit langganan aktif. Pilih langganan dulu, lalu tambah paket kapan saja.",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Jumlah pembelian tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan gagal",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk membeli kredit",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk membeli kredit",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat sesi pembayaran",
        detail: "Gagal memulai pembayaran: {{error}}",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik sumber daya",
      },
    },
  },
  errors: {
    userNotFound: {
      title: "Pengguna tidak ditemukan",
      description: "Akun pengguna tidak ditemukan",
    },
    checkoutFailed: {
      title: "Pembayaran gagal",
      description: "Gagal membuat sesi pembayaran untuk pembelian kredit",
    },
  },
};
