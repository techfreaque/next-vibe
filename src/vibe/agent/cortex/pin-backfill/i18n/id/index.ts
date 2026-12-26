import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Pemeliharaan" },
  post: {
    title: "Sematkan file aturan tersimpan",
    titleShort: "Sematkan aturan",
    description:
      "Menyematkan file aturan yang disimpan di Cortex sebelum penyematan berjalan otomatis, supaya aturannya berlaku di setiap percakapan. File yang sudah dilepas sematannya atau diarsipkan tidak berubah. Uji coba hanya menghitung.",
    container: {
      title: "File aturan",
      description: "Hitung atau sematkan file aturan yang belum disematkan",
    },
    fields: {
      dryRun: {
        label: "Uji coba",
        description: "Hanya menghitung, tidak mengubah apa pun",
      },
      userId: {
        label: "ID akun",
        description: "Hanya akun ini. Kosong: semua akun",
      },
    },
    response: {
      files: "File belum disematkan",
      users: "Akun",
      filesOverLimit: "File melebihi batas prompt",
      filesPinned: "File disematkan",
    },
    success: { title: "Selesai", description: "File aturan sudah diperiksa" },
  },
  errors: {
    server: {
      title: "Gagal menyematkan",
      description: "File aturan tidak bisa disematkan",
    },
  },
};
