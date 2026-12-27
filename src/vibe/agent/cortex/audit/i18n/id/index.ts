import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Periksa semua file",
    titleShort: "Periksa file",
    description: "Periksa setiap file dalam satu folder atau seluruh Cortex. Server menyebutkan filenya, menyimpan satu temuan per file, dan menghitungnya. Baca file sampai habis, kirim temuannya, ulangi sampai tidak ada yang tersisa.",
    tags: { cortex: "Cortex" },
    status: { loading: "Memeriksa...", done: "Sudah diperiksa" },
    fields: {
      path: { label: "Folder", description: "Folder yang diperiksa. / mencakup memori, dokumen, skill, favorit, dan tugas." },
      findings: { label: "Temuan", description: "Satu entri per file yang dibaca sampai habis: path dan temuannya." },
      findingsFrom: { label: "Temuan mulai nomor", description: "Baca temuan tersimpan mulai posisi ini." },
      restart: { label: "Mulai dari awal", description: "Buang temuan lama dan periksa semua file lagi." },
    },
    state: { complete: "Semua {{total}} file sudah diperiksa.", open: "{{done}} dari {{total}} file sudah diperiksa. Sisa: {{open}}." },
    rejected: { partly: "Baru dibaca sebagian. Baca sisanya dulu.", changed: "File berubah setelah dibaca. Baca lagi.", unread: "Belum dibaca di chat ini.", missing: "File itu tidak ada di folder ini." },
    response: {
      filesDone: { content: "Diperiksa" },
      filesTotal: { content: "File" },
      complete: { text: "Semua diperiksa" },
      note: { content: "Status" },
      file: { content: "File" },
      read: { text: "Dibaca" },
      reason: { content: "Alasan" },
      finding: { content: "Temuan" },
    },
    errors: {
      onlyInChat: "File hanya bisa diperiksa di dalam chat.",
      notCounted: "Folder ini tidak dihitung. Pilih /, /memories, /documents, /skills, /favorites, atau /tasks.",
      validation: { title: "Permintaan tidak valid", description: "Periksa folder dan temuannya" },
      network: { title: "Tidak ada koneksi", description: "Temuan belum tersimpan. Periksa koneksi Anda." },
      unauthorized: { title: "Masuk dulu", description: "Masuk untuk memeriksa file Anda" },
      forbidden: { title: "Tidak diizinkan", description: "Anda tidak bisa memeriksa file ini" },
      notFound: { title: "Tidak ditemukan", description: "Folder itu tidak ada" },
      server: { title: "Tidak tersimpan", description: "Server tidak bisa menyimpan temuan" },
      unknown: { title: "Tidak tersimpan", description: "Terjadi sesuatu yang tidak terduga" },
      unsavedChanges: { title: "Perubahan belum disimpan", description: "Simpan atau buang perubahan Anda dulu" },
      conflict: { title: "Konflik", description: "Coba lagi" },
    },
    success: { title: "Tersimpan", description: "Temuan disimpan bersama chat ini" },
  },
};
