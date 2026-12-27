import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Periksa semua file",
    titleShort: "Periksa file",
    description:
      "Periksa setiap file di satu folder atau di seluruh Cortex. Server menyerahkan isi file secara bertahap, menyimpan satu hasil per file, dan menghitungnya. Kirim hasil Anda untuk mendapat file berikutnya, sampai tidak ada yang tersisa.",
    tags: { cortex: "Cortex" },
    status: { loading: "Memeriksa...", done: "Sudah diperiksa" },
    fields: {
      path: {
        label: "Folder",
        description:
          "Folder yang diperiksa. / mencakup memori, dokumen, skill, favorit, dan tugas. Kosongkan untuk melanjutkan pemeriksaan yang belum selesai.",
      },
      findings: {
        label: "Temuan",
        description:
          'Satu entri per file yang sudah diperiksa. status: "finding" dengan temuan Anda, atau "clean" kalau tidak ada yang perlu dilaporkan.',
      },
      findingsFrom: {
        label: "Temuan mulai nomor",
        description: "Baca temuan tersimpan mulai posisi ini.",
      },
      restart: {
        label: "Mulai dari awal",
        description: "Buang temuan lama dan periksa semua file lagi.",
      },
    },
    state: {
      complete: "Semua {{total}} file sudah diperiksa.",
      open: "{{done}} dari {{total}} file sudah diperiksa. Sisa: {{open}}.",
    },
    view: {
      complete: "Semua {{total}} file sudah diperiksa",
      open: "{{done}} dari {{total}} file sudah diperiksa",
      findings: "Temuan",
      findingsOfStep: "Temuan di langkah ini",
      noFindings: "Tidak ada temuan.",
      notChecked: "Belum diperiksa",
      more: "dan {{count}} lagi",
    },
    rejected: {
      empty:
        'Temuan harus ada teksnya. Kalau tidak ada yang perlu dilaporkan, kirim status "clean".',
      partly: "Baru dibaca sebagian. Baca sisanya dulu.",
      changed: "File berubah setelah dibaca. Baca lagi.",
      unread: "Belum dibaca di chat ini.",
      missing: "File itu tidak ada di folder ini.",
      unreadable: "File tidak bisa dibaca.",
    },
    next: {
      check:
        'Periksa file di bawah, lalu panggil {{call}}: satu entri untuk setiap file, status "finding" dengan teks Anda, atau status "clean" kalau tidak ada yang perlu dilaporkan. Jawabannya membawa file berikutnya. File dengan page.next berlanjut di panggilan berikutnya; kirim hasilnya setelah Anda menerima seluruh isinya.',
      owed: 'Isi file ini sudah Anda terima. Yang kurang hanya: {{call}}, satu entri untuk setiap file, status "finding" dengan teks Anda, atau status "clean" kalau tidak ada yang perlu dilaporkan. Kalau isinya sudah tidak ada di hadapan Anda, baca lagi dengan {{read}}.',
      complete:
        "Semua file sudah diperiksa. Sekarang jawab pengguna: apa temuannya dan apa artinya. Pengguna dapat membuka pemeriksaan ini di chat dan melihat setiap temuan.",
      unreadable:
        "File yang tersisa tidak bisa dibaca. Sebutkan file itu kepada pengguna dan jawab dengan yang ada.",
    },
    response: {
      filesDone: { content: "Diperiksa" },
      filesTotal: { content: "File" },
      complete: { text: "Semua diperiksa" },
      note: { content: "Status" },
      next: { content: "Langkah berikutnya" },
      content: { content: "Teks" },
      file: { content: "File" },
      read: { text: "Dibaca" },
      reason: { content: "Alasan" },
      finding: { content: "Temuan" },
    },
    errors: {
      onlyInChat: "File hanya bisa diperiksa di dalam chat.",
      notCounted:
        "Folder ini tidak dihitung. Pilih /, /memories, /documents, /skills, /favorites, atau /tasks.",
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa folder dan temuannya",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Temuan belum tersimpan. Periksa koneksi Anda.",
      },
      unauthorized: {
        title: "Masuk dulu",
        description: "Masuk untuk memeriksa file Anda",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak bisa memeriksa file ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder itu tidak ada",
      },
      server: {
        title: "Tidak tersimpan",
        description: "Server tidak bisa menyimpan temuan",
      },
      unknown: {
        title: "Tidak tersimpan",
        description: "Terjadi sesuatu yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan Anda dulu",
      },
      conflict: { title: "Konflik", description: "Coba lagi" },
    },
    success: {
      title: "Tersimpan",
      description: "Temuan disimpan bersama chat ini",
    },
  },
};
