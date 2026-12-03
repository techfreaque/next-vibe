import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Buka periode akuntansi",
    titleShort: "Periode baru",
    description: "Buka periode akuntansi baru untuk perusahaan",
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang akan membuka periode",
      placeholder: "Pilih perusahaan",
    },
    name: {
      label: "Nama periode",
      description: "Mis. Januari 2026",
      placeholder: "Januari 2026",
    },
    startDate: {
      label: "Tanggal mulai",
      description: "Tanggal awal periode",
      placeholder: "",
    },
    endDate: {
      label: "Tanggal akhir",
      description: "Tanggal berakhirnya periode",
      placeholder: "",
    },
    response: { id: "ID periode", name: "Nama" },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa tanggal mulai dan akhir",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin tidak memadai",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat periode",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Periode tumpang tindih",
        description:
          "Rentang tanggal bertumpang tindih dengan periode yang sudah ada",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Periode dibuat",
      description: "Periode akuntansi sudah dibuka",
    },
    widget: {
      viewButton: "Lihat periode",
      back: "Kembali",
    },
  },
  title: "Buat periode",
  description: "Buka periode akuntansi baru",
  category: "Daftar akun",
  tag: "Periode",
};
