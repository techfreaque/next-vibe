import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Pemeliharaan",
  },
  post: {
    title: "Pembersihan penyimpanan",
    titleShort: "Pembersihan penyimpanan",
    description:
      "Hapus file tersimpan milik akun yang sudah dihapus dan tamu yang sesinya telah berakhir. File dihapus sesuai antrean. Jika antrean kosong, proses dilewati.",
    container: {
      title: "Pembersihan penyimpanan",
      description: "Pratinjau atau jalankan pembersihan sesuai antrean",
    },
    fields: {
      auditOwnerIndex: {
        label: "Periksa indeks pemilik",
        description:
          "Cari file di penyimpanan yang terlewat oleh indeks pemilik dalam antrean penghapusan",
      },
      dryRun: {
        label: "Simulasi",
        description: "Hitung file yang cocok tanpa menghapusnya",
      },
    },
    response: {
      pendingJobs: "Tugas dalam antrean",
      completedJobs: "Tugas selesai",
      namespacesScanned: "Namespace yang dipindai",
      filesMatched: "File yang cocok",
      bytesMatched: "Jumlah byte yang cocok",
      filesDeleted: "File dihapus",
      bytesDeleted: "Byte dihapus",
      failed: "Gagal",
      scanComplete: "Pemindaian selesai",
      executionTimeMs: "Waktu eksekusi (ms)",
    },
    success: {
      title: "Pembersihan selesai",
      description: "Proses pembersihan penyimpanan selesai",
    },
  },
  errors: {
    failed: "Pembersihan penyimpanan gagal: {{error}}",
    server: {
      title: "Kesalahan pembersihan",
      description: "Pembersihan penyimpanan gagal",
    },
  },
  task: {
    auditName: "Pemeriksaan penghapusan file",
    auditDescription:
      "Periksa apakah indeks pemilik melewatkan file dalam antrean penghapusan",
    name: "Pembersihan penyimpanan",
    description:
      "Setiap 15 menit, hapus file tersimpan milik akun yang sudah dihapus dan tamu yang sesinya telah berakhir",
  },
};
