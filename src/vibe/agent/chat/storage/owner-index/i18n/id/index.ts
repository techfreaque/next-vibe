import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Pemeliharaan",
  },
  post: {
    title: "Isi indeks pemilik file",
    titleShort: "Indeks pemilik",
    description:
      "Memeriksa semua file yang tersimpan dan mencatat akun atau tamu pemilik setiap file. Dengan begitu, penghapusan akun menemukan file-nya tanpa memindai seluruh penyimpanan. Uji coba hanya menghitung file yang belum tercatat.",
    container: {
      title: "Indeks pemilik file",
      description: "Hitung atau tulis catatan pemilik yang belum ada",
    },
    fields: {
      dryRun: {
        label: "Uji coba",
        description: "Hitung file tanpa catatan pemilik, tanpa menulis apa pun",
      },
    },
    response: {
      namespacesScanned: "Folder diperiksa",
      filesScanned: "File diperiksa",
      ownedFiles: "File dengan pemilik",
      missingRows: "Catatan yang belum ada",
      rowsWritten: "Catatan ditulis",
      scanComplete: "Pemindaian selesai",
      executionTimeMs: "Waktu eksekusi (ms)",
    },
    success: {
      title: "Indeks terisi",
      description: "Pemindaian indeks pemilik selesai",
    },
  },
  errors: {
    failed: "Pengisian indeks pemilik gagal: {{error}}",
    server: {
      title: "Kesalahan indeks",
      description: "Indeks pemilik tidak dapat diisi",
    },
  },
};
