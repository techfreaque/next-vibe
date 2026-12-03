import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  success: {
    created: "Sesi portal pelanggan sudah dibuat",
  },
  post: {
    title: "Portal pelanggan",
    titleShort: "Portal pelanggan",
    description: "Buka sesi portal pelanggan untuk mengelola penagihan",
    form: {
      title: "Setelan portal",
      description: "Atur parameter portal pelanggan",
    },
    returnUrl: {
      label: "URL tujuan setelah keluar",
      description: "URL tujuan setelah sesi portal berakhir",
      placeholder: "https://example.com/dashboard",
    },
    response: {
      success: "Sesi portal sudah dibuat",
      message: "Pesan status",
      customerPortalUrl: "URL portal pelanggan",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        detail: "Gagal membuka portal penagihan: {{error}}",
        portalNotConfigured:
          "Stripe Customer Portal belum disiapkan. Atur di https://dashboard.stripe.com/test/settings/billing/portal",
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        noStripeCustomer: "Tidak ada data pelanggan Stripe untuk akun Anda",
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi selesai",
    },
  },
};
