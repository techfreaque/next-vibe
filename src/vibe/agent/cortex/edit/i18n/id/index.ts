import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Edit berkas",
    titleShort: "Edit berkas",
    description:
      "Mengubah sebagian berkas yang sudah ada: find adalah teks yang ada sekarang, replace adalah teks penggantinya. Gunakan cortex-write untuk membuat berkas atau mengganti seluruh isinya.",
    dynamicTitle: "{{path}} diedit",
    plannedTitle: "Edit {{path}}",
    status: {
      loading: "Mengedit…",
      done: "Diedit",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Jalur",
        description: "Berkas yang ingin diedit",
      },
      find: {
        label: "Cari",
        description:
          "Teks persis dari file ini, disalin seperti yang ditampilkan cortex-read, dan cukup panjang sehingga hanya cocok di satu tempat. Pratinjau file di instruksi Anda dipendekkan dan digabung dengan ·, jadi tidak pernah cocok",
      },
      replace: {
        label: "Ganti",
        description:
          "Teks yang akan ada di sana. Kosong berarti teks dihapus. Untuk menyisipkan, ulangi teks dari find lalu tambahkan teks barunya",
      },
      replaceAll: {
        label: "Ubah semua tempat",
        description:
          "Hanya jika teks ini harus berubah di semua tempat, misalnya sebuah nama. Jika tidak, teks yang muncul lebih dari sekali ditolak dan tempatnya ditampilkan",
      },
    },
    submitButton: {
      label: "Terapkan",
      loadingText: "Menerapkan…",
    },
    response: {
      path: { content: "Jalur" },
      size: { text: "Ukuran" },
      replacements: { text: "Perubahan" },
      updatedAt: { content: "Diperbarui" },
      revisionId: { content: "Revisi" },
      diff: { content: "Yang berubah" },
      pinned: { text: "Disematkan" },
      pinFits: { text: "Muat di prompt" },
      note: { content: "Catatan sematan" },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa path dan pasangan find/replace",
      },
      network: { title: "Luring", description: "Server tidak dapat dijangkau" },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Berkas ini tidak bisa diedit",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Berkas tidak ada",
        noSuchName:
          "Tidak ada yang diubah: {{path}} tidak ada, dan tidak ada file bernama {{name}} di {{roots}}.\n\nUntuk membuatnya, panggil {{writeTool}} dengan path ini dan isi lengkapnya. Untuk mencari file yang sudah ada, panggil {{listTool}}.",
        existingFiles:
          "Berkas yang tersedia di sekitar lokasi ini. Untuk mengedit berkas yang sudah ada, salin jalurnya yang persis.\n{{files}}",
        findPath:
          "Tidak ada yang diubah: file tidak ada.\n\nCari dengan {{listTool}}, lalu coba lagi dengan jalur lengkap.",
        candidates:
          "Tidak ada yang diubah: {{path}} tidak ada.\n\nFile dengan nama yang sama di tempat lain: {{candidates}}. Jika salah satunya yang dimaksud, edit dengan jalur lengkapnya. Untuk membuat {{path}}, panggil {{writeTool}} dengan isi lengkapnya.",
      },
      findNotFoundFile:
        'Teks tidak ditemukan: "{{snippet}}" di {{path}}. Tidak ada yang diubah. Isi file saat ini:\n{{text}}\nSalin teks yang ingin diubah dari sini ke find.',
      findNotFoundClosest:
        'Teks tidak ditemukan: "{{snippet}}" di {{path}}. Tidak ada yang diubah. Bagian file yang paling mirip:\n{{closest}}\nSalin teks yang ingin diubah dari sini ke find.',
      findMany:
        "Teks ini muncul {{count}} kali di {{path}}. Tidak ada yang diubah. Salin lebih banyak teks di sekitar tempat yang benar ke find agar hanya cocok di sana, atau kirim replaceAll true untuk mengubah semuanya. Tempatnya:\n{{places}}",
      tooLarge:
        "{{path}} terlalu besar untuk diedit di sini. Tidak ada yang diubah. Ubah dengan perintah, misalnya sed.",
      notText:
        "{{path}} bukan teks UTF-8 dan akan rusak kalau diedit. Tidak ada yang diubah. Ubah dengan perintah.",
      findNotFound:
        'Teks "{{snippet}}" tidak ditemukan di {{path}}. Tidak ada yang diubah. Baca berkas dengan cortex-read, lalu coba lagi dengan teks yang persis sama.',
      server: { title: "Kesalahan server", description: "Terjadi kesalahan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau batalkan perubahan terlebih dahulu",
      },
      conflict: {
        title: "Konflik",
        description: "Berkas berubah saat diedit",
      },
    },
    success: {
      title: "Diedit",
      description: "Perubahan tersimpan",
    },
  },
};
