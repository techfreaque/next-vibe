import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Gunakan file dari memori sebagai aturan di setiap obrolan",
    titleShort: "Sematkan",
    dynamicTitle: "Gunakan {{path}} sebagai aturan di setiap obrolan",
    unpinTitle:
      "Berhenti menggunakan {{path}} sebagai aturan di setiap obrolan",
    description:
      "Memuat file memori sebagai aturan di setiap percakapan, atau menghentikannya. Tidak perlu menulis baris header di file.",
    tags: { cortex: "Cortex" },
    status: { loading: "Menyimpan...", done: "Tersimpan" },
    fields: {
      path: {
        label: "File",
        description: "File di /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "Muat di setiap percakapan",
        description:
          "Aktif: file menjadi aturan di setiap percakapan. Nonaktif: file tetap tersimpan, tapi bukan aturan lagi.",
      },
    },
    response: {
      path: { content: "File" },
      pinned: { text: "Disematkan" },
      pinFits: { text: "Muat di prompt" },
      note: { content: "Catatan sematan" },
    },
    submitButton: {
      label: "Simpan",
      loadingText: "Menyimpan...",
    },
    errors: {
      invalidPath: "Hanya file di /memories yang bisa disematkan.",
      validation: {
        title: "File tidak valid",
        description: "Jalur ini tidak bisa disematkan",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Perubahan belum tersimpan. Periksa koneksimu.",
      },
      unauthorized: {
        title: "Masuk dulu",
        description: "Masuk untuk mengubah aturanmu",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak bisa mengubah file ini",
      },
      notFound: {
        title: "File tidak ditemukan",
        description: "Tidak ada file di jalur ini",
      },
      server: {
        title: "Belum tersimpan",
        description: "Server gagal menyimpan perubahan",
      },
      unknown: {
        title: "Belum tersimpan",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang dulu perubahanmu",
      },
      conflict: {
        title: "Konflik",
        description: "File berubah pada saat yang sama. Coba lagi.",
      },
    },
    success: {
      title: "Tersimpan",
      description: "Perubahan berlaku mulai pesan berikutnya",
    },
  },
};
