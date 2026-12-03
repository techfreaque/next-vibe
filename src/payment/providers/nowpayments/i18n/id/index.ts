import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  name: "NOWPayments",
  description: "Penyedia pembayaran kripto yang mendukung langganan",

  cli: {
    post: {
      title: "CLI NOWPayments",
      description: "Kelola tunnel webhook NOWPayments dengan ngrok",
      category: "Pembayaran",
      tags: {
        nowpayments: "NOWPayments",
        cli: "CLI",
        webhook: "Webhook",
      },
      operations: {
        check: "Periksa",
        install: "Pasang",
        tunnel: "Tunnel",
        status: "Status",
      },
      form: {
        title: "Operasi CLI NOWPayments",
        description: "Atur dan kelola tunnel ngrok untuk webhook NOWPayments",
        fields: {
          operation: {
            label: "Operasi",
            description: "Pilih operasi yang ingin dijalankan",
            placeholder: "Pilih operasi",
          },
          port: {
            label: "Port",
            description: "Port lokal untuk tunnel (bawaan: 3000)",
            placeholder: "3000",
          },
        },
      },
      errors: {
        validationFailed: {
          title: "Kesalahan validasi",
          description: "Operasi atau parameter tidak valid",
        },
        networkError: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung ke jaringan",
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
          description: "Gagal menjalankan operasi",
        },
        unknownError: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak dikenal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Konflik sumber daya",
        },
      },
      response: {
        title: "Respons",
        description: "Hasil operasi",
        fields: {
          success: "Berhasil",
          installed: "Terpasang",
          version: "Versi",
          status: "Status",
          output: "Keluaran",
          instructions: "Petunjuk",
          tunnelUrl: "URL tunnel",
          webhookUrl: "URL webhook",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi berhasil",
      },
    },
  },

  errors: {
    userNotFound: {
      detail: "Akun untuk pengguna {{userId}} tidak ditemukan",
      title: "Pengguna tidak ditemukan",
      description: "Pengguna yang diminta tidak ditemukan",
    },
    customerCreationFailed: {
      detail:
        "Gagal membuat data pelanggan NOWPayments Anda: {{error}} (pengguna {{userId}})",
      title: "Gagal membuat pelanggan",
      description: "Gagal menyiapkan data pelanggan NOWPayments: {{error}}",
    },
    productNotFound: {
      detail: "Produk tidak ditemukan: {{productId}}",
      title: "Produk tidak ditemukan",
      description: "Produk yang diminta tidak ditemukan: {{productId}}",
    },
    userEmailRequired: {
      title: "Email pengguna diperlukan",
      description: "Email pengguna diperlukan untuk berlangganan: {{userId}}",
    },
    checkoutCreationFailed: {
      detail: "Gagal memulai pembayaran kripto: {{error}}",
      title: "Gagal membuat sesi pembayaran",
      description: "Gagal membuat sesi pembayaran NOWPayments: {{error}}",
    },
    invoiceCreationFailed: {
      detail: "Gagal membuat faktur NOWPayments: {{error}}",
      title: "Gagal membuat faktur",
      description: "Gagal membuat faktur NOWPayments: {{error}}",
    },
    invalidApiKey: {
      detail:
        "Kunci API NOWPayments tidak valid. Periksa NOWPAYMENTS_API_KEY di lingkungan Anda dan cocokkan kuncinya di https://nowpayments.io/app/dashboard",
      title: "Kunci API tidak valid",
      description:
        "Kunci API NOWPayments tidak valid. Periksa konfigurasi dan pastikan kunci API dari https://nowpayments.io/app/dashboard masih valid",
    },
    planCreationFailed: {
      title: "Gagal membuat paket",
      description: "Gagal membuat paket langganan NOWPayments: {{error}}",
    },
    subscriptionCreationFailed: {
      title: "Gagal membuat langganan",
      description: "Gagal membuat langganan NOWPayments: {{error}}",
    },
    subscriptionRetrievalFailed: {
      detail: "Gagal memuat langganan NOWPayments: {{error}}",
      title: "Gagal memuat langganan",
      description: "Gagal mengambil data langganan NOWPayments: {{error}}",
    },
    subscriptionCancellationFailed: {
      detail: "Gagal membatalkan langganan NOWPayments: {{error}}",
      title: "Gagal membatalkan langganan",
      description: "Gagal membatalkan langganan NOWPayments: {{error}}",
    },
    subscriptionListFailed: {
      detail: "Gagal memuat daftar langganan NOWPayments: {{error}}",
      title: "Gagal memuat daftar langganan",
      description: "Gagal mengambil daftar langganan NOWPayments: {{error}}",
    },
    notConfigured: {
      title: "NOWPayments belum dikonfigurasi",
      description:
        "NOWPayments belum dikonfigurasi. Tetapkan NOWPAYMENTS_API_KEY dan NOWPAYMENTS_IPN_SECRET di .env",
    },
    webhookVerificationFailed: {
      detail: "Gagal memverifikasi webhook NOWPayments: {{error}}",
      invalidSignature: "Tanda tangan webhook tidak cocok",
      title: "Verifikasi webhook gagal",
      description:
        "Gagal memverifikasi tanda tangan webhook NOWPayments: {{error}}",
    },
    paymentStatusFailed: {
      detail: "Gagal membaca status pembayaran dari NOWPayments: {{error}}",
      title: "Gagal memuat status pembayaran",
      description:
        "Gagal mengambil status pembayaran dari NOWPayments: {{error}}",
    },
  },

  success: {
    invoiceCreated: {
      title: "Faktur dibuat",
      description: "Faktur NOWPayments berhasil dibuat",
    },
    webhookVerified: {
      title: "Webhook terverifikasi",
      description: "Webhook NOWPayments berhasil diverifikasi",
    },
    paymentStatusRetrieved: {
      title: "Status pembayaran dimuat",
      description: "Status pembayaran NOWPayments berhasil dimuat",
    },
  },
};
