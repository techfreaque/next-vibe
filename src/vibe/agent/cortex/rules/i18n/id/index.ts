import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Aturan aktif",
    titleShort: "Aturan aktif",
    description:
      "File sematan mana yang benar-benar dimuat sebuah percakapan, menurut catatan pesan terakhirnya. Tanpa percakapan: apa yang akan dimuat pesan berikutnya.",
    tags: { cortex: "Cortex" },
    status: { loading: "Memeriksa aturan...", done: "Aturan diperiksa" },
    fields: {
      threadId: {
        label: "Percakapan",
        description:
          "ID percakapan. Kosongkan untuk melihat apa yang dimuat percakapan baru.",
      },
    },
    state: {
      sent: "Aturan ini disertakan dalam permintaan.",
      next: "Belum ada catatan untuk percakapan ini. Inilah yang akan dimuat pesan berikutnya.",
      upcoming: "Inilah yang akan dimuat pesan berikutnya.",
      changed:
        "File sematanmu sudah berubah sejak itu. Pesan berikutnya memakai keadaan yang baru.",
      none: "Tidak ada aturan. Sematkan file di Cortex agar dimuat di setiap percakapan.",
      ruleChanged: "Berubah sejak itu",
    },
    response: {
      recordedAt: { content: "Dicatat" },
      fromRecord: { text: "Dari catatan" },
      changed: { text: "Berubah sejak itu" },
      note: { content: "Catatan" },
      path: { content: "File" },
      fits: { text: "Dimuat utuh" },
      chars: { content: "Karakter" },
    },
    submitButton: { label: "Tampilkan", loadingText: "Memeriksa aturan..." },
    errors: {
      validation: {
        title: "Percakapan tidak valid",
        description: "Ini bukan ID percakapan",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Periksa koneksimu lalu coba lagi",
      },
      unauthorized: {
        title: "Masuk dulu",
        description: "Masuk untuk melihat aturanmu",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak bisa melihat aturan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Percakapan ini tidak ada",
      },
      server: {
        title: "Gagal dimuat",
        description: "Server gagal memuat aturan",
      },
      unknown: {
        title: "Gagal dimuat",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang dulu perubahanmu",
      },
      conflict: {
        title: "Konflik",
        description: "Coba lagi",
      },
    },
    success: {
      title: "Aturan dimuat",
      description: "Ini aturan percakapan ini",
    },
  },
};
