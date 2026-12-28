import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cortex",
  backToChat: "Kembali ke chat",
  description:
    "Lihat, edit, atau hapus file, dokumen, percakapan, dan skill yang disimpan AI Anda.",
  openFullPage: "Buka halaman lengkap",
  signIn: {
    title: "Masuk agar AI bisa mengenal dan mengingat Anda.",
    description:
      "Cortex menyimpan ingatan AI dari semua percakapan Anda. Masuk untuk melihat dan mengatur apa yang diingatnya.",
    logIn: "Masuk",
    signUp: "Buat akun gratis",
  },
  modal: {
    title: "Cortex",
    description: "Lihat dan kelola ingatan yang disimpan AI Anda.",
  },
  workspace: {
    explorer: "Penjelajah",
    searchTab: "Cari",
    filterPlaceholder: "Saring berdasarkan nama file",
    refresh: "Muat ulang",
    loading: "Memuat",
    emptyFolder: "Folder kosong",
    loadFailed: "Folder ini tidak bisa dimuat",
    retry: "Coba lagi",
    noFilterMatch:
      "Tidak ada file termuat yang cocok. Buka folder lain atau cari di isi file.",
    showTree: "Tampilkan pohon file",
    hideTree: "Sembunyikan pohon file",
    quickOpen: "Buka file",
    quickOpenPlaceholder: "Ketik nama file",
    quickOpenEmpty: "File tidak ditemukan",
    quickOpenOpenFiles: "File terbuka",
    quickOpenFiles: "File",
    quickOpenSearch: 'Cari "{{query}}" di isi file',
    emptyTitle: "Belum ada file yang dibuka",
    emptyMessage:
      "Pilih file di pohon atau tekan {{shortcut}} untuk langsung ke file.",
    newFile: "File baru",
    newFileTitle: "Path file baru",
    newFileMessage:
      "Kenangan ({{memories}}) adalah apa yang AI kamu tahu tentang kamu dan dipakai di setiap chat. Dokumen ({{documents}}) adalah catatan dan file proyekmu. Masukkan path di salah satunya.",
    newFileInvalid:
      "Path harus berupa file di dalam {{memories}} atau {{documents}}.",
    newFileFailed: "File tidak bisa dibuat: {{message}}",
    newFileCreate: "Buat",
    cancel: "Batal",
    delete: "Hapus",
    deleteTitle: "Hapus {{name}}?",
    deleteMessage:
      "File masuk ke tempat sampah dan AI kamu tidak lagi melihatnya. Kamu bisa mengambilnya kembali dari sana.",
    deleteFailed: "Gagal menghapus: {{message}}",
    emptyGuide:
      "Kenangan adalah yang diingat AI kamu tentang kamu di setiap chat. Dokumen adalah catatan dan file proyekmu. Thread, skill, unggahan, dan folder lain berasal dari chat kamu dan hanya bisa dibaca di sini. Buat file di {{memories}} atau {{documents}} untuk menambah isi sendiri.",
    save: "Simpan",
    saving: "Menyimpan",
    saveFailed: "Belum tersimpan: {{message}}",
    readOnly: "Hanya baca",
    readOnlyHint: "Dibuat dari chat, skill, atau tugas Anda. Ubah di sana.",
    unsaved: "Perubahan belum disimpan",
    closeTab: "Tutup {{name}}",
    discardTitle: "Buang perubahan pada {{name}}?",
    discardMessage: "Semua sejak penyimpanan terakhir akan hilang.",
    discard: "Buang",
    keepEditing: "Lanjut mengedit",
    stats: "{{lines}} baris, {{size}}",
    history: "Riwayat",
    closeHistory: "Tutup riwayat",
    restoreDiff: "Yang berubah di file saat ini jika dipulihkan",
    changeDiff: "Yang dilakukan perubahan ini",
    noDiff: "Tidak ada perbedaan",
    diffTruncated: "Diff panjang, dipersingkat.",
    unsavedBeforeRestore:
      "Simpan atau buang perubahan Anda sebelum memulihkan versi.",
    searchPlaceholder: "Cari di nama dan isi",
    searchHint:
      "Tekan Enter untuk mencari nama file, teks dokumen, dan teks di dalam unggahan dengan format yang didukung.",
    searchNoResults: "Tidak ada hasil",
    searchFailed: "Pencarian gagal: {{message}}",
    fileFailed: "File ini tidak bisa dibuka",
  },
};
