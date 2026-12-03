import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Pemeliharaan",
  },
  post: {
    title: "Pembersihan media tamu",
    titleShort: "Pembersihan media tamu",
    description:
      "Hapus media buatan tamu dari obrolan samaran dan penggunaan alat secara terpisah setelah masa penyimpanannya habis. Hanya berlaku untuk tamu yang belum pernah mendaftar atau masuk. Percakapan tersimpan dan file akun tetap utuh.",
    container: {
      title: "Pembersihan media tamu",
      description: "Tinjau pembersihan terjadwal",
    },
    fields: {
      batchSize: {
        label: "Maks. penghapusan",
        description:
          "Jumlah maksimum file yang dihapus setiap kali tugas berjalan. Sisanya menunggu pembersihan berikutnya.",
      },
      dryRun: {
        label: "Simulasi",
        description:
          "Hitung jumlah file dan byte yang memenuhi syarat tanpa menghapusnya",
      },
    },
    response: {
      cutoff: "Batas waktu penyimpanan",
      namespacesScanned: "Namespace yang diperiksa",
      storedThreadNamespaces: "Percakapan tersimpan yang dilewati",
      filesScanned: "File yang diperiksa",
      eligibleFiles: "File yang memenuhi syarat",
      eligibleBytes: "Byte yang memenuhi syarat",
      filesDeleted: "File yang dihapus",
      bytesDeleted: "Byte yang dihapus",
      skippedTooNew: "Disimpan: masa penyimpanan belum habis",
      skippedUserOwned: "Disimpan: milik akun",
      skippedUnowned: "Disimpan: tidak ada pemilik",
      skippedAccountLead: "Disimpan: prospek tertaut ke akun",
      deferred: "Ditunda hingga pembersihan berikutnya",
      failed: "Gagal",
      rowsDeleted: "Baris Studio yang dihapus",
      scanComplete: "Pemeriksaan selesai",
      executionTimeMs: "Waktu eksekusi (ms)",
    },
    success: {
      title: "Pembersihan selesai",
      description: "Pemeriksaan media tamu selesai",
    },
  },
  errors: {
    scheduledOnly:
      "Hanya tugas cron pembersihan media tamu di produksi yang bisa menghapus file.",
    failed: "Gagal membersihkan media tamu: {{error}}",
    server: {
      title: "Kesalahan pembersihan",
      description: "Gagal membersihkan media tamu",
    },
  },
  task: {
    name: "Pembersihan media tamu",
    description:
      "Hapus setiap hari media tamu yang masa simpannya habis dari obrolan samaran dan penggunaan alat secara terpisah",
  },
};
