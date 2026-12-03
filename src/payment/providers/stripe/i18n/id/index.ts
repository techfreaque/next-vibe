import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stripe CLI",
  titleShort: "Stripe CLI",
  description: "Pantau webhook Stripe secara lokal",
  category: "Integrasi pembayaran",
  tags: {
    stripe: "Stripe",
    cli: "Baris perintah",
    webhook: "Webhook",
  },

  form: {
    title: "Stripe CLI",
    description: "Teruskan event webhook Stripe ke server lokal Anda",
    fields: {
      port: {
        label: "Port",
        description: "Port lokal tujuan webhook (bawaan: 3000)",
        placeholder: "3000",
      },
    },
  },

  status: {
    authenticated: "Autentikasi berhasil. Siap digunakan.",
    not_authenticated: "Belum terautentikasi. Jalankan 'stripe login'.",
    not_installed: "Stripe CLI belum terpasang. {{instructions}}",
  },

  errors: {
    validation: {
      title: "Konfigurasi tidak valid",
      description: "Periksa konfigurasi Stripe CLI lalu coba lagi",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Gagal terhubung ke Stripe",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Anda tidak memiliki izin untuk menjalankan operasi ini",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akun Anda tidak dapat menjalankan operasi ini",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Stripe CLI belum terpasang",
    },
    serverError: {
      detail: "Pemantau Stripe CLI gagal: {{error}}",
      title: "Kesalahan server",
      description: "Terjadi kesalahan saat menjalankan pemantau webhook Stripe",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    customerRetrievalFailed: {
      detail:
        "Gagal memuat data pelanggan Stripe Anda: {{error}} (pengguna {{userId}})",
      title: "Gagal memuat pelanggan",
      description: "Gagal mengambil informasi pelanggan Stripe",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Masih ada perubahan konfigurasi yang belum disimpan",
    },
    conflict: {
      title: "Konflik operasi",
      description: "Operasi Stripe lainnya sedang berjalan",
    },
    execution_failed: "Operasi Stripe CLI gagal",
    userNotFound: {
      detail: "Akun untuk pengguna {{userId}} tidak ditemukan",
      title: "Pengguna tidak ditemukan",
      description: "Pengguna yang diminta tidak ditemukan",
    },
    customerCreationFailed: {
      detail:
        "Gagal membuat data pelanggan Stripe Anda: {{error}} (pengguna {{userId}})",
      title: "Gagal membuat pelanggan",
      description: "Gagal membuat pelanggan di Stripe",
    },
    checkoutUnavailable: {
      detail:
        "Pembayaran kartu sedang bermasalah di sistem kami. Kami sudah menerima pemberitahuan dan sedang menanganinya. Coba lagi nanti.",
    },
    checkoutCreationFailed: {
      detail: "Gagal memulai pembayaran: {{error}}",
      title: "Gagal membuat sesi pembayaran",
      description: "Gagal membuat sesi pembayaran Stripe",
    },
    webhookVerificationFailed: {
      detail: "Gagal memverifikasi webhook Stripe: {{error}}",
      title: "Verifikasi webhook gagal",
      description: "Gagal memverifikasi tanda tangan webhook",
    },
    subscriptionRetrievalFailed: {
      detail: "Gagal memuat langganan dari Stripe: {{error}}",
      title: "Gagal memuat langganan",
      description: "Gagal mengambil langganan dari Stripe",
    },
    subscriptionCancellationFailed: {
      detail: "Gagal membatalkan langganan: {{error}}",
      title: "Pembatalan langganan gagal",
      description: "Gagal membatalkan langganan di Stripe",
    },
    priceCreationFailed: {
      detail: "Gagal membuat harga di Stripe: {{error}} (produk {{productId}})",
      title: "Gagal membuat harga",
      description: "Gagal membuat harga di Stripe",
    },
    notConfigured: {
      title: "Stripe belum dikonfigurasi",
      description: "Atur STRIPE_SECRET_KEY di file .env",
    },
    stripeCliNotInstalled: "Stripe CLI belum terpasang",
    listenerFailed: "Gagal memulai pemantau webhook Stripe",
  },

  success: {
    title: "Pemantau berjalan",
    description: "Stripe CLI sedang memantau webhook",
  },
};
