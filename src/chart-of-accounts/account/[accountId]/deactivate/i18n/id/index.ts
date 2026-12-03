import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Nonaktifkan akun",
    titleShort: "Nonaktifkan",
    description:
      "Tandai akun sebagai nonaktif tanpa menghapusnya. Akun sistem atau akun dengan baris jurnal yang sudah dibukukan tidak bisa dinonaktifkan.",
    accountId: {
      label: "Akun",
      description: "Akun yang akan dinonaktifkan",
      placeholder: "Pilih akun",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "ID akun tidak valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akun sistem tidak bisa dinonaktifkan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menonaktifkan akun",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Ada transaksi",
        description:
          "Akun yang sudah punya baris jurnal tidak bisa dinonaktifkan",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Akun tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Akun dinonaktifkan",
      description: "Akun kini tidak aktif",
    },
    widget: {
      confirmWarning:
        "Akun ini akan dinonaktifkan. Jika ada transaksi yang sudah dibukukan, tindakan ini tidak bisa dibatalkan.",
      doneLabel: "Selesai",
      confirmTitle: "Nonaktifkan akun?",
      confirmDescription:
        "Setelah dinonaktifkan, akun ini tidak bisa dipakai untuk membuat entri jurnal baru. Entri yang sudah ada tetap tersimpan.",
      confirmButton: "Ya, nonaktifkan",
      cancelButton: "Batal",
    },
  },
  title: "Nonaktifkan akun",
  description: "Nonaktifkan akun tanpa menghapusnya",
  category: "Daftar akun",
  tag: "Akun",
};
