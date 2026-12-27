import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Edit berkas",
    titleShort: "Edit berkas",
    description:
      "Edit sebagian berkas yang sudah ada. Selalu sertakan path. Untuk mengganti teks, kirim find dan replace bersama-sama. Untuk mengganti rentang baris, kirim startLine, endLine, dan newContent. Gunakan cortex-write untuk membuat berkas atau mengganti seluruh isinya.",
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
          "Teks persis dari file ini, disalin seperti yang ditampilkan cortex-read. Pratinjau file di instruksimu dipendekkan dan digabung dengan ·, jadi tidak pernah cocok. Semua kecocokan diganti secara otomatis tanpa flag replace_all.",
      },
      replace: {
        label: "Ganti",
        description: "Teks pengganti",
      },
      startLine: {
        label: "Baris awal",
        description:
          "Baris pertama yang diganti. Selalu kirim endLine bersamanya; nomor yang sama mengganti satu baris.",
      },
      endLine: {
        label: "Baris akhir",
        description:
          "Baris terakhir yang diganti, termasuk. Wajib bersama startLine; nomor yang sama dengan startLine mengganti satu baris.",
      },
      newContent: {
        label: "Konten baru",
        description:
          "Teks pengganti untuk rentang baris. Sertakan startLine dan endLine bersama newContent. Untuk mengganti seluruh berkas, gunakan cortex-write.",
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
          "Tidak ada file bernama {{name}} di {{roots}}. Untuk membuatnya, panggil {{writeTool}} dengan path {{path}}. Untuk mencari file yang sudah ada, panggil {{listTool}}.",
        existingFiles:
          "Berkas yang tersedia di sekitar lokasi ini. Untuk mengedit berkas yang sudah ada, salin jalurnya yang persis.\n{{files}}",
        findPath:
          "Berkas tidak ditemukan. Cari dengan {{listTool}}, lalu coba lagi dengan jalur lengkap.",
        candidates:
          "Tidak ada file di {{path}}. File bernama {{name}}: {{candidates}}. Edit lagi dengan jalur lengkap file yang dimaksud.",
      },
      findNotFoundClosest:
        'Teks tidak ditemukan: "{{snippet}}" di {{path}}. Baris paling mirip di file:\n{{closest}}\nCoba lagi dengan teks persis dari baris ini, atau ganti dengan startLine {{startLine}} dan endLine {{endLine}}.',
      findNotFound:
        'Teks "{{snippet}}" tidak ditemukan di {{path}}. Baca berkas dengan cortex-read, lalu coba lagi dengan teks yang persis sama.',
      lineRangeOutOfBounds:
        "Rentang baris {{startLine}}-{{endLine}} melewati batas. Berkas hanya berisi {{lineCount}} baris.",
      missingEditStrategy:
        "Sertakan find + replace atau startLine + endLine + newContent. Yang diterima: {{provided}}. Untuk mengganti seluruh berkas, gunakan {{writeTool}}.",
      noParamsProvided: "tidak ada",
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
