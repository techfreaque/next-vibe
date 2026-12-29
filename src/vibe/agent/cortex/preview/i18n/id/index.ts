import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Lihat Perubahan Sebelum Disimpan",
    titleShort: "Pratinjau",
    description:
      "Menampilkan apa yang berubah pada file Cortex jika diedit, ditulis ulang, dihapus, atau dipindahkan. Tidak mengubah apa pun.",
    tags: { cortex: "Cortex" },
    status: { loading: "Memuat pratinjau...", done: "Pratinjau siap" },
    fields: {
      change: { label: "Perubahan" },
      path: {
        label: "Path",
        description:
          "Untuk memeriksa penghapusan, masukkan jalur Cortex, tautan Cortex, atau URL media salinan tersimpan.",
      },
      to: { label: "Path baru" },
      find: { label: "Teks yang diganti" },
      replace: { label: "Teks baru" },
      replaceAll: { label: "Ubah semua tempat" },
      content: { label: "Isi baru file" },
      recursive: { label: "Sertakan isi folder" },
      instanceId: { label: "Instans" },
      threadId: { label: "Obrolan" },
    },
    response: {
      eligibility: { content: "Izin hapus" },
      path: { content: "Path" },
      files: { content: "File" },
      fileCount: { content: "Jumlah file" },
      isNew: { content: "File baru" },
      diff: { content: "Perubahan" },
      instance: { content: "Instans" },
      problem: { content: "Mengapa tidak ada yang berubah" },
    },
    modes: { edit: "Edit", write: "Tulis", delete: "Hapus", move: "Pindahkan" },
    submit: "Tampilkan pratinjau",
    widget: {
      onInstance: "Di {{instance}}",
      newFile: "File baru",
      unchanged: "Isinya tetap sama.",
      deleteCount: "File yang akan dihapus: {{count}}",
      moveCount: "File yang akan dipindahkan: {{count}}",
      showAll: "Tampilkan semua ({{count}})",
      showLess: "Tampilkan lebih sedikit",
      more: "{{count}} file lain tidak ditampilkan di sini.",
      adjust: "Sesuaikan",
      hide: "Sembunyikan kolom",
      failed:
        "Pratinjau tidak bisa dimuat. Kolom di bawah menunjukkan apa yang diminta.",
    },
    eligibility: {
      eligible: "Bisa dipindahkan ke sampah.",
      confirmationRequired: "Penghapusan perlu konfirmasimu.",
      confirmationUnavailable:
        "Penghapusan perlu konfirmasi. Panggilan ini tidak bisa memintanya.",
      blocked: "Perlindungan mencegah penghapusan lewat panggilan ini.",
      needsProposal:
        "Asisten harus mengusulkan penghapusan ini terlebih dahulu.",
    },
    protection: {
      confirm: "Asisten perlu konfirmasimu untuk menghapus {{path}}.",
      block: "Asisten tidak bisa menghapus {{path}}.",
    },
    problems: {
      invalidPath:
        "Masukkan jalur Cortex yang valid atau referensi ke salinan tersimpan.",
      root: "Folder utama ini tetap ada. Kamu bisa menghapus isinya.",
      readOnly: "Lokasi ini hanya bisa dibaca.",
      alreadyDeleted:
        "Item ini sudah ada di sampah atau sudah dihapus permanen.",
      ambiguousMedia:
        "Beberapa file Cortex merujuk ke media ini. Gunakan jalur Cortex yang tepat untuk salinan yang ingin dihapus.",
      mount:
        "Periksa item ini di lokasi penyimpanannya. Pratinjau ini mencakup dokumen dan memori Cortex.",
      unreachable:
        "File ini ada di {{instance}}, dan instans itu tidak mengirim isinya. Perubahannya tidak terlihat di sini. Jika Anda setujui, perubahan tetap dilakukan di sana.",
      missing: "File ini tidak ada. Jika Anda setujui, tidak ada yang berubah.",
      noMatch:
        "Teks yang ingin diganti tidak ada di file. Jika Anda setujui, tidak ada yang berubah.",
      notUnique:
        "Teks yang akan diganti muncul lebih dari sekali di file ini. Jika Anda setujui, tidak ada yang berubah.",
      needsRecursive:
        "Ini folder, dan isinya tidak disertakan. Jika Anda setujui, tidak ada yang dihapus.",
      targetTaken:
        "Sudah ada sesuatu di tempat baru. Jika Anda setujui, tidak ada yang dipindahkan.",
    },
    errors: {
      validation: {
        title: "Kesalahan Validasi",
        description: "Pratinjau tidak bisa dimuat.",
      },
      network: {
        title: "Kesalahan Jaringan",
        description: "Pratinjau tidak bisa dimuat.",
      },
      unauthorized: {
        title: "Tidak Diizinkan",
        description: "Pratinjau tidak bisa dimuat.",
      },
      forbidden: {
        title: "Dilarang",
        description: "Pratinjau tidak bisa dimuat.",
      },
      notFound: {
        title: "Tidak Ditemukan",
        description: "Pratinjau tidak bisa dimuat.",
      },
      server: {
        title: "Kesalahan Server",
        description: "Pratinjau tidak bisa dimuat.",
      },
      unknown: {
        title: "Kesalahan Tidak Diketahui",
        description: "Pratinjau tidak bisa dimuat.",
      },
      unsavedChanges: {
        title: "Perubahan Belum Disimpan",
        description: "Pratinjau tidak bisa dimuat.",
      },
      conflict: {
        title: "Konflik",
        description: "Pratinjau tidak bisa dimuat.",
      },
    },
    success: { title: "Pratinjau siap", description: "Tidak ada yang diubah" },
  },
};
