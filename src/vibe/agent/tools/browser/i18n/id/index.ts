/**
 * Browser API translations (Indonesian)
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  click: {
    title: "Klik elemen",
    titleShort: "Klik",
    description:
      "Klik elemen dengan UID dari snapshot. Ambil snapshot terlebih dahulu dengan take-snapshot.",
    dynamicTitle: "Klik: {{uid}}",

    form: {
      label: "Klik elemen",
      description: "Klik elemen tertentu di halaman",
      fields: {
        uid: {
          label: "UID elemen",
          description: "UID elemen dari snapshot isi halaman",
          placeholder: "Masukkan UID elemen",
        },
        dblClick: {
          label: "Klik ganda",
          description: "Atur ke true untuk klik ganda. Nilai bawaannya false",
        },
      },
    },

    response: {
      success: "Klik berhasil",
      result: "Hasil klik",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengeklik",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengeklik",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Tindakan klik dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Elemen yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server saat mengeklik",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengeklik",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengeklik",
      },
    },

    success: {
      title: "Klik berhasil",
      description: "Elemen berhasil diklik",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      inputAutomation: "Otomasi input",
    },
  },
  "close-page": {
    title: "Tutup halaman",
    titleShort: "Tutup halaman",
    description:
      "Tutup halaman aktif dalam sesi. Halaman terakhir yang masih terbuka tidak bisa ditutup.",

    form: {
      label: "Tutup halaman",
      description: "Tutup halaman browser berdasarkan indeksnya",
      fields: {
        pageIdx: {
          label: "Indeks halaman",
          description:
            "Indeks halaman yang ingin ditutup. Panggil list_pages untuk melihat daftar halaman",
          placeholder: "Masukkan indeks halaman (mis. 0)",
        },
      },
    },

    response: {
      success: "Halaman berhasil ditutup",
      result: "Hasil penutupan halaman",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menutup halaman",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk menutup halaman",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Penutupan halaman dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Halaman yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menutup halaman",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat menutup halaman",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menutup halaman",
      },
    },

    success: {
      title: "Halaman berhasil ditutup",
      description: "Halaman berhasil ditutup",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      navigationAutomation: "Otomasi navigasi",
    },
  },
  drag: {
    title: "Seret elemen",
    titleShort: "Seret",
    description:
      "Seret elemen ke elemen lain dengan UID. Ambil UID dengan take-snapshot.",
    dynamicTitle: "Seret: {{from}} → {{to}}",

    form: {
      label: "Seret elemen",
      description: "Seret satu elemen ke elemen lain",
      fields: {
        from_uid: {
          label: "UID elemen asal",
          description: "UID elemen yang akan diseret",
          placeholder: "Masukkan UID elemen asal",
        },
        to_uid: {
          label: "UID elemen tujuan",
          description: "UID elemen tempat melepas elemen yang diseret",
          placeholder: "Masukkan UID elemen tujuan",
        },
      },
    },

    response: {
      success: "Seret berhasil",
      result: "Hasil penyeretan",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menyeret elemen",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk menyeret elemen",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Penyeretan elemen dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Elemen yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menyeret elemen",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat menyeret elemen",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menyeret elemen",
      },
    },

    success: {
      title: "Seret berhasil",
      description: "Elemen berhasil diseret",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      inputAutomation: "Otomasi input",
    },
  },
  fill: {
    title: "Isi",
    titleShort: "Isi",
    description:
      "Masukkan teks ke input/textarea atau pilih opsi dari menu tarik-turun dengan UID. Ambil UID dengan take-snapshot.",
    dynamicTitle: "Isi: {{uid}}",

    form: {
      label: "Isi elemen",
      description: "Masukkan teks ke elemen formulir",
      fields: {
        uid: {
          label: "UID elemen",
          description: "UID elemen dari snapshot isi halaman",
          placeholder: "Masukkan UID elemen",
        },
        value: {
          label: "Nilai",
          description: "Nilai yang akan dimasukkan",
          placeholder: "Masukkan nilai",
        },
      },
    },

    response: {
      success: "Pengisian berhasil",
      result: "Hasil pengisian",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengisi elemen",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengisi elemen",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengisian elemen dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengisi elemen",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengisi elemen",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengisi elemen",
      },
    },

    success: {
      title: "Pengisian berhasil",
      description: "Elemen berhasil diisi",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      inputAutomation: "Otomasi input",
    },
  },
  "fill-form": {
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      inputAutomation: "Otomasi input",
    },
    title: "Isi formulir",
    titleShort: "Isi formulir",
    description:
      "Isi beberapa kolom formulir sekaligus dengan array UID agar tidak perlu memanggil fill satu per satu.",

    form: {
      label: "Isi elemen formulir",
      description: "Isi beberapa elemen formulir sekaligus",
      fields: {
        elements: {
          label: "Elemen formulir",
          description: "Array elemen dari snapshot yang ingin diisi",
          placeholder: "Masukkan elemen formulir (array JSON)",
          uid: {
            label: "UID elemen",
            description: "Pengenal unik elemen yang akan diisi",
          },
          value: {
            label: "Nilai",
            description: "Nilai yang akan dimasukkan ke elemen",
          },
        },
      },
    },

    response: {
      success: "Formulir berhasil diisi",
      result: {
        title: "Hasil",
        description: "Hasil pengisian formulir",
        filled: "Semua terisi",
        filledCount: "Jumlah yang terisi",
        elements: {
          uid: "UID elemen",
          filled: "Berhasil diisi",
        },
      },
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengisi formulir",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengisi formulir",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengisian formulir dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengisi formulir",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengisi formulir",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengisi formulir",
      },
    },

    success: {
      title: "Formulir berhasil diisi",
      description: "Semua elemen formulir berhasil diisi",
    },
  },
  "handle-dialog": {
    title: "Tangani dialog",
    titleShort: "Dialog",
    description:
      "Terima atau tutup dialog browser (alert/confirm/prompt). Panggil sebelum menjalankan tindakan yang memunculkan dialog.",
    dynamicTitle: "Dialog: {{action}}",

    form: {
      label: "Tangani dialog browser",
      description: "Terima atau tutup dialog browser",
      fields: {
        action: {
          label: "Tindakan",
          description: "Tentukan apakah dialog akan ditutup atau diterima",
          placeholder: "Pilih tindakan",
          options: {
            accept: "Terima",
            dismiss: "Tutup",
          },
        },
        promptText: {
          label: "Teks prompt",
          description: "Teks opsional untuk diisikan ke dialog",
          placeholder: "Masukkan teks prompt (opsional)",
        },
      },
    },

    response: {
      success: "Dialog berhasil ditangani",
      result: "Hasil penanganan dialog",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menangani dialog",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk menangani dialog",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Penanganan dialog dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menangani dialog",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat menangani dialog",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menangani dialog",
      },
    },

    success: {
      title: "Dialog berhasil ditangani",
      description: "Dialog browser berhasil ditangani",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      dialogAutomation: "Otomasi dialog",
    },
  },
  hover: {
    title: "Arahkan kursor",
    titleShort: "Arahkan kursor",
    description:
      "Arahkan kursor ke elemen berdasarkan UID untuk menampilkan tooltip atau kontrol tersembunyi.",
    dynamicTitle: "Arahkan kursor: {{uid}}",

    form: {
      label: "Arahkan kursor ke elemen",
      description: "Arahkan kursor mouse ke atas elemen",
      fields: {
        uid: {
          label: "UID elemen",
          description: "UID elemen dari snapshot isi halaman",
          placeholder: "Masukkan UID elemen",
        },
      },
    },

    response: {
      success: "Kursor berhasil diarahkan",
      result: "Hasil pengarahan kursor",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengarahkan kursor",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengarahkan kursor ke elemen",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengarahan kursor ke elemen dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengarahkan kursor",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengarahkan kursor",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengarahkan kursor",
      },
    },

    success: {
      title: "Kursor berhasil diarahkan",
      description: "Kursor berhasil diarahkan ke elemen",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      inputAutomation: "Otomasi input",
    },
  },
  "press-key": {
    title: "Tekan tombol",
    titleShort: "Tekan tombol",
    dynamicTitle: "Tombol: {{key}}",
    description: "Tekan satu tombol atau kombinasi tombol",
    form: {
      label: "Tekan tombol",
      description: "Tekan satu tombol atau kombinasi tombol",
      fields: {
        key: {
          label: "Tombol",
          description:
            "Satu tombol atau kombinasi tombol (mis. Enter, Control+A, Control+Shift+R)",
          placeholder: "Masukkan tombol atau kombinasi tombol",
        },
      },
    },
    response: {
      success: "Tombol berhasil ditekan",
      result: "Hasil penekanan tombol",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menekan tombol",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk menekan tombol",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Penekanan tombol dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menekan tombol",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat menekan tombol",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menekan tombol",
      },
    },
    success: {
      title: "Tombol berhasil ditekan",
      description: "Tombol berhasil ditekan",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      inputAutomation: "Otomasi input",
    },
  },
  "upload-file": {
    title: "Unggah file",
    titleShort: "Unggah",
    dynamicTitle: "Unggah: {{file}}",
    description: "Unggah file melalui elemen yang ditentukan",
    form: {
      label: "Unggah file",
      description: "Unggah file ke elemen input file",
      fields: {
        uid: {
          label: "UID elemen",
          description:
            "UID elemen input file atau elemen yang membuka pemilih file",
          placeholder: "Masukkan UID elemen",
        },
        filePaths: {
          label: "Jalur file",
          description:
            "Jalur absolut file yang akan diunggah. Untuk input yang menerima beberapa file, masukkan setiap jalurnya. File harus berada di direktori proyek atau direktori sementara sistem operasi.",
          placeholder: "/tmp/photo.png",
        },
        includeSnapshot: {
          label: "Sertakan snapshot",
          description: "Kembalikan snapshot halaman setelah unggahan selesai",
        },
      },
    },
    response: {
      success: "File berhasil diunggah",
      result: "Hasil unggahan file",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengunggah file",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengunggah file",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengunggahan file dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengunggah file",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengunggah file",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengunggah file",
      },
    },
    success: {
      title: "File berhasil diunggah",
      description: "File berhasil diunggah",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      inputAutomation: "Otomasi input",
    },
  },
  "list-pages": {
    title: "Tampilkan daftar halaman",
    titleShort: "Halaman",
    description:
      "Tampilkan semua halaman browser yang terbuka beserta URL-nya. Setiap sesi pemanggil punya satu tab. new-page menggantikan tab tersebut.",
    form: {
      label: "Tampilkan daftar halaman",
      description: "Ambil daftar semua halaman browser yang terbuka",
      fields: {},
    },
    response: {
      success: "Daftar halaman tersedia",
      result: {
        title: "Hasil",
        description: "Hasil permintaan daftar halaman",
        pages: {
          idx: "Indeks",
          title: "Judul",
          url: "URL",
          active: "Aktif",
        },
        totalCount: "Jumlah total",
      },
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengambil daftar halaman",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk melihat daftar halaman",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke daftar halaman dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil daftar halaman",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat mengambil daftar halaman",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil daftar halaman",
      },
    },
    success: {
      title: "Daftar halaman tersedia",
      description: "Daftar halaman yang terbuka berhasil diambil",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      navigationAutomation: "Otomasi navigasi",
    },
  },
  "navigate-page": {
    title: "Buka halaman",
    titleShort: "Navigasi",
    dynamicTitle: "Buka: {{target}}",
    description:
      "Buka URL, kembali atau maju dalam riwayat, atau muat ulang halaman sesi. Gunakan alat ini untuk navigasi di tab yang sama. new-page membuka tab baru.",
    form: {
      label: "Buka halaman",
      description:
        "Buka URL atau telusuri riwayat di halaman yang sedang dipilih",
      fields: {
        type: {
          label: "Jenis navigasi",
          description:
            "Buka URL, kembali atau maju dalam riwayat, atau muat ulang",
          placeholder: "Pilih jenis navigasi",
          options: {
            url: "URL",
            back: "Kembali",
            forward: "Maju",
            reload: "Muat ulang",
          },
        },
        url: {
          label: "URL",
          description: "URL tujuan (khusus type=url)",
          placeholder: "Masukkan URL",
        },
        ignoreCache: {
          label: "Abaikan cache",
          description: "Abaikan cache saat memuat ulang",
          placeholder: "Abaikan cache",
        },
        timeout: {
          label: "Batas waktu",
          description:
            "Waktu tunggu maksimum dalam milidetik (0 untuk nilai bawaan)",
          placeholder: "Masukkan batas waktu",
        },
      },
    },
    response: {
      success: "Navigasi berhasil",
      result: "Hasil navigasi",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat berpindah halaman",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk berpindah halaman",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Navigasi halaman dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat berpindah halaman",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat berpindah halaman",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat berpindah halaman",
      },
    },
    success: {
      title: "Navigasi berhasil",
      description: "Halaman berhasil dibuka",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      navigationAutomation: "Otomasi navigasi",
    },
  },
  "new-page": {
    title: "Halaman baru",
    titleShort: "Halaman baru",
    dynamicTitle: "Halaman baru: {{url}}",
    description:
      "Buka URL di tab baru pada browser bersama. Semua panggilan berikutnya berjalan di tab itu. Sebagai tamu: incognito=true. Ukuran ponsel: browser-emulate dengan viewport. Gambar: browser-take-screenshot.",
    form: {
      label: "Halaman baru",
      description: "Buat halaman browser baru dan buka URL",
      fields: {
        url: {
          label: "URL",
          description: "URL yang akan dibuka di halaman baru",
          placeholder: "Masukkan URL",
        },
        replacePage: {
          label: "Ganti halaman",
          description:
            "Tutup halaman yang sudah ada sebelum membuka halaman baru",
        },
        incognito: {
          label: "Samaran",
          description:
            "Buka sebagai tamu, tanpa login yang tersimpan di browser. Semua agen berbagi satu jendela samaran beserta cookie-nya",
        },
        fresh: {
          label: "Pengunjung baru",
          description:
            "Hanya jika pengujian butuh pengunjung yang belum pernah dikenal. Cookie, penyimpanan, dan cache jendela samaran dihapus dulu",
        },
        background: {
          label: "Latar belakang",
          description: "Buka halaman tanpa menjadikannya halaman aktif",
        },
        timeout: {
          label: "Batas waktu",
          description:
            "Waktu tunggu maksimum dalam milidetik (0 untuk nilai bawaan)",
          placeholder: "Masukkan batas waktu",
        },
      },
    },
    response: {
      success: "Halaman baru berhasil dibuat",
      result: "Hasil pembuatan halaman baru",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat membuat halaman baru",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk membuat halaman baru",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pembuatan halaman baru dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat membuat halaman baru",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat membuat halaman baru",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat membuat halaman baru",
      },
    },
    success: {
      title: "Halaman baru berhasil dibuat",
      description: "Halaman baru berhasil dibuat",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      navigationAutomation: "Otomasi navigasi",
    },
  },
  "select-page": {
    title: "Pilih halaman",
    titleShort: "Pilih halaman",
    dynamicTitle: "Pilih: {{page}}",
    description:
      "Alihkan sesi ke halaman berdasarkan indeks. Gunakan list-pages untuk melihat indeksnya. Tab yang dilacak sesi tetap sama.",
    form: {
      label: "Pilih halaman",
      description: "Pilih halaman berdasarkan indeksnya",
      fields: {
        pageIdx: {
          label: "Indeks halaman",
          description:
            "Indeks halaman yang ingin dipilih (panggil list_pages untuk melihat daftar halaman)",
          placeholder: "Masukkan indeks halaman",
        },
      },
    },
    response: {
      success: "Halaman berhasil dipilih",
      result: "Hasil pemilihan halaman",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat memilih halaman",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk memilih halaman",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pemilihan halaman dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat memilih halaman",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat memilih halaman",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memilih halaman",
      },
    },
    success: {
      title: "Halaman berhasil dipilih",
      description: "Halaman berhasil dipilih",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      navigationAutomation: "Otomasi navigasi",
    },
  },
  emulate: {
    title: "Simulasikan",
    titleShort: "Simulasikan",
    description:
      "Atur ukuran layar (viewport, misalnya ponsel), mode terang atau gelap, kondisi jaringan (offline/3G/4G), atau perlambatan CPU di halaman aktif. Setiap panggilan mengatur ulang kolom yang tidak diisi. Perubahan user agent berlaku saat navigasi berikutnya. Muat ulang halaman setelah mengaturnya.",
    dynamicTitle: "Simulasikan: {{config}}",
    form: {
      label: "Simulasikan perangkat",
      description: "Simulasikan kondisi jaringan dan perlambatan CPU",
      fields: {
        networkConditions: {
          label: "Kondisi jaringan",
          description:
            "Batasi kecepatan jaringan (pilih Tanpa simulasi untuk mematikan pembatasan)",
          placeholder: "Pilih kondisi jaringan",
          options: {
            noEmulation: "Tanpa simulasi",
            offline: "Offline",
            slow3g: "3G lambat",
            fast3g: "3G cepat",
            slow4g: "4G lambat",
            fast4g: "4G cepat",
          },
        },
        javaScript: {
          label: "JavaScript",
          description:
            "Matikan untuk memuat halaman tanpa menjalankan skripnya",
        },
        cpuThrottlingRate: {
          label: "Faktor perlambatan CPU",
          description:
            "Faktor perlambatan CPU (1-20, gunakan 1 untuk menonaktifkannya)",
          placeholder: "Masukkan faktor perlambatan",
        },
      },
    },
    response: {
      success: "Simulasi berhasil",
      result: "Hasil simulasi",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menjalankan simulasi",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description:
          "Anda tidak punya izin untuk menyimulasikan fitur perangkat",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Simulasi perangkat dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menjalankan simulasi",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat menjalankan simulasi",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menjalankan simulasi",
      },
    },
    success: {
      title: "Simulasi berhasil",
      description: "Fitur perangkat berhasil disimulasikan",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      performanceAutomation: "Otomasi pengujian performa",
    },
  },
  "resize-page": {
    title: "Ubah ukuran halaman",
    titleShort: "Ubah ukuran",
    dynamicTitle: "Ubah ukuran: {{width}}x{{height}}",
    description:
      "Ubah ukuran area tampilan browser sesuai dimensi dalam piksel.",
    form: {
      label: "Ubah ukuran halaman",
      description: "Ubah ukuran halaman sesuai dimensi yang ditentukan",
      fields: {
        width: {
          label: "Lebar",
          description: "Lebar halaman dalam piksel",
          placeholder: "Masukkan lebar",
        },
        height: {
          label: "Tinggi",
          description: "Tinggi halaman dalam piksel",
          placeholder: "Masukkan tinggi",
        },
      },
    },
    response: {
      success: "Ukuran halaman berhasil diubah",
      result: "Hasil perubahan ukuran halaman",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengubah ukuran halaman",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengubah ukuran halaman",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perubahan ukuran halaman dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengubah ukuran halaman",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat mengubah ukuran halaman",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengubah ukuran halaman",
      },
    },
    success: {
      title: "Ukuran halaman berhasil diubah",
      description: "Ukuran halaman berhasil diubah",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      viewportAutomation: "Otomasi area tampilan",
    },
  },
  "evaluate-script": {
    title: "Jalankan skrip",
    titleShort: "Jalankan skrip",
    description:
      "Jalankan JavaScript di halaman dan ambil hasilnya. Gunakan untuk membaca status yang tidak ditampilkan oleh take-snapshot.",
    dynamicTitle: "Skrip: {{snippet}}",
    form: {
      label: "Jalankan skrip",
      description: "Jalankan JavaScript di halaman browser",
      fields: {
        function: {
          label: "Fungsi",
          description: "Deklarasi fungsi JavaScript yang akan dijalankan",
          placeholder: "() => { return document.title; }",
        },
        args: {
          label: "Argumen",
          description:
            "Daftar argumen opsional (UID elemen) yang diteruskan ke fungsi",
          placeholder: '[{"uid": "element-uid"}]',
          uid: {
            label: "UID elemen",
            description: "Pengenal unik elemen di halaman",
          },
        },
      },
    },
    response: {
      success: "Skrip berhasil dijalankan",
      result: {
        title: "Hasil",
        description: "Hasil eksekusi skrip",
        executed: "Sudah dijalankan",
        result: "Nilai keluaran",
      },
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menjalankan skrip",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk menjalankan skrip",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Eksekusi skrip dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menjalankan skrip",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat menjalankan skrip",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menjalankan skrip",
      },
    },
    success: {
      title: "Skrip berhasil dijalankan",
      description: "JavaScript berhasil dijalankan",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      scriptExecution: "Eksekusi skrip",
    },
  },
  "get-console-message": {
    title: "Ambil pesan konsol",
    titleShort: "Pesan konsol",
    description:
      "Ambil isi lengkap pesan konsol berdasarkan msgid dari list-console-messages.",
    dynamicTitle: "Konsol #{{id}}",
    form: {
      label: "Ambil pesan konsol",
      description: "Ambil pesan konsol tertentu",
      fields: {
        msgid: {
          label: "ID pesan",
          description: "msgid pesan konsol dari daftar pesan",
          placeholder: "Masukkan ID pesan",
        },
      },
    },
    response: {
      success: "Pesan konsol berhasil diambil",
      result: "Hasil pengambilan pesan konsol",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengambil pesan konsol",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengambil pesan konsol",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengambilan pesan konsol dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil pesan konsol",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat mengambil pesan konsol",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil pesan konsol",
      },
    },
    success: {
      title: "Pesan konsol berhasil diambil",
      description: "Pesan konsol berhasil diambil",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      debugging: "Penelusuran bug",
    },
  },
  "list-console-messages": {
    title: "Tampilkan daftar pesan konsol",
    titleShort: "Log konsol",
    description:
      "Tampilkan pesan konsol sejak navigasi terakhir. Saring menurut jenis (error/warn/log). Gunakan setelah melakukan tindakan untuk mendeteksi kesalahan JS.",
    form: {
      label: "Tampilkan daftar pesan konsol",
      description: "Ambil semua pesan konsol dari halaman browser",
      fields: {
        includePreservedMessages: {
          label: "Sertakan pesan yang tersimpan",
          description:
            "Atur ke true untuk menyertakan pesan yang tersimpan dari 3 navigasi terakhir",
          placeholder: "false",
        },
        pageIdx: {
          label: "Indeks halaman",
          description:
            "Nomor halaman yang diambil (mulai dari 0, kosongkan untuk halaman pertama)",
          placeholder: "Masukkan indeks halaman",
        },
        pageSize: {
          label: "Ukuran halaman",
          description:
            "Jumlah maksimum pesan yang diambil (kosongkan untuk mengambil semua pesan)",
          placeholder: "Masukkan ukuran halaman",
        },
        types: {
          label: "Jenis pesan",
          description:
            "Ambil hanya pesan dari jenis yang dipilih (kosongkan untuk mengambil semuanya)",
          placeholder: "Pilih jenis pesan",
          options: {
            log: "Log",
            debug: "Debug",
            info: "Info",
            error: "Kesalahan",
            warn: "Peringatan",
            dir: "Dir",
            dirxml: "Dirxml",
            table: "Tabel",
            trace: "Jejak panggilan",
            clear: "Bersihkan konsol",
            startGroup: "Mulai grup",
            startGroupCollapsed: "Mulai grup yang diciutkan",
            endGroup: "Akhiri grup",
            assert: "Asersi",
            profile: "Mulai profil",
            profileEnd: "Akhiri profil",
            count: "Hitungan",
            timeEnd: "Akhiri pewaktu",
            verbose: "Terperinci",
            issue: "Masalah",
          },
        },
      },
    },
    response: {
      success: "Pesan konsol berhasil diambil",
      result: {
        title: "Hasil",
        description: "Hasil pengambilan daftar pesan konsol",
        messages: {
          msgid: "ID pesan",
          type: "Jenis",
          text: "Pesan",
          timestamp: "Waktu",
        },
        totalCount: "Jumlah total",
      },
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengambil daftar pesan konsol",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description:
          "Anda tidak punya izin untuk mengambil daftar pesan konsol",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke daftar pesan konsol dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil daftar pesan konsol",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat mengambil daftar pesan konsol",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil daftar pesan konsol",
      },
    },
    success: {
      title: "Pesan konsol berhasil diambil",
      description: "Pesan konsol berhasil diambil",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      debugging: "Penelusuran bug",
    },
  },
  "get-network-request": {
    title: "Ambil permintaan jaringan",
    titleShort: "Permintaan jaringan",
    description:
      "Ambil rincian lengkap permintaan (header dan isi) berdasarkan reqid dari list-network-requests.",
    dynamicTitle: "Jaringan #{{id}}",
    form: {
      label: "Ambil permintaan jaringan",
      description:
        "Ambil permintaan jaringan tertentu atau yang sedang dipilih",
      fields: {
        reqid: {
          label: "ID permintaan",
          description:
            "reqid permintaan jaringan (kosongkan untuk mengambil permintaan yang sedang dipilih di DevTools)",
          placeholder: "Masukkan ID permintaan",
        },
        maxBodyLength: {
          label: "Batas panjang isi",
          description:
            "Batas karakter untuk isi permintaan atau respons yang ditampilkan langsung. Isi yang melewati batas akan dipotong dengan pemberitahuan. Kosongkan agar tanpa batas.",
          placeholder: "mis. 10000",
        },
      },
    },
    response: {
      success: "Permintaan jaringan berhasil diambil",
      result: "Hasil pengambilan permintaan jaringan",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengambil permintaan jaringan",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description:
          "Anda tidak punya izin untuk mengambil permintaan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengambilan permintaan jaringan dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil permintaan jaringan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat mengambil permintaan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil permintaan jaringan",
      },
    },
    success: {
      title: "Permintaan jaringan berhasil diambil",
      description: "Permintaan jaringan berhasil diambil",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      networkAnalysis: "Analisis jaringan",
    },
  },
  "list-network-requests": {
    title: "Tampilkan daftar permintaan jaringan",
    titleShort: "Log jaringan",
    description:
      "Tampilkan permintaan jaringan sejak navigasi terakhir. Saring berdasarkan jenis sumber daya (fetch/xhr/doc). Gunakan untuk memeriksa panggilan API.",
    form: {
      label: "Tampilkan daftar permintaan jaringan",
      description: "Ambil semua permintaan jaringan dari halaman browser",
      fields: {
        includePreservedRequests: {
          label: "Sertakan permintaan yang tersimpan",
          description:
            "Atur ke true untuk menyertakan permintaan yang tersimpan dari 3 navigasi terakhir",
          placeholder: "false",
        },
        pageIdx: {
          label: "Indeks halaman",
          description:
            "Nomor halaman yang diambil (mulai dari 0, kosongkan untuk halaman pertama)",
          placeholder: "Masukkan indeks halaman",
        },
        pageSize: {
          label: "Ukuran halaman",
          description:
            "Jumlah maksimum permintaan yang diambil (kosongkan untuk mengambil semua permintaan)",
          placeholder: "Masukkan ukuran halaman",
        },
        resourceTypes: {
          label: "Jenis sumber daya",
          description:
            "Ambil hanya permintaan dari jenis sumber daya yang dipilih (kosongkan untuk mengambil semuanya)",
          placeholder: "Pilih jenis sumber daya",
          options: {
            document: "Dokumen",
            stylesheet: "Stylesheet",
            image: "Gambar",
            media: "Media",
            font: "Font",
            script: "Skrip",
            texttrack: "Trek teks",
            xhr: "XHR",
            fetch: "Fetch",
            prefetch: "Prefetch",
            eventsource: "Sumber peristiwa",
            websocket: "WebSocket",
            manifest: "Manifes",
            signedexchange: "Pertukaran bertanda tangan",
            ping: "Ping",
            cspviolationreport: "Laporan pelanggaran CSP",
            preflight: "Preflight",
            fedcm: "FedCM",
            other: "Lainnya",
          },
        },
      },
    },
    response: {
      success: "Permintaan jaringan berhasil diambil",
      result: {
        title: "Hasil",
        description: "Hasil pengambilan daftar permintaan jaringan",
        requests: {
          reqid: "ID permintaan",
          url: "URL",
          method: "Metode",
          status: "Status",
          type: "Jenis",
        },
        totalCount: "Jumlah total",
      },
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description:
          "Jaringan bermasalah saat mengambil daftar permintaan jaringan",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description:
          "Anda tidak punya izin untuk mengambil daftar permintaan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke daftar permintaan jaringan dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil daftar permintaan jaringan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat mengambil daftar permintaan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description:
          "Terjadi konflik saat mengambil daftar permintaan jaringan",
      },
    },
    success: {
      title: "Permintaan jaringan berhasil diambil",
      description: "Permintaan jaringan berhasil diambil",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      networkAnalysis: "Analisis jaringan",
    },
  },
  "performance-analyze-insight": {
    title: "Analisis temuan performa",
    titleShort: "Temuan performa",
    description:
      "Periksa temuan tertentu dari hasil rekaman, misalnya DocumentLatency atau LCPBreakdown. Panggil setelah performance-stop-trace.",
    form: {
      label: "Analisis temuan performa",
      description: "Lihat rincian temuan performa tertentu",
      fields: {
        insightSetId: {
          label: "ID kumpulan temuan",
          description:
            "ID kumpulan temuan (gunakan hanya ID dalam daftar kumpulan temuan yang tersedia)",
          placeholder: "Masukkan ID kumpulan temuan",
        },
        insightName: {
          label: "Nama temuan",
          description:
            "Nama temuan yang ingin diperiksa, misalnya DocumentLatency atau LCPBreakdown",
          placeholder: "Masukkan nama temuan",
        },
      },
    },
    response: {
      success: "Temuan performa berhasil dianalisis",
      result: "Hasil analisis temuan performa",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menganalisis temuan performa",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk menganalisis temuan performa",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Analisis temuan performa dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menganalisis temuan performa",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat menganalisis temuan performa",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menganalisis temuan performa",
      },
    },
    success: {
      title: "Temuan performa berhasil dianalisis",
      description: "Temuan performa berhasil dianalisis",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      performanceAutomation: "Otomasi pengujian performa",
    },
  },
  "performance-start-trace": {
    title: "Mulai rekam performa",
    titleShort: "Mulai rekam",
    description:
      "Mulai rekam performa untuk mencatat Core Web Vitals dan metrik pemuatan. Lanjutkan dengan performance-stop-trace.",
    form: {
      label: "Mulai rekam performa",
      description: "Mulai merekam metrik performa halaman browser",
      fields: {
        reload: {
          label: "Muat ulang halaman",
          description:
            "Muat ulang halaman secara otomatis setelah perekaman dimulai",
          placeholder: "true",
        },
        autoStop: {
          label: "Berhenti otomatis",
          description: "Hentikan perekaman secara otomatis",
          placeholder: "true",
        },
      },
    },
    response: {
      success: "Perekaman performa dimulai",
      result: "Hasil saat perekaman performa dimulai",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat memulai perekaman performa",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk memulai perekaman performa",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perekaman performa tidak boleh dimulai",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat memulai perekaman performa",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat memulai perekaman performa",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memulai perekaman performa",
      },
    },
    success: {
      title: "Perekaman performa dimulai",
      description: "Perekaman performa berhasil dimulai",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      performanceAutomation: "Otomasi pengujian performa",
    },
  },
  "performance-stop-trace": {
    title: "Hentikan rekaman performa",
    titleShort: "Hentikan rekaman",
    description:
      "Hentikan perekaman aktif untuk mendapatkan metrik performa dan ID kumpulan temuan untuk performance-analyze-insight.",
    form: {
      label: "Hentikan rekaman performa",
      description: "Hentikan perekaman performa yang sedang berjalan",
      fields: {},
    },
    response: {
      success: "Perekaman performa dihentikan",
      result: "Hasil penghentian perekaman performa beserta metriknya",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menghentikan perekaman performa",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description:
          "Anda tidak punya izin untuk menghentikan perekaman performa",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perekaman performa tidak boleh dihentikan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menghentikan perekaman performa",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat menghentikan perekaman performa",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menghentikan perekaman performa",
      },
    },
    success: {
      title: "Perekaman performa dihentikan",
      description: "Perekaman performa berhasil dihentikan",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      performanceAutomation: "Otomasi pengujian performa",
    },
  },
  "take-screenshot": {
    title: "Ambil tangkapan layar",
    titleShort: "Tangkapan layar",
    dynamicTitle: "Tangkapan layar: {{target}}",
    description:
      "Ambil tangkapan layar halaman atau elemen tertentu. Hasilnya berupa gambar untuk memeriksa tampilan antarmuka.",
    form: {
      label: "Ambil tangkapan layar",
      description: "Ambil tangkapan layar halaman browser atau elemennya",
      fields: {
        uid: {
          label: "UID elemen",
          description:
            "UID elemen yang ingin ditangkap (kosongkan untuk menangkap seluruh halaman)",
          placeholder: "Masukkan UID elemen",
        },
        fullPage: {
          label: "Seluruh halaman",
          description:
            "Atur ke true untuk menangkap seluruh halaman, termasuk bagian di luar area yang terlihat. Tidak bisa digabung dengan uid.",
          placeholder: "false",
        },
        format: {
          label: "Format",
          description: "Format penyimpanan tangkapan layar (bawaan: png)",
          placeholder: "png",
          options: {
            png: "PNG",
            jpeg: "JPEG",
            webp: "WebP",
          },
        },
        quality: {
          label: "Kualitas",
          description:
            "Kualitas kompresi untuk JPEG dan WebP (0-100). Makin tinggi nilainya, makin bagus gambarnya dan makin besar filenya. Pengaturan ini diabaikan untuk PNG.",
          placeholder: "80",
        },
        filePath: {
          label: "Jalur file",
          description:
            "Jalur absolut atau relatif terhadap direktori kerja saat ini untuk menyimpan tangkapan layar tanpa melampirkannya pada respons",
          placeholder: "/path/to/screenshot.png",
        },
      },
    },
    response: {
      success: "Tangkapan layar berhasil diambil",
      result: "Hasil tangkapan layar",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengambil tangkapan layar",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengambil tangkapan layar",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengambilan tangkapan layar dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil tangkapan layar",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan tak dikenal saat mengambil tangkapan layar",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil tangkapan layar",
      },
    },
    success: {
      title: "Tangkapan layar berhasil diambil",
      description: "Tangkapan layar berhasil diambil",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      captureAutomation: "Otomasi pengambilan tangkapan",
    },
  },
  "take-snapshot": {
    title: "Ambil snapshot",
    titleShort: "Snapshot",
    description:
      "Ambil struktur aksesibilitas (a11y) halaman dalam bentuk teks. Jalankan sebelum click/fill/drag untuk mendapatkan UID elemen.",
    form: {
      label: "Ambil snapshot",
      description:
        "Ambil snapshot teks halaman browser berdasarkan struktur aksesibilitas (a11y)",
      fields: {
        verbose: {
          label: "Terperinci",
          description:
            "Sertakan seluruh informasi dalam struktur aksesibilitas (a11y) lengkap (bawaan: false)",
          placeholder: "false",
        },
        filePath: {
          label: "Jalur file",
          description:
            "Jalur absolut atau relatif terhadap direktori kerja saat ini untuk menyimpan snapshot tanpa melampirkannya pada respons",
          placeholder: "/path/to/snapshot.txt",
        },
      },
    },
    response: {
      success: "Snapshot berhasil diambil",
      result: "Hasil pengambilan snapshot",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengambil snapshot",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk mengambil snapshot",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengambilan snapshot dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil snapshot",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mengambil snapshot",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil snapshot",
      },
    },
    success: {
      title: "Snapshot berhasil diambil",
      description: "Snapshot berhasil diambil",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      captureAutomation: "Otomasi pengambilan tangkapan",
    },
  },
  "wait-for": {
    title: "Tunggu",
    titleShort: "Tunggu",
    dynamicTitle: "Tunggu: {{text}}",
    description:
      "Tunggu sampai teks tertentu muncul di halaman. Gunakan setelah berpindah halaman atau menjalankan tindakan yang memicu pembaruan asinkron.",

    form: {
      label: "Tunggu teks muncul",
      description: "Tunggu sampai teks tertentu muncul di halaman",
      fields: {
        text: {
          label: "Teks",
          description: "Teks yang akan muncul di halaman",
          placeholder: "Masukkan teks yang ditunggu",
        },
        timeout: {
          label: "Batas waktu",
          description:
            "Waktu tunggu maksimum dalam milidetik. Gunakan 0 untuk memakai batas waktu bawaan",
          placeholder: "Masukkan batas waktu (ms)",
        },
        captureSnapshot: {
          label: "Ambil snapshot",
          description:
            "Aktifkan untuk menyertakan snapshot aksesibilitas lengkap dalam respons. Bawaannya nonaktif agar respons tetap ringkas.",
        },
      },
    },

    response: {
      success: "Teks yang ditunggu telah muncul",
      result: "Hasil menunggu teks",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat menunggu teks",
      },
      unauthorized: {
        title: "Akses tidak diizinkan",
        description: "Anda tidak punya izin untuk menunggu teks",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Menunggu teks dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menunggu teks",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat menunggu teks",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menunggu teks",
      },
    },

    success: {
      title: "Teks yang ditunggu telah muncul",
      description: "Teks yang ditentukan sudah muncul di halaman",
    },
    category: "Browser",
    tags: {
      browserAutomation: "Otomasi browser",
      waitAutomation: "Otomasi waktu tunggu",
    },
  },
  title: "Alat MCP Chrome DevTools",
  description:
    "Otomasi browser lewat Chrome DevTools. Urutannya new-page → take-snapshot → tindakan (click/fill) → verifikasi.",
  category: "Browser",
  summary:
    "Akses alat Chrome DevTools Protocol lewat MCP untuk mengotomatiskan tugas web",
  "sign-in": {
    title: "Masuk ke situs",
    titleShort: "Masuk ke situs",
    description:
      "Membuka halaman masuk sebuah situs di jendela browser bersama supaya seseorang bisa masuk. Panggil lagi dengan alamat yang sama untuk melihat apakah sudah masuk.",
    form: {
      url: {
        label: "Halaman masuk",
        description: "Alamat halaman masuk situs",
        placeholder: "https://github.com/login",
      },
    },
  },

  tags: {
    browserAutomation: "Otomasi browser",
    chromeDevTools: "Chrome DevTools",
    mcpTools: "Alat MCP",
    webDebugging: "Penelusuran bug web",
    performanceAnalysis: "Analisis performa",
    inputAutomation: "Otomasi input",
    captureAutomation: "Otomasi pengambilan tangkapan",
    debugging: "Penelusuran bug",
    dialogAutomation: "Otomasi dialog",
    navigationAutomation: "Otomasi navigasi",
    networkAnalysis: "Analisis jaringan",
    performanceAutomation: "Otomasi pengujian performa",
    scriptExecution: "Eksekusi skrip",
    viewportAutomation: "Otomasi area tampilan",
    waitAutomation: "Otomasi waktu tunggu",
  },

  form: {
    label: "Eksekusi alat browser",
    description:
      "Jalankan alat MCP Chrome DevTools untuk mengontrol dan menganalisis browser",
    fields: {
      tool: {
        label: "Alat",
        description: "Pilih alat MCP Chrome DevTools yang ingin dijalankan",
        placeholder: "Pilih alat...",
      },
      arguments: {
        label: "Argumen",
        description: "Argumen JSON untuk alat yang dipilih (opsional)",
        placeholder: '{"url": "https://example.com"}',
      },
    },
  },

  tool: {
    // Input automation tools (8)
    click: "Klik elemen",
    drag: "Seret elemen",
    fill: "Isi kolom input",
    fillForm: "Isi formulir",
    handleDialog: "Tangani dialog",
    hover: "Arahkan kursor ke elemen",
    pressKey: "Tekan tombol",
    uploadFile: "Unggah file",

    // Navigation automation tools (6)
    closePage: "Tutup halaman",
    listPages: "Tampilkan daftar halaman",
    navigatePage: "Buka halaman",
    newPage: "Halaman baru",
    selectPage: "Pilih halaman",
    waitFor: "Tunggu",

    // Emulation tools (2)
    emulate: "Simulasikan perangkat",
    resizePage: "Ubah ukuran halaman",

    // Performance tools (3)
    performanceAnalyzeInsight: "Analisis temuan performa",
    performanceStartTrace: "Mulai rekam performa",
    performanceStopTrace: "Hentikan rekaman performa",

    // Network tools (2)
    getNetworkRequest: "Ambil permintaan jaringan",
    listNetworkRequests: "Tampilkan daftar permintaan jaringan",

    // Debugging tools (5)
    evaluateScript: "Jalankan skrip",
    getConsoleMessage: "Ambil pesan konsol",
    listConsoleMessages: "Tampilkan daftar pesan konsol",
    takeScreenshot: "Ambil tangkapan layar",
    takeSnapshot: "Ambil snapshot",
  },

  status: {
    pending: "Tertunda",
    running: "Sedang berjalan",
    completed: "Selesai",
    failed: "Gagal",
  },

  response: {
    success: "Alat berhasil dijalankan",
    result: "Hasil eksekusi",
    status: "Status eksekusi saat ini",
    statusItem: "Entri status",
    executionId: "ID eksekusi untuk pelacakan",
  },

  examples: {
    requests: {
      navigate: {
        title: "Buka URL",
        description: "Buka URL tertentu di browser",
      },
      screenshot: {
        title: "Ambil tangkapan layar",
        description: "Ambil tangkapan layar halaman aktif",
      },
      click: {
        title: "Klik elemen",
        description: "Klik elemen tertentu",
      },
      performance: {
        title: "Mulai rekam performa",
        description: "Mulai merekam metrik performa",
      },
      script: {
        title: "Jalankan skrip",
        description: "Jalankan JavaScript di browser",
      },
    },
    responses: {
      navigate: {
        title: "Hasil navigasi",
        description: "Hasil navigasi halaman",
      },
      screenshot: {
        title: "Hasil tangkapan layar",
        description: "Hasil tangkapan layar",
      },
      click: {
        title: "Hasil klik",
        description: "Hasil klik elemen",
      },
      performance: {
        title: "Perekaman performa dimulai",
        description: "Perekaman performa telah dimulai",
      },
      script: {
        title: "Hasil eksekusi skrip",
        description: "Hasil eksekusi JavaScript",
      },
    },
  },

  errors: {
    toolExecutionFailed: {
      title: "Alat gagal dijalankan",
      description: "Gagal menjalankan alat yang dipilih",
    },
    invalidArguments: {
      title: "Argumen tidak valid",
      description: "Argumen yang diberikan tidak valid untuk alat ini",
    },
    browserNotAvailable: {
      title: "Browser tidak tersedia",
      description: "Instans browser Chrome tidak tersedia",
    },
    toolNotFound: {
      title: "Alat tidak ditemukan",
      description: "Alat yang diminta tidak tersedia",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa isian, lalu coba lagi",
      toolRequired: "Pilih alat terlebih dahulu",
      argumentsInvalid: "Argumen harus berupa JSON yang valid",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Jaringan bermasalah saat menjalankan alat",
    },
    unauthorized: {
      title: "Akses tidak diizinkan",
      description: "Anda tidak punya izin untuk menjalankan alat browser",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Eksekusi alat browser dilarang",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Alat browser yang diminta tidak ditemukan",
    },
    serverError: {
      title: "Kesalahan server",
      description:
        "Terjadi kesalahan internal pada server saat menjalankan alat",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak dikenal saat menjalankan alat",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan yang belum disimpan bisa hilang",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik saat menjalankan alat",
    },
  },

  success: {
    title: "Alat berhasil dijalankan",
    description: "Alat browser berhasil dijalankan",
  },

  shared: {
    addItem: "Tambah item",
    removeItem: "Hapus item terakhir",
    back: "Kembali",
    instanceId: {
      label: "ID sesi",
      description:
        "ID sesi browser. Setiap ID unik mendapat tab tersendiri. Kosongkan untuk menggunakan sesi bawaan.",
      placeholder: "mis. my-session-1",
    },
  },

  repository: {
    chrome: {
      notInstalled:
        "Server ini tidak punya Chrome atau Chromium, jadi alat browser tidak bisa jalan di sini. Pakai di instance yang punya browser.",
      unreadableLogins:
        "Browser tidak dijalankan karena akan menghapus login tersimpan yang tidak bisa dibacanya. Login itu disimpan dengan penyimpanan kunci desktop. Atur CHROME_PASSWORD_STORE ke penyimpanan itu (kwallet6 atau gnome-libsecret) dan masuk ke desktop. Atau pindahkan folder profil dan masuk lagi ke situs-situsnya.",
    },
    guest: {
      inUse:
        "Jendela samaran tidak dibersihkan karena masih dipakai: {{tabs}}. Tunggu sampai selesai, atau hapus fresh dan pakai sesi apa adanya (incognito=true).",
      agentTab:
        "{{url}} (agen {{agent}}, terbuka sejak {{since}}, terakhir dipakai {{lastUse}})",
      personTab: "{{url}} (dibuka oleh seseorang)",
      notCleared:
        "Browser tidak membersihkan jendela samaran. Coba lagi, atau hapus fresh dan pakai sesi apa adanya (incognito=true).",
    },
    signIn: {
      signedIn: "Sudah masuk. Halaman berlanjut ke: {{title}} ({{address}})",
      waiting:
        "Belum masuk. Halaman masuk terbuka di jendela browser: {{title}} ({{address}}). Panggil lagi setelah masuk.",
      notLoaded: "Halaman masuk tidak termuat: {{url}}",
      noDesktop:
        "Belum ada yang masuk ke desktop komputer ini, jadi browser tidak bisa menampilkan jendela. Masuk ke desktop, lalu coba lagi.",
      inUse:
        "Browser berjalan tanpa jendela dan harus dimulai ulang untuk menampilkannya. Tab ini masih terbuka: {{tabs}}. Tutup atau tunggu agennya selesai, lalu coba lagi.",
    },
    execute: {
      start: "Mulai menjalankan alat browser",
      success: "Alat browser berhasil dijalankan",
      error: "Gagal menjalankan alat browser",
    },
    mcp: {
      connect: {
        start: "Menghubungkan ke server MCP Chrome DevTools",
        success: "Berhasil terhubung ke server MCP",
        error: "Gagal terhubung ke server MCP",
        failedToInitialize: "Gagal menginisialisasi server MCP Chrome DevTools",
      },
      closePage: {
        noSession: "Tidak ada sesi aktif untuk ditutup",
        switchedToPage: "Halaman ditutup. Beralih ke halaman {{pageId}}",
        closedPage: "Halaman {{pageId}} ditutup",
        pageNotInSession: "Halaman {{pageId}} berada di luar sesi ini",
      },
      tool: {
        call: {
          start: "Memanggil alat MCP",
          success: "Alat MCP berhasil dipanggil",
          error: "Gagal memanggil alat MCP",
          invalidJsonArguments: "Argumen JSON tidak valid",
          executionFailed: "Alat gagal dijalankan: {{error}}",
          newPageFailed: "Gagal membuka halaman baru: {{error}}",
          timedOut:
            "{{toolName}} tidak mendapat jawaban dari browser dalam {{seconds}} detik. Panggilan berikutnya menyambungkan browser lagi. Periksa apakah ada skrip tanpa akhir atau dialog yang terbuka di halaman itu.",
          toolExecutionFailed: "Gagal menjalankan {{toolName}}",
        },
      },
    },
  },
};
