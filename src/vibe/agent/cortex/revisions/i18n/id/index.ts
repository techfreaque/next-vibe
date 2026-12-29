import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "AI",
      user: "Pengguna",
      background: "Proses latar belakang",
      sync: "Sinkronisasi",
    },
    operation: {
      edit: "Diedit",
      write: "Diedit",
      revert: "Dibatalkan",
      restore: "Dipulihkan",
      create: "Dibuat",
      delete: "Dihapus",
      move: "Dipindahkan",
      protect: "Perlindungan diubah",
      pin: "Dijadikan aturan",
      unpin: "Bukan aturan lagi",
    },
  },
  fields: {
    onlyChange: {
      label: "Satu perubahan saja",
      description:
        "changeId yang ingin dilihat. Kosongkan untuk perubahan terbaru",
    },
    changeId: {
      label: "Perubahan",
      description:
        "Kosongkan untuk membatalkan perubahan terakhir dari chat ini. Untuk yang lain, pakai changeId dari cortex-changes",
    },
    limit: {
      label: "Jumlah",
      description: "Berapa entri yang ditampilkan, terbaru lebih dulu",
    },
    everything: {
      label: "Semua",
      description: "Hapus permanen semua yang ada di sampah",
    },
    path: {
      label: "File",
      description: "Path file Cortex, mis. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Versi",
      description: "revisionId dari salah satu entri cortex-history",
    },
    beforeChange: {
      label: "Versi sebelum perubahan ini",
      description:
        "Pulihkan isi tepat sebelum perubahan ini, bukan tepat sesudahnya",
    },
  },
  response: {
    title: { content: "Nama" },
    changeId: { content: "Perubahan" },
    chatTitle: { content: "Chat" },
    taskName: { content: "Tugas" },
    fileCount: { content: "File" },
    previousPath: { content: "Sebelumnya" },
    reason: { content: "Alasan" },
    undoId: { content: "Batalkan pembatalan ini" },
    deletedAt: { content: "Dihapus" },
    deletedTotal: { text: "Di sampah" },
    erased: { text: "Dihapus permanen" },
    path: { content: "File" },
    fileExists: { text: "File ada" },
    total: { text: "Versi" },
    revisions: { content: "Versi" },
    revisionId: { content: "Versi" },
    createdAt: { content: "Diubah" },
    source: { content: "Diubah oleh" },
    operation: { content: "Alat" },
    added: { content: "Baris ditambah" },
    removed: { content: "Baris dihapus" },
    firstChange: { content: "Kata pertama yang berubah" },
    size: { content: "Ukuran" },
    isCurrent: { text: "Versi sekarang" },
    content: { content: "Isi versi ini" },
    changeDiff: { content: "Yang dilakukan perubahan ini" },
    currentDiff: { content: "Yang berubah kalau dipulihkan" },
    changed: { text: "Dipulihkan" },
    newRevisionId: { content: "Versi untuk membatalkan" },
    updatedAt: { content: "Diperbarui" },
  },
  errors: {
    changeNotFound:
      "Perubahan ini sudah tidak tersimpan. cortex-changes menunjukkan apa yang masih bisa dibatalkan.",
    notInTrash: "File ini tidak ada di sampah.",
    chooseTrash:
      "Berikan revisionId satu file yang dihapus, atau everything true untuk mengosongkan sampah.",
    validation: {
      title: "Input Salah",
      description: "Isi path file Cortex atau revisionId dari cortex-history",
    },
    network: { title: "Offline", description: "Server tidak bisa dihubungi" },
    unauthorized: { title: "Belum Masuk", description: "Masuk dulu" },
    forbidden: {
      title: "Tidak Ada Akses",
      description: "Kamu tidak bisa mengubah file ini",
    },
    notFound: {
      title: "Versi Tidak Ditemukan",
      description: "Versi ini sudah tidak disimpan",
    },
    revisionNotFound:
      "Versi ini sudah tidak disimpan. Kami hanya menyimpan {{perFile}} perubahan terakhir per file. Lihat cortex-history untuk tahu apa yang masih ada.",
    server: {
      title: "Error Server",
      description: "Riwayat tidak bisa dimuat",
    },
    unknown: { title: "Error", description: "Ada yang salah" },
    unsavedChanges: {
      title: "Perubahan Belum Disimpan",
      description: "Simpan atau buang dulu",
    },
    conflict: {
      title: "Konflik",
      description: "File berubah saat dipulihkan. Coba lagi.",
    },
  },
  list: {
    title: "Riwayat File",
    titleShort: "Riwayat",
    description:
      "Menampilkan versi tersimpan dari satu file Cortex, yang terbaru dulu. Tiap entri adalah satu perubahan: kapan terjadi, siapa yang membuatnya (AI atau pengguna), dengan alat apa (edit, write, revert, restore), berapa baris ditambah dan dihapus, dan apakah sama dengan file sekarang. cortex-revision menampilkan satu versi beserta diff-nya terhadap file sekarang, cortex-restore mengembalikannya. Untuk tiap file disimpan 100 perubahan terakhir.",
    dynamicTitle: "Riwayat {{path}}",
    status: {
      loading: "Memuat riwayat...",
      done: "Riwayat",
    },
    submitButton: {
      label: "Lihat riwayat",
      loadingText: "Memuat...",
    },
    success: {
      title: "Riwayat dimuat",
      description: "Versi tersimpan dari file ini",
    },
  },
  view: {
    title: "Versi File",
    titleShort: "Versi",
    description:
      "Menampilkan satu versi tersimpan dari file Cortex: isi lengkapnya, apa yang dilakukan perubahan itu (diff sebelum ke sesudah) dan bedanya dengan file sekarang (currentDiff persis yang akan diterapkan cortex-restore). revisionId diambil dari cortex-history.",
    dynamicTitle: "Versi {{path}}",
    status: {
      loading: "Memuat versi...",
      done: "Versi",
    },
    submitButton: {
      label: "Lihat versi",
      loadingText: "Memuat...",
    },
    success: {
      title: "Versi dimuat",
      description: "Versi tersimpan beserta diff-nya",
    },
  },
  restore: {
    title: "Pulihkan Versi File",
    titleShort: "Pulihkan Versi",
    description:
      "Mengembalikan versi tersimpan dari file Cortex: isi tepat sesudah perubahan itu menjadi isi file sekarang. Dengan beforeChange true, yang kembali adalah isi tepat sebelum perubahan itu, jadi perubahan itu dan semua yang sesudahnya dibatalkan. File yang sudah dihapus akan dibuat lagi. Pemulihan disimpan sebagai versi baru, jadi bisa dibatalkan: panggil lagi dengan newRevisionId yang dikembalikan dan beforeChange true. revisionId diambil dari cortex-history.",
    dynamicTitle: "{{path}} dipulihkan",
    status: {
      loading: "Memulihkan...",
      done: "Dipulihkan",
    },
    submitButton: {
      label: "Pulihkan",
      loadingText: "Memulihkan...",
    },
    success: {
      title: "Versi dipulihkan",
      description: "File sudah berisi versi yang dipulihkan",
    },
  },
  changes: {
    title: "Perubahan terbaru",
    titleShort: "Perubahan",
    description:
      "Menampilkan apa yang baru saja berubah di file pengguna, terbaru lebih dulu, satu entri per permintaan: semua yang dikerjakan asisten untuk satu pesan, beserta chat asalnya dan apa yang terjadi pada setiap file (dibuat, diedit, dipindahkan, dihapus). Untuk membatalkan satu permintaan penuh, berikan changeId-nya ke cortex-undo. Untuk versi satu file, gunakan cortex-history.",
    status: { loading: "Memuat perubahan...", done: "Perubahan" },
    submitButton: { label: "Tampilkan perubahan", loadingText: "Memuat..." },
    success: {
      title: "Perubahan dimuat",
      description: "Yang baru saja berubah",
    },
  },
  undo: {
    title: "Batalkan satu permintaan",
    titleShort: "Batalkan",
    description:
      "Membatalkan semua yang diubah satu permintaan di file pengguna: file yang diedit kembali ke teks lamanya, file yang dihapus muncul lagi, file yang dipindahkan kembali ke tempatnya, file baru masuk ke sampah. File yang berubah lagi setelah itu dibiarkan dan disebutkan alasannya. Perlindungan tidak berubah. Pembatalan ini bisa dibatalkan dengan undoId yang diberikan. Tanpa changeId, yang dibatalkan adalah perubahan terakhir dari chat ini; untuk yang lain, ambil changeId dari cortex-changes.",
    status: { loading: "Membatalkan...", done: "Dibatalkan" },
    submitButton: {
      label: "Batalkan perubahan",
      loadingText: "Membatalkan...",
    },
    success: {
      title: "Dibatalkan",
      description: "File sudah kembali seperti semula",
    },
    changedSince:
      "File ini berubah lagi setelah itu, jadi dibiarkan apa adanya. Gunakan cortex-history untuk mengembalikan satu versi.",
  },
  trash: {
    title: "Sampah",
    titleShort: "Sampah",
    description:
      "Menampilkan file pengguna yang dihapus, terbaru lebih dulu. Teksnya tetap tersimpan di sini sampai pengguna menghapusnya secara permanen. Untuk mengembalikan satu file, panggil cortex-restore dengan revisionId-nya dan beforeChange true.",
    status: { loading: "Memuat sampah...", done: "Sampah" },
    submitButton: { label: "Tampilkan sampah", loadingText: "Memuat..." },
    success: { title: "Sampah dimuat", description: "File yang dihapus" },
  },
  trashDelete: {
    title: "Hapus permanen",
    titleShort: "Hapus permanen",
    description:
      "Menghapus permanen satu file di sampah, atau semua isinya, beserta semua versi yang tersimpan. Tindakan ini tidak bisa dibatalkan.",
    status: { loading: "Menghapus...", done: "Dihapus permanen" },
    submitButton: { label: "Hapus permanen", loadingText: "Menghapus..." },
    success: {
      title: "Dihapus permanen",
      description: "File dan semua versinya sudah hilang",
    },
  },
  widget: {
    askedUndo: "File ini kembali seperti semula.",
    noChangesTitle: "Belum ada perubahan",
    noChangesMessage:
      "Begitu Anda atau asisten mengubah file, perubahannya muncul di sini.",
    oneChange: "Diubah di luar chat",
    moreFiles: "dan {{count}} lainnya",
    undoChange: "Urungkan",
    undoFiles: "Urungkan di semua {{count}} file",
    undoUndo: "Terapkan lagi perubahannya",
    undoneFiles: "Kembali seperti semula",
    nothingToUndo:
      "Tidak ada yang perlu dibatalkan. File sudah seperti semula.",
    leftFiles: "Dibiarkan apa adanya",
    confirmUndoTitle: "Batalkan semua perubahan dari permintaan ini?",
    confirmUndoDescription:
      "Semua file yang diubah kembali seperti semula. File yang berubah lagi setelah itu dibiarkan. Pembatalan ini juga bisa dibatalkan.",
    cancel: "Kembali",
    deleteForGood: "Hapus permanen",
    emptyTrash: "Kosongkan sampah",
    confirmEraseTitle: "Hapus file ini secara permanen?",
    confirmEraseDescription:
      "{{path}} dan semua versinya akan hilang dan tidak bisa dikembalikan.",
    confirmEmptyTitle: "Kosongkan sampah?",
    confirmEmptyDescription:
      "Semua file yang dihapus dan versinya akan hilang dan tidak bisa dikembalikan.",
    trashEmptyTitle: "Sampah kosong",
    trashEmptyMessage:
      "File yang dihapus tetap di sini sampai Anda menghapusnya secara permanen.",
    versionTitle: "Versi dari {{date}}",
    emptyTitle: "Belum ada versi tersimpan",
    emptyMessage:
      "Setiap perubahan file ini muncul di sini. {{perFile}} perubahan terakhir per file disimpan.",
    fileGone:
      "File ini sudah tidak ada. Memulihkan sebuah versi akan membuatnya lagi.",
    current: "Sekarang",
    renamed: "Diganti nama",
    byAi: "Diubah oleh AI",
    byUser: "Diubah oleh kamu",
    byBackground: "Diubah AI Anda atas inisiatif sendiri",
    earlierChanges: "Perubahan sebelumnya pada file ini: {{count}}",
    bySync: "Disinkronkan dari perangkat lain",
    view: "Lihat",
    restore: "Pulihkan",
    restoreBefore: "Pulihkan versi sebelum perubahan ini",
    restoring: "Memulihkan...",
    restored: "Dipulihkan. Isi sebelumnya disimpan sebagai versi baru.",
    alreadyCurrent:
      "Tidak ada yang perlu dipulihkan. Isi file sudah sama persis.",
    undo: "Batalkan pemulihan",
    undone: "Pemulihan dibatalkan.",
    sameAsCurrent: "Versi ini sama dengan file sekarang.",
    showContent: "Tampilkan isi",
    hideContent: "Sembunyikan isi",
    emptyContent: "File kosong",
    confirmTitle: "Pulihkan versi ini?",
    confirmDescription:
      "{{path}} mendapat isi dari {{date}}. Isi sekarang tetap disimpan sebagai versi, jadi kamu bisa membatalkannya.",
    confirmBeforeTitle: "Pulihkan versi sebelum perubahan ini?",
    confirmBeforeDescription:
      "{{path}} kembali seperti tepat sebelum perubahan dari {{date}}. Isi sekarang tetap disimpan sebagai versi, jadi kamu bisa membatalkannya.",
    confirmCancel: "Simpan file sekarang",
    confirmProceed: "Pulihkan",
    failedTitle: "{{name}}: tidak bisa dimuat",
    failedText: "File Anda tidak terpengaruh.",
    retry: "Coba lagi",
  },
};
