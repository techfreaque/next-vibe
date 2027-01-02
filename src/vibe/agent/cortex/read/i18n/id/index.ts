import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Baca file",
    titleShort: "Baca file",
    description:
      "Buka file Anda yang mana saja: catatan, obrolan, memori, skill, atau tugas.",
    aiDescription:
      "Buka file apa saja, mulai dari catatan, utas, memori, skill, hingga tugas Anda. Tautan unduhan: selalu tampilkan setiap tautan sebagai tautan markdown [nama file](url), jangan pernah dalam backtick atau blok kode. Tautan berfungsi di browser pengguna yang sudah masuk (cookie) saat diklik atau dibuka di tab baru; tidak ditujukan untuk alat fetch atau sesi lain.",
    dynamicTitle: "Baca {{path}}",
    status: {
      loading: "Membaca...",
      done: "Dimuat",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Jalur",
        description:
          "File yang ingin dibuka. Gunakan root bahasa Anda (mis. /erinnerungen/ untuk DE, /wspomnienia/ untuk PL). Contoh: /documents/notes/ideas.md. Selalu jalur lengkap ke file dari root, bukan folder (gunakan cortex-list untuk folder) atau hanya nama file.",
      },
      startLine: {
        label: "Baris awal",
        description: "Mulai baca dari baris ini. Baris pertama bernomor 1.",
      },
      startByte: {
        label: "Bita awal",
        description:
          "Gunakan bita awal dari halaman sebelumnya untuk melanjutkan bacaan di tengah baris.",
      },
      maxLines: {
        label: "Maksimum baris",
        description:
          "Jumlah baris maksimum. Kosongkan untuk melihat seluruh isi file pendek.",
      },
      endLine: {
        label: "Baris akhir",
        description:
          "Baca sampai baris ini, termasuk baris ini. Pakai sebagai pengganti maxLines.",
      },
      query: {
        label: "Cari di berkas",
        description:
          "Hanya menampilkan bagian yang cocok dengan teks atau regex ini.",
      },
      download: {
        label: "Unduh",
        description: "Mengirim file itu sendiri, bukan menampilkannya",
      },
    },
    submitButton: {
      label: "Baca",
      loadingText: "Membaca...",
    },
    download: {
      label: "Unduh file",
    },
    missingDownload: {
      title: "File tidak ditemukan",
      description: "Tidak ada file di {{path}}.",
      filesHeading: "File di {{folder}}:",
      noFiles: "Folder {{folder}} belum berisi file.",
      openCortex: "Buka Cortex",
    },
    emptyFile: "File ini kosong.",
    query: {
      matched:
        'Hanya bagian yang cocok dengan "{{query}}", yang paling cocok lebih dulu. Hapus query untuk membaca berkasnya.',
      noMatch:
        'Tidak ada yang cocok dengan "{{query}}". Ini berkasnya tanpa pencarian.',
    },
    resolvedByName:
      "Tidak ada file di {{requested}}. Satu-satunya file dengan nama itu adalah {{path}}, yang ditampilkan di sini. Mulai sekarang gunakan jalur lengkap ini.",
    partial: {
      tooLarge:
        "Berkas ini lebih besar dari yang ditampilkan: ini baru bagian awalnya. Baca bagian lain dengan perintah, misalnya sed -n atau tail.",
      notText:
        "Berkas ini bukan teks UTF-8: beberapa karakter tampil keliru. Berkas ini tidak bisa diedit di sini.",
    },
    response: {
      coverage: { content: "Dibaca di percakapan ini" },
      path: { content: "Jalur" },
      content: { content: "Isi" },
      size: { text: "Ukuran" },
      truncated: { text: "Terpotong" },
      page: { content: "Batas halaman", next: "Lanjut membaca" },
      totalLines: { text: "Baris" },
      readonly: { text: "Hanya baca" },
      pinned: { text: "Disematkan" },
      pinFits: { text: "Muat di prompt" },
      nodeType: { text: "Jenis" },
      updatedAt: { content: "Diperbarui" },
      lastChange: { content: "Terakhir diubah oleh" },
      link: { content: "Tautan untuk catatan" },
      links: { content: "File yang ditautkan" },
      usedIn: { content: "Dipakai di" },
      downloadUrl: { content: "Tautan unduhan" },
      note: { content: "Catatan" },
    },
    archive: {
      missingFile: "TIDAK-DISERTAKAN.txt",
      missing: "File berikut tidak bisa dibaca dan tidak ada di zip ini:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} ada sebelum startLine {{startLine}}. Kirim endLine yang sama dengan atau setelah startLine, atau pakai maxLines.",
      isDirectory:
        "{{path}} adalah folder. Lihat berkasnya dengan cortex-list, lalu baca salah satunya.",
      pathEncoding:
        "Salin jalur file dari cortex-list. Pertahankan spasi dan hindari kode URL seperti %20.",
      isDirectoryNoList:
        "{{path}} adalah folder. Baca salah satu berkasnya dengan jalur lengkapnya.",
      pathEncodingNoList:
        "Gunakan jalur file persis seperti tertulis: pertahankan spasi dan hapus kode URL seperti %20.",
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa jalur file",
      },
      network: { title: "Luring", description: "Server tidak dapat dijangkau" },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Anda tidak dapat membaca ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada file di jalur ini",
        noMatch:
          "Tidak ada file di {{path}} dan tidak ada file bernama {{name}}. Panggil cortex-list dengan jalur {{folder}} untuk melihat isinya, lalu baca jalur yang tepat.",
        noMatchNoList:
          "Tidak ada file di {{path}} dan tidak ada file bernama {{name}}. Minta jalur yang tepat atau salinan file.",
        nearbyFiles:
          "Tidak ada berkas di {{path}}. Berkas yang tersedia di sekitar lokasi ini. Jika ada berkas yang dimaksud, baca dengan jalurnya yang persis:\n{{files}}",
        candidates:
          "Tidak ada file di {{path}}. File bernama {{name}}: {{candidates}}. Baca lagi dengan jalur lengkap file yang dimaksud.",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi gangguan pada server",
      },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: { title: "Konflik", description: "Versi tidak cocok" },
    },
    success: {
      title: "Berhasil",
      description: "File dimuat",
    },
  },
};
