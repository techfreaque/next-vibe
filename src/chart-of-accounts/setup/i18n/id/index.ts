import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE: "SKR03 (2024)",
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Austria (ÖKR)",
      DE: "Jerman",
      XX: "IFRS umum",
      SK: "Slovakia (Rámcová účtová osnova)",
    },
  },
  post: {
    title: "Siapkan bagan akun",
    titleShort: "Siapkan bagan akun",
    description:
      "Tambahkan akun yang dibutuhkan perusahaan dari templat standar.",
    companyId: {
      label: "Perusahaan",
      description: "Pilih perusahaan yang akan disiapkan.",
      placeholder: "Pilih perusahaan",
    },
    country: {
      label: "Templat akuntansi",
      description: "Pilih struktur akun yang akan ditambahkan.",
      placeholder: "Pilih templat",
    },
    chart: {
      label: "Bagan akun",
      once: "Anda memilih sekali saja. Setelah penyiapan, bagan ini tidak bisa diganti.",
      skr03:
        "Sudah dipilih. Biarkan saja kecuali konsultan pajak Anda berkata lain.",
      skr04:
        "Pilih ini jika konsultan pajak Anda memakai SKR04. Urutannya mengikuti neraca.",
      kept: "Perusahaan ini sudah memakai {{chart}}. Akunnya tetap seperti semula.",
      wrongCountry: "Pilih bagan akun yang sesuai dengan negaranya.",
    },
    response: {
      created: "Akun ditambahkan",
      skipped: "Akun yang sudah ada dipertahankan",
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Masuk untuk menyiapkan bagan akun",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa perusahaan dan templat akuntansi.",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Hanya pemilik dan admin perusahaan yang dapat menyiapkan akun",
      },
      server: {
        title: "Kesalahan server",
        description: "Coba terapkan ulang templat.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Tinjau pengaturan akun",
        description:
          "Muat ulang akun perusahaan yang ada sebelum menerapkan templat.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      notFound: {
        title: "Templat tidak ditemukan",
        description: "Tidak ada templat bagan akun untuk negara ini",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Bagan akun siap",
      description:
        "Templat sudah diterapkan. Tinjau akun baru dan akun yang sudah ada di bawah.",
    },
    widget: {
      review: "Tinjau akun yang akan disiapkan",
      previewLoading: "Memeriksa akun yang sudah ada…",
      previewFailed: "Jumlah akun saat ini tidak tersedia.",
      existing: "Jumlah akun yang sudah ada {{count}}.",
      empty: "Perusahaan ini belum memiliki akun.",
      consequences:
        "Sistem menambahkan kode akun yang belum ada dari templat dan mempertahankan data yang sudah ada.",
      submit: "Tambahkan akun dari templat",
      back: "Kembali",
      viewAccounts: "Buka bagan akun",
      viewPeriods: "Lihat periode akuntansi",
    },
  },
  title: "Penyiapan bagan akun",
  description: "Siapkan akun perusahaan dari templat",
  category: "Bagan akun",
  tag: "Penyiapan",
};
