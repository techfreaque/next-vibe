import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    title: "Prospek yang masuk",
    titleShort: "Prospek yang masuk",
    description: "Semua orang yang mengirim formulir penjaringan prospek Anda",
    tag: "lead-magnet-captures",
    response: {
      items: "Prospek",
      total: "Total",
      page: "Halaman",
      pageSize: "Jumlah per halaman",
    },
    success: {
      title: "Daftar prospek dimuat",
      description: "Daftar prospek yang masuk",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk untuk melanjutkan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: { title: "Tidak ditemukan", description: "Tidak ada prospek" },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
    },
  },
  widget: {
    empty:
      "Belum ada pelanggan. Bagikan halaman skill Anda agar lebih banyak orang mendaftar.",
    exportCsv: "Ekspor CSV",
    columns: {
      date: "Tanggal",
      name: "Nama",
      email: "Email",
      status: "Status",
    },
    statusSuccess: "Tercatat",
    statusFailed: "Gagal",
  },
};
