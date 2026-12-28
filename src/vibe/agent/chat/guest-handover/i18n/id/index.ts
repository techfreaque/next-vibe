import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Pemeliharaan" },
  post: {
    title: "Pindahkan karya tamu ke akunnya",
    titleShort: "Karya tamu",
    description:
      "Memasukkan hasil Create, chat, dan folder yang dibuat sebagai tamu ke akun yang didaftarkan pengunjung itu. Pengunjung dengan dua akun tidak diubah.",
    submit: "Jalankan",
    dryRun: "Uji coba",
    dryRunHint: "Menampilkan apa yang akan dipindahkan tanpa mengubah apa pun",
    undoKeys: "Kembalikan entri ini",
    undoKeysHint:
      "Kunci pembatalan dari proses sebelumnya. Entri kembali ke tamu, yang lain tidak berubah.",
    found: "Ditemukan",
    changed: "Diubah",
    accounts: "Akun",
    rows: "Entri",
    nothing: "Tidak ada yang tersisa",
    nothingHint:
      "Semua entri tamu dengan pemilik yang jelas sudah ada di akunnya.",
    kindLabel: "Jenis",
    kind: { studio: "Hasil Create", folder: "Folder", chat: "Chat" },
    undoKey: "Kunci pembatalan",
    account: "Akun",
    success: "Proses selesai",
    errors: {
      validation: {
        title: "Periksa kunci pembatalan",
        description: "Setidaknya satu kunci tidak valid.",
      },
      access: {
        title: "Tidak ada akses",
        description: "Hanya admin yang bisa menjalankan ini.",
      },
      server: {
        title: "Proses gagal",
        description: "Tidak ada yang diubah. Penyebabnya ada di log error.",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Periksa koneksi, lalu jalankan lagi.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Data belum dikirim.",
      },
    },
  },
};
