import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Impor cerita",
  description:
    "Pantau pengindeksan, cari kutipan, dan tinjau saran kanon dari cerita yang diimpor.",
  uploadDescription:
    "Pilih berkas Markdown atau teks UTF-8 hingga 1 MiB. Masukkan nama beserta ekstensi.",
  indexDescription:
    "Indeks kumpulan kutipan berikutnya. Anda bisa melanjutkan dari berkas pengetahuan proyek ini.",
  fields: {
    folder: "Folder proyek",
    file: "Berkas cerita",
    name: "Nama berkas beserta ekstensi",
    page: "Halaman",
    query: "Cari kutipan cerita",
    indexed: "Kutipan yang sudah diindeks",
  },
  errors: {
    invalid:
      "File ini tidak berisi teks yang bisa dibaca. Pilih file UTF-8 yang berisi teks, maksimal 1 MiB.",
    invalidName:
      "Nama file harus berakhiran .md, .markdown, atau .txt. Nama tidak boleh diawali titik atau memuat tanda kutip, garis miring, atau dua titik berurutan.",
    denied: "Anda memerlukan izin untuk mengelola proyek ini.",
    missing: "Proyek atau sumber yang diimpor tidak tersedia.",
    changed:
      "Pembagian kutipan berubah. Hapus lalu impor ulang sumber untuk membangun kembali indeks.",
    failed: "Impor cerita gagal diperbarui.",
  },
  ui: {
    saved: "Impor cerita diperbarui.",
    back: "Kembali",
    upload: "Impor cerita",
    saving: "Menyimpan cerita…",
    duplicate:
      "Berkas dengan byte yang sama sudah ada dalam proyek. Kutipan yang telah diindeks digunakan kembali.",
    progress: "{{indexed}} dari {{total}} kutipan diindeks",
    estimate: "Perkiraan biaya pengindeksan: {{credits}} kredit",
    open: "Lihat sumber",
    continue: "Indeks kumpulan berikutnya",
    indexing: "Mengindeks kutipan…",
    download: "Unduh berkas asli",
    passages: "Kutipan yang diindeks",
    suggestions: "Saran kanon",
    noSuggestions:
      "Tidak ada anotasi kanon baru di halaman ini. Gunakan baris seperti Character: Iona: Menjaga mercusuar untuk mengusulkan fakta.",
    lines: "Baris {{first}}–{{last}}",
    current: "Saat ini: {{value}}",
    proposed: "Saran: {{value}}",
    empty: "Belum ada cerita yang diimpor.",
    search: "Cari",
    noMatches: "Tidak ada kutipan yang cocok.",
    previous: "Sebelumnya",
    next: "Berikutnya",
  },
};
