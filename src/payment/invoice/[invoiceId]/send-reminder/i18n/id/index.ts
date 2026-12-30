import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "payment",
    invoice: "invoice",
    ar: "ar",
  },
  post: {
    title: "Siapkan pengingat pembayaran",
    titleShort: "Siapkan pengingat",
    description:
      "Buat draf pengingat berisi sisa tagihan yang sudah lewat jatuh tempo dan catatan jika diperlukan.",
    form: {
      title: "Siapkan pengingat",
      description: "Periksa sisa tagihan sebelum membagikan draf.",
    },
    response: {
      success: "Draf pengingat siap",
      message: "Pesan status",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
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
        title: "Tidak ditemukan",
        description: "Faktur tidak ditemukan",
      },
      conflict: {
        title: "Belum lewat jatuh tempo",
        description:
          "Draf pengingat hanya bisa dibuat untuk faktur yang masih terbuka, memiliki sisa tagihan, dan sudah lewat jatuh tempo.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Draf pengingat siap",
      description:
        "Draf tersimpan di riwayat faktur. Pengingat siap dibagikan ke pelanggan.",
    },
  },
  invoiceId: {
    label: "ID faktur",
    description: "ID faktur yang sudah lewat jatuh tempo",
    placeholder: "Masukkan ID faktur",
  },
  message: {
    label: "Pesan pribadi",
    description: "Pesan opsional yang disertakan dalam pengingat",
    placeholder: "Tambahkan catatan pribadi ke pengingat…",
  },
  widget: {
    preview: "Pratinjau pesan",
    copy: "Salin pengingat",
    copied: "Pengingat disalin",
    copyFailed: "Gagal menyalin. Coba lagi",
    download: "Unduh pengingat",
    subject: "Pengingat pembayaran faktur {{number}}",
    body: "Halo,\n\nKami ingin mengingatkan bahwa tagihan sebesar {{amount}} masih belum lunas. Jatuh temponya {{date}}. Bisa beri tahu kapan kamu bisa membayar? Kalau sudah membayar, terima kasih!",
    back: "Kembali",
    submit: "Simpan draf",
    reminderSent:
      "Draf tersimpan di faktur. Kamu bisa menyalin atau mengunduhnya. Tidak ada pesan yang dikirim.",
    viewInvoice: "Lihat faktur",
    automationTitle: "Status pengingat otomatis",
    policyEnabled: "Pengingat otomatis aktif",
    policyDisabled: "Pengingat otomatis nonaktif",
    customerExcluded: "Pelanggan dikecualikan dari pengingat otomatis",
    holdActive: "Penahanan aktif: {{reason}}",
    lastDelivery: "Pengiriman otomatis terakhir: {{stage}} ({{status}})",
    openPolicy: "Kebijakan pengingat",
  },
};
