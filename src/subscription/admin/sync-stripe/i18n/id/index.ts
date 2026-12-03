import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Sinkronkan langganan dari Stripe",
    titleShort: "Sinkronisasi Stripe",
    description:
      "Tarik status, periode tagihan, dan kolom pembatalan dari Stripe ke baris langganan kami. Menandai baris lama tanpa ID Stripe dan periode berakhir sebagai kedaluwarsa. Tidak pernah memberi atau mencabut kredit. Uji coba aktif secara bawaan.",
    fields: {
      subscriptionId: {
        label: "Langganan",
        description:
          "ID langganan kami (uuid) atau ID langganan Stripe (sub_...). Kosongkan jika 'Semua' aktif.",
        placeholder: "sub_... atau uuid langganan",
      },
      all: {
        label: "Semua",
        description:
          "Periksa setiap langganan yang belum dibatalkan atau kedaluwarsa.",
      },
      dryRun: {
        label: "Uji coba",
        description: "Pratinjau perubahan tanpa menyimpan apa pun.",
      },
    },
    response: {
      dryRun: "Uji coba",
      scanned: "Diperiksa",
      changed: "Berubah",
      failed: "Gagal",
      items: "Langganan",
      item: {
        subscriptionId: "Langganan",
        userEmail: "Pengguna",
        providerSubscriptionId: "ID Stripe",
        action: "Tindakan",
        statusBefore: "Status sebelumnya",
        statusAfter: "Status sesudahnya",
        periodEndBefore: "Akhir periode sebelumnya",
        periodEndAfter: "Akhir periode sesudahnya",
        note: "Catatan",
      },
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Target belum diisi",
        description: "Masukkan ID langganan, ID Stripe, atau atur all=true.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu akses admin",
      },
      server: {
        title: "Sinkronisasi gagal",
        description: "Gagal menyinkronkan langganan dari Stripe",
        detail: "Sinkronisasi langganan gagal: {{error}}",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga saat sinkronisasi",
      },
      conflict: {
        title: "Konflik",
        description: "Langganan berubah saat sinkronisasi berlangsung",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke Stripe",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada langganan yang cocok dengan ID tersebut",
        detail: "Tidak ada langganan yang cocok dengan {{id}}",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Jalankan atau batalkan sinkronisasi yang tertunda dulu",
      },
      notConfigured: "Stripe belum dikonfigurasi pada instans ini.",
    },
    success: {
      title: "Sinkronisasi selesai",
      description: "Langganan sudah diperiksa terhadap Stripe",
    },
    notes: {
      keptCanceled:
        "Stripe melaporkan {{stripeStatus}}; tetap dibatalkan (tidak pernah menurunkan status batal).",
      missingInStripe:
        "Tidak ditemukan di Stripe; ditandai batal dan ID Stripe dihapus.",
      expiredLegacy:
        "Tanpa ID Stripe dan periode berakhir {{date}}; ditandai batal.",
      noStripeIdActivePeriod:
        "Tanpa ID Stripe, periode masih berjalan; dibiarkan apa adanya.",
      notStripe: "Penyedia bukan Stripe; dilewati.",
      stripeError: "Kesalahan Stripe: {{error}}",
    },
    widget: {
      submit: "Jalankan sinkronisasi",
      submitting: "Menyinkronkan...",
      preview: "Pratinjau: tidak ada yang disimpan",
      applied: "Diterapkan",
      empty: "Tidak ada yang perlu disinkronkan.",
      none: "tidak ada",
    },
  },
  enums: {
    action: {
      updated: "Diperbarui",
      unchanged: "Sudah sinkron",
      expired: "Kedaluwarsa",
      missingInStripe: "Tidak ada di Stripe",
      skipped: "Dilewati",
      error: "Galat",
    },
  },
};
