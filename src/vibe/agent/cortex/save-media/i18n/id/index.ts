import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Simpan Media ke Cortex",
    titleShort: "Simpan ke Cortex",
    description:
      "Simpan gambar, video, atau rekaman untuk seterusnya, meski obrolan asalnya Anda hapus.",
    aiDescription:
      "Menyimpan file hasil generate atau unggahan untuk selamanya. /gens/ dan /uploads/ adalah koleksi otomatis yang terikat ke chat: menghapus chat ikut menghapus medianya. Alat ini menyimpan salinan mandiri file tersebut dan menulis file Cortex yang menampilkannya (folder bawaan /documents/media/). Menghapus chat nanti tidak menyentuh salinan ini. Berikan source: path /gens/ atau /uploads/ dari cortex-list, atau URL file tersimpan yang persis (imageUrl, audioUrl, videoUrl) dari file yang dibuat atau diunggah di sini. path opsional: lokasi file Cortex, di bawah /documents/ atau /memories/, berakhiran .md. title opsional. Tidak tersedia di chat samaran. Mengembalikan path, link (taruh di catatan untuk menunjuk file; tetap berlaku setelah file dipindahkan atau ganti nama) dan mediaUrl (pakai mediaUrl sebagai input untuk alat media lain). Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file. Gunakan jalur Cortex untuk menghapus salinan. Untuk memeriksanya dulu, gunakan cortex-preview dengan change=delete.",
    dynamicTitle: "Disimpan di {{path}}",
    status: {
      loading: "Menyimpan...",
      done: "Tersimpan",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "File yang disimpan",
        description:
          "Path /gens/ atau /uploads/, atau URL tersimpan dari salah satu file-mu",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Simpan sebagai",
        description:
          "File Cortex di bawah /documents/ atau /memories/. Kosong: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Judul",
        description: "Judul file Cortex. Kosong: prompt atau nama file",
      },
    },
    submitButton: {
      label: "Simpan ke Cortex",
      loadingText: "Menyimpan...",
    },
    response: {
      path: { content: "Jalur Cortex" },
      link: { content: "Tautan untuk catatan" },
      mediaUrl: { content: "URL media" },
      mimeType: { content: "Jenis" },
      size: { text: "Ukuran" },
    },
    errors: {
      validation: {
        title: "Periksa input",
        description:
          "Berikan path /gens/ atau /uploads/, atau URL file tersimpan",
      },
      network: { title: "Offline", description: "Server tidak bisa dihubungi" },
      unauthorized: { title: "Belum masuk", description: "Masuk dulu" },
      forbidden: {
        title: "Tidak diizinkan",
        description: "File ini tidak bisa disimpan ke Cortex-mu",
      },
      notFound: {
        title: "File tidak ditemukan",
        description: "File tidak ada atau bukan milikmu",
      },
      server: { title: "Kesalahan server", description: "Gagal menyimpan" },
      unknown: { title: "Kesalahan", description: "Ada yang tidak beres" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang dulu",
      },
      conflict: {
        title: "Nama sudah dipakai",
        description: "Sudah ada file Cortex dengan path ini",
      },
      sourceNotFound:
        "File itu tidak ditemukan. Pakai path /gens/ atau /uploads/ dari cortex-list, atau URL file tersimpan yang persis dari file yang kamu buat atau unggah.",
      incognito:
        "Media dari chat samaran tidak pernah disimpan di akunmu. Buka file itu di chat biasa untuk menyimpannya.",
      tooLarge: "File lebih besar dari {{limit}} MB.",
      destinationNotWritable:
        "Simpan file di bawah /documents/ atau /memories/, misalnya /documents/media/name.md.",
      destinationExists:
        "{{path}} sudah ada. Pilih path lain atau biarkan kosong.",
      storeFailed: "Salinan tidak bisa disimpan. Coba lagi.",
    },
    success: {
      title: "Tersimpan di Cortex",
      description: "File tetap ada walau chat asalnya dihapus",
    },
    widget: {
      deleteHint:
        "Gunakan jalur Cortex untuk menghapus salinan. Untuk memeriksanya dulu, gunakan cortex-preview dengan change=delete.",
      keptHint:
        "Salinan ini milikmu: menghapus chat asalnya tidak ikut menghapusnya.",
      open: "Buka di Cortex",
    },
  },
};
