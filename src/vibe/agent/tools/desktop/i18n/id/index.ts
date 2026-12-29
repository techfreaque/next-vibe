/**
 * Desktop API translations (Indonesian)
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "take-screenshot": {
    title: "Ambil tangkapan layar desktop",
    titleShort: "Tangkapan layar",
    dynamicTitle: "Tangkapan layar: {{target}}",
    description: "Ambil tangkapan seluruh desktop atau sebagian layar",
    form: {
      label: "Ambil tangkapan layar",
      capturing: "Mengambil tangkapan layar…",
      refresh: "Ambil ulang",
      description: "Ambil tangkapan seluruh desktop atau area tertentu",
      fields: {
        outputPath: {
          label: "Jalur keluaran",
          description:
            "Jalur absolut untuk menyimpan tangkapan layar. Kosongkan agar respons langsung memuat data Base64.",
          placeholder: "/tmp/screenshot.png",
        },
        screen: {
          label: "Indeks layar",
          description:
            "Indeks layar atau monitor (0 = utama). Utamakan monitorName jika tersedia.",
          placeholder: "0",
        },
        monitorName: {
          label: "Nama monitor",
          description:
            "Nama keluaran monitor, misalnya DP-1 atau HDMI-1. Jalankan list-monitors dulu untuk melihat nama yang tersedia.",
          placeholder: "DP-1",
        },
        maxWidth: {
          label: "Lebar maksimum",
          description:
            "Perkecil gambar ke lebar ini jika tangkapan lebih lebar. Ini membantu AI memproses tangkapan dari 4 monitor yang berukuran besar.",
          placeholder: "1920",
        },
      },
    },
    response: {
      success: "Tangkapan layar berhasil diambil",
      imagePath: "Jalur penyimpanan tangkapan layar",
      imageData: "Data tangkapan layar PNG dalam format Base64",
      imageUrl: "URL untuk membuka tangkapan layar",
      width: "Lebar tangkapan layar dalam piksel",
      height: "Tinggi tangkapan layar dalam piksel",
      monitorName: "Monitor yang diambil tangkapannya",
      originalWidth: "Lebar asli sebelum diperkecil",
      originalHeight: "Tinggi asli sebelum diperkecil",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mengambil tangkapan layar",
      },
      unauthorized: {
        title: "Perlu masuk",
        description:
          "Anda tidak memiliki izin untuk mengambil tangkapan layar desktop",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Pengambilan tangkapan layar desktop dilarang",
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
          "Terjadi kesalahan yang tidak diketahui saat mengambil tangkapan layar",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil tangkapan layar",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Tangkapan layar diambil",
      description: "Tangkapan layar desktop berhasil diambil",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      captureAutomation: "Otomatisasi tangkapan layar",
    },
  },
  "get-accessibility-tree": {
    title: "Ambil pohon aksesibilitas",
    titleShort: "Pohon aksesibilitas",
    dynamicTitle: "Aksesibilitas: {{app}}",
    description:
      "Ambil pohon aksesibilitas jendela yang sedang aktif atau aplikasi tertentu",
    form: {
      label: "Ambil pohon aksesibilitas",
      description:
        "Ambil pohon aksesibilitas AT-SPI untuk memeriksa antarmuka desktop",
      fields: {
        appName: {
          label: "Nama aplikasi",
          description:
            "Nama proses atau judul jendela tujuan. Kosongkan untuk memakai jendela yang sedang aktif.",
          placeholder: "firefox",
        },
        maxDepth: {
          label: "Kedalaman maksimum",
          description: "Kedalaman maksimum penelusuran pohon (bawaan: 5)",
          placeholder: "5",
        },
        includeActions: {
          label: "Sertakan tindakan",
          description:
            "Tampilkan tindakan yang tersedia pada setiap simpul (click, press, activate...). Hasil lebih terperinci, tetapi lebih besar.",
          placeholder: "false",
        },
      },
    },
    response: {
      success: "Pohon aksesibilitas berhasil diambil",
      tree: "Pohon aksesibilitas dalam bentuk teks terstruktur",
      nodeCount: "Jumlah simpul yang ditelusuri",
      truncated:
        "Apakah kueri melewati batas waktu sehingga keluarannya mungkin belum lengkap",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description:
          "Terjadi gangguan jaringan saat mengambil pohon aksesibilitas",
      },
      unauthorized: {
        title: "Perlu masuk",
        description:
          "Anda tidak memiliki izin untuk mengakses pohon aksesibilitas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke pohon aksesibilitas dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Aplikasi atau jendela tujuan tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil pohon aksesibilitas",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat mengambil pohon aksesibilitas",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil pohon aksesibilitas",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Pohon aksesibilitas diambil",
      description: "Pohon aksesibilitas berhasil diambil",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      accessibilityAutomation: "Otomatisasi aksesibilitas",
    },
  },
  "list-monitors": {
    title: "Daftar monitor",
    titleShort: "Monitor",
    description:
      "Tampilkan semua monitor yang terhubung beserta resolusi, posisi, dan indeksnya",
    form: {
      label: "Daftar monitor",
      description:
        "Tampilkan semua layar yang terhubung. Gunakan nama monitor untuk mengambil tangkapan layar tertentu.",
      fields: {},
    },
    response: {
      success: "Daftar monitor berhasil ditampilkan",
      monitors: "Array monitor yang terhubung",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat memuat daftar monitor",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk melihat daftar monitor",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke daftar monitor dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat memuat daftar monitor",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat memuat daftar monitor",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memuat daftar monitor",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Daftar monitor tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Daftar monitor dimuat",
      description: "Semua monitor yang terhubung berhasil ditampilkan",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      captureAutomation: "Otomatisasi tangkapan layar",
    },
  },
  click: {
    title: "Klik",
    titleShort: "Klik",
    dynamicTitle: "Klik: {{x}},{{y}}",
    description: "Pindahkan tetikus ke koordinat absolut lalu klik",
    form: {
      label: "Klik",
      description: "Pindahkan tetikus ke koordinat yang ditentukan lalu klik",
      fields: {
        x: {
          label: "Koordinat X",
          description:
            "Koordinat horizontal layar dalam piksel (dari tepi kiri)",
          placeholder: "100",
        },
        y: {
          label: "Koordinat Y",
          description: "Koordinat vertikal layar dalam piksel (dari tepi atas)",
          placeholder: "200",
        },
        button: {
          label: "Tombol tetikus",
          description: "Tombol tetikus yang akan diklik (left, middle, right)",
          placeholder: "left",
          options: {
            left: "Kiri",
            middle: "Tengah",
            right: "Kanan",
          },
        },
        doubleClick: {
          label: "Klik ganda",
          description: "Klik dua kali di posisi yang sama",
          placeholder: "false",
        },
      },
    },
    response: {
      success: "Klik berhasil",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mengeklik",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk mengeklik di desktop",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Mengeklik di desktop dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server saat mengeklik",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui saat mengeklik",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengeklik",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Klik dilakukan",
      description: "Klik tetikus berhasil dilakukan",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      inputAutomation: "Otomatisasi input",
    },
  },
  "type-text": {
    title: "Ketik teks",
    titleShort: "Ketik teks",
    dynamicTitle: "Ketik: {{text}}",
    description:
      "Ketik teks di jendela yang sedang aktif melalui simulasi papan ketik",
    form: {
      label: "Ketik teks",
      description: "Simulasikan pengetikan teks di jendela yang sedang aktif",
      fields: {
        text: {
          label: "Teks",
          description: "Teks yang akan diketik di jendela yang sedang aktif",
          placeholder: "Hello, World!",
        },
        delay: {
          label: "Jeda (ms)",
          description:
            "Jeda antarpenekanan tombol dalam milidetik (bawaan: 12)",
          placeholder: "12",
        },
        windowId: {
          label: "ID jendela",
          description:
            "Aktifkan jendela dengan UUID ini sebelum mengetik. Ambil UUID dari list-windows.",
          placeholder: "{uuid}",
        },
        windowTitle: {
          label: "Judul jendela",
          description:
            "Aktifkan jendela yang judulnya memuat teks ini sebelum mengetik",
          placeholder: "Kate",
        },
      },
    },
    response: {
      success: "Teks berhasil diketik",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mengetik teks",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk mengetik teks di desktop",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Mengetik teks di desktop dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengetik teks",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat mengetik teks",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengetik teks",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Teks diketik",
      description: "Teks berhasil diketik",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      inputAutomation: "Otomatisasi input",
    },
  },
  "press-key": {
    title: "Tekan tombol",
    titleShort: "Tekan tombol",
    dynamicTitle: "Tombol: {{key}}",
    description: "Tekan tombol atau kombinasi tombol dengan xdotool",
    form: {
      label: "Tekan tombol",
      description:
        "Kirim perintah penekanan tombol ke desktop dengan sintaks xdotool",
      fields: {
        key: {
          label: "Tombol",
          description:
            "Nama tombol atau kombinasi dalam sintaks xdotool, misalnya Return, ctrl+c, atau alt+F4",
          placeholder: "Return",
        },
        repeat: {
          label: "Jumlah pengulangan",
          description: "Jumlah penekanan tombol (bawaan: 1)",
          placeholder: "1",
        },
        delay: {
          label: "Jeda (ms)",
          description:
            "Jeda antarpenekanan tombol yang berulang dalam milidetik (bawaan: 0)",
          placeholder: "0",
        },
        windowId: {
          label: "ID jendela",
          description:
            "Aktifkan jendela dengan UUID ini sebelum menekan tombol",
          placeholder: "{uuid}",
        },
        windowTitle: {
          label: "Judul jendela",
          description:
            "Aktifkan jendela yang judulnya memuat teks ini sebelum menekan tombol",
          placeholder: "Kate",
        },
      },
    },
    response: {
      success: "Tombol berhasil ditekan",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat menekan tombol",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk menekan tombol di desktop",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Menekan tombol di desktop dilarang",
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
        description:
          "Terjadi kesalahan yang tidak diketahui saat menekan tombol",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menekan tombol",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Tombol ditekan",
      description: "Tombol berhasil ditekan",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      inputAutomation: "Otomatisasi input",
    },
  },
  "move-mouse": {
    title: "Gerakkan tetikus",
    titleShort: "Gerakkan tetikus",
    dynamicTitle: "Geser ke: {{x}},{{y}}",
    description: "Pindahkan kursor tetikus ke koordinat absolut di layar",
    form: {
      label: "Gerakkan tetikus",
      description:
        "Pindahkan kursor tetikus ke posisi yang ditentukan di layar",
      fields: {
        x: {
          label: "Koordinat X",
          description:
            "Koordinat horizontal layar dalam piksel (dari tepi kiri)",
          placeholder: "100",
        },
        y: {
          label: "Koordinat Y",
          description: "Koordinat vertikal layar dalam piksel (dari tepi atas)",
          placeholder: "200",
        },
      },
    },
    response: {
      success: "Tetikus berhasil digerakkan",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat menggerakkan tetikus",
      },
      unauthorized: {
        title: "Perlu masuk",
        description:
          "Anda tidak memiliki izin untuk menggerakkan tetikus di desktop",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Menggerakkan tetikus di desktop dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menggerakkan tetikus",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat menggerakkan tetikus",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menggerakkan tetikus",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Tetikus digerakkan",
      description: "Kursor tetikus berhasil dipindahkan",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      inputAutomation: "Otomatisasi input",
    },
  },
  scroll: {
    title: "Gulir",
    titleShort: "Gulir",
    dynamicTitle: "Gulir: {{direction}}",
    description:
      "Gulir di posisi tetikus saat ini atau pada koordinat tertentu",
    form: {
      label: "Gulir",
      description:
        "Gulir ke atas, bawah, kiri, atau kanan di posisi yang ditentukan",
      fields: {
        x: {
          label: "Koordinat X",
          description:
            "Posisi horizontal untuk menggulir. Kosongkan untuk memakai posisi saat ini.",
          placeholder: "100",
        },
        y: {
          label: "Koordinat Y",
          description:
            "Posisi vertikal untuk menggulir. Kosongkan untuk memakai posisi saat ini.",
          placeholder: "200",
        },
        direction: {
          label: "Arah",
          description: "Arah pengguliran",
          placeholder: "down",
          options: {
            up: "Atas",
            down: "Bawah",
            left: "Kiri",
            right: "Kanan",
          },
        },
        amount: {
          label: "Jumlah",
          description: "Jumlah langkah pengguliran (bawaan: 3)",
          placeholder: "3",
        },
      },
    },
    response: {
      success: "Pengguliran berhasil",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat menggulir",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk menggulir di desktop",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Menggulir di desktop dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server saat menggulir",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui saat menggulir",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menggulir",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Pengguliran dilakukan",
      description: "Pengguliran berhasil dilakukan",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      inputAutomation: "Otomatisasi input",
    },
  },
  "get-focused-window": {
    title: "Lihat jendela aktif",
    titleShort: "Jendela aktif",
    description: "Ambil informasi tentang jendela yang sedang aktif",
    form: {
      label: "Lihat jendela aktif",
      description: "Ambil ID, judul, dan PID jendela aktif",
      fields: {},
    },
    response: {
      success: "Informasi jendela aktif berhasil dimuat",
      windowId: "ID jendela X11 yang sedang aktif",
      windowTitle: "Judul jendela yang sedang aktif",
      pid: "ID proses jendela yang sedang aktif",
      width: "Lebar jendela dalam piksel",
      height: "Tinggi jendela dalam piksel",
      monitor: "Indeks monitor yang menampilkan jendela",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description:
          "Terjadi gangguan jaringan saat mengambil informasi jendela aktif",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk melihat informasi jendela",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke informasi jendela dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Jendela aktif tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengambil informasi jendela aktif",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat mengambil informasi jendela aktif",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengambil informasi jendela aktif",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Jendela aktif ditemukan",
      description: "Informasi jendela aktif berhasil dimuat",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      windowManagement: "Pengelolaan jendela",
    },
  },
  "list-windows": {
    title: "Daftar jendela",
    titleShort: "Daftar jendela",
    description: "Tampilkan semua jendela yang terbuka di desktop",
    form: {
      label: "Daftar jendela",
      description:
        "Ambil daftar semua jendela yang terbuka beserta ID, judul, dan posisinya",
      fields: {},
    },
    response: {
      success: "Daftar jendela berhasil dimuat",
      windows: "Daftar jendela yang terbuka",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat memuat daftar jendela",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk melihat daftar jendela",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke daftar jendela dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada jendela yang ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat memuat daftar jendela",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat memuat daftar jendela",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memuat daftar jendela",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Daftar jendela dimuat",
      description: "Daftar jendela berhasil dimuat",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      windowManagement: "Pengelolaan jendela",
    },
  },
  "focus-window": {
    title: "Aktifkan jendela",
    titleShort: "Aktifkan jendela",
    dynamicTitle: "Aktifkan: {{target}}",
    description: "Bawa jendela ke depan dan jadikan jendela aktif",
    form: {
      label: "Aktifkan jendela",
      description: "Aktifkan jendela berdasarkan ID, PID, atau judulnya",
      fields: {
        windowId: {
          label: "ID jendela",
          description:
            "ID jendela X11 (heksadesimal, misalnya 0x1234). Opsi ini diprioritaskan.",
          placeholder: "0x1234",
        },
        pid: {
          label: "ID proses",
          description: "Aktifkan jendela milik proses dengan ID ini",
          placeholder: "12345",
        },
        title: {
          label: "Judul jendela",
          description:
            "Aktifkan jendela yang judulnya memuat teks ini. Huruf besar dan kecil dibedakan.",
          placeholder: "Firefox",
        },
      },
    },
    response: {
      success: "Jendela berhasil diaktifkan",
      error: "Pesan kesalahan",
      executionId: "ID eksekusi untuk pelacakan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description:
          "Masukkan minimal salah satu dari windowId, pid, atau title",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mengaktifkan jendela",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk mengaktifkan jendela",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Mengaktifkan jendela dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Jendela yang ditentukan tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat mengaktifkan jendela",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat mengaktifkan jendela",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengaktifkan jendela",
      },
      notImplemented: {
        title: "Belum tersedia",
        description: "Fitur ini tidak tersedia di sistem operasi Anda",
      },
    },
    success: {
      title: "Jendela diaktifkan",
      description: "Jendela berhasil dibawa ke depan",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      windowManagement: "Pengelolaan jendela",
    },
  },
  "move-window-to-monitor": {
    title: "Pindahkan jendela ke monitor",
    titleShort: "Pindahkan jendela",
    dynamicTitle: "Pindahkan: {{target}}",
    description: "Pindahkan jendela ke monitor tertentu",
    form: {
      label: "Pindahkan jendela ke monitor",
      description:
        "Pindahkan jendela ke monitor tujuan berdasarkan ID, PID, atau judul jendela",
      fields: {
        windowId: {
          label: "ID jendela",
          description:
            "UUID internal jendela KWin, dari list-windows. Opsi ini diprioritaskan daripada pid dan title.",
          placeholder: "{uuid}",
        },
        pid: {
          label: "ID proses",
          description: "Pindahkan jendela milik proses dengan ID ini",
          placeholder: "12345",
        },
        title: {
          label: "Judul jendela",
          description:
            "Pindahkan jendela yang judulnya memuat teks ini. Huruf besar dan kecil dianggap sama.",
          placeholder: "Firefox",
        },
        monitorName: {
          label: "Nama monitor",
          description:
            "Nama monitor tujuan, misalnya DP-1 atau HDMI-A-1. Gunakan list-monitors untuk melihat nama yang tersedia.",
          placeholder: "DP-1",
        },
        monitorIndex: {
          label: "Indeks monitor",
          description:
            "Indeks monitor tujuan (mulai dari 0). Gunakan monitorName jika memungkinkan.",
          placeholder: "0",
        },
      },
    },
    response: {
      success: "Apakah pemindahan berhasil",
      movedTo: "Monitor tujuan pemindahan jendela",
      windowTitle: "Judul jendela yang dipindahkan",
      error: "Pesan kesalahan jika operasi gagal",
      executionId: "ID unik untuk eksekusi ini",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Masukkan minimal satu ID jendela dan satu monitor tujuan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat memindahkan jendela",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak memiliki izin untuk memindahkan jendela",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Memindahkan jendela dilarang",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Jendela atau monitor yang ditentukan tidak ditemukan",
      },
      serverError: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat memindahkan jendela",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat memindahkan jendela",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan bisa hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memindahkan jendela",
      },
    },
    success: {
      title: "Jendela dipindahkan",
      description: "Jendela berhasil dipindahkan ke monitor tujuan",
    },
    category: "Desktop",
    tags: {
      desktopAutomation: "Otomatisasi desktop",
      windowManagement: "Pengelolaan jendela",
    },
  },

  title: "Alat otomatisasi desktop",
  description:
    "Kendalikan desktop, mulai dari tangkapan layar hingga tetikus, papan ketik, dan jendela",
  category: "Desktop",
  summary:
    "Otomatisasi desktop lintas platform untuk Linux (ydotool/KWin/pyatspi) dan Windows (PowerShell/UIAutomation)",
  tags: {
    desktopAutomation: "Otomatisasi desktop",
    inputAutomation: "Otomatisasi input",
    windowManagement: "Pengelolaan jendela",
    captureAutomation: "Otomatisasi tangkapan layar",
    accessibilityAutomation: "Otomatisasi aksesibilitas",
  },

  tool: {
    takeScreenshot: "Ambil tangkapan layar",
    getAccessibilityTree: "Ambil pohon aksesibilitas",
    listMonitors: "Daftar monitor",
    click: "Klik",
    typeText: "Ketik teks",
    pressKey: "Tekan tombol",
    moveMouse: "Gerakkan tetikus",
    scroll: "Gulir",
    getFocusedWindow: "Lihat jendela aktif",
    listWindows: "Daftar jendela",
    focusWindow: "Aktifkan jendela",
    moveWindowToMonitor: "Pindahkan jendela ke monitor",
  },

  widget: {
    refresh: "Muat ulang",
    noWindows: "Tidak ada jendela yang terbuka",
    windowCount_one: "{{count}} jendela",
    windowCount_other: "{{count}} jendela",
    actionFocus: "Aktifkan",
    actionType: "Ketik",
    actionKey: "Tombol",
    actionMove: "Pindahkan",
    actionA11y: "Aksesibilitas",
    actionTypeText: "Ketik teks",
    actionPressKey: "Tekan tombol",
    actionScreenshot: "Tangkapan layar",
    actionScreenshotOnMonitor: "Tangkapan layar: {{monitor}}",
    actionA11yTree: "Pohon aksesibilitas",
    actionAllWindows: "← Semua jendela",
    actionAllMonitors: "Semua monitor →",
    actionScreenshotLink: "Tangkapan layar →",
    actionMoveWindowHere: "Pindahkan jendela ke sini",
    labelPrimary: "Utama",
    statusFocused: "Jendela diaktifkan",
    statusTyped: "Teks diketik",
    statusPressed: "Tombol ditekan",
    statusMoved: "Dipindahkan",
    statusScrolled: "Sudah digulir",
    statusMouseMoved: "Tetikus digerakkan",
    statusClickExecuted: "Klik dilakukan",
    labelSaved: "Disimpan:",
    labelTruncated: "⚠ Terpotong",
    filterPlaceholder: "Filter simpul…",
    titleTypeText: "Ketik teks",
    titlePressKey: "Tekan tombol",
    titleClick: "Klik",
    titleScroll: "Gulir",
    titleMoveMouse: "Gerakkan tetikus",
    titleMoveWindow: "Pindahkan jendela",
    titleA11yTree: "Pohon aksesibilitas",
    titleListWindows: "Jendela",
    titleListMonitors: "Monitor",
    titleGetFocusedWindow: "Jendela aktif",
    titleFocusWindow: "Aktifkan jendela",
  },

  repository: {
    platformNotSupported:
      "Platform {{platform}} tidak didukung. Gunakan Linux atau Windows.",
    windowsNotSupported: "Dukungan Windows segera hadir",
    macosNotSupported: "Dukungan macOS segera hadir",
    commandFailed: "Perintah gagal: {{error}}",
    toolNotFound:
      "Alat yang diperlukan tidak ditemukan: {{tool}}. Pasang dengan perintah {{installCmd}}",
    screenshotFailed: "Gagal mengambil tangkapan layar",
    accessibilityFailed: "Gagal mengambil pohon aksesibilitas",
    accessibilityFailedWithError:
      "Gagal mengambil pohon aksesibilitas: {{error}}",
    focusWindowRequiresIdentifier:
      "Masukkan minimal salah satu dari windowId, pid, atau title",
    missingDep:
      "Paket sistem yang diperlukan belum terpasang: {{dep}}. Dialog autentikasi sistem semestinya muncul. Beri izin di dialog itu untuk memasang paket secara otomatis.",
    scriptWriteFailed: "Gagal menulis skrip: {{error}}",
    monitorNotFoundByName: 'Monitor "{{monitorName}}" tidak ditemukan',
    noMonitorsDetected: "Monitor tidak terdeteksi",
    invalidWindowHandle:
      'windowId tidak valid: "{{handle}}" bukan pengenal jendela numerik yang valid',
    screenIndexOutOfRange: "Indeks layar {{screen}} di luar rentang",
    unknownKeyName: "Nama tombol tidak dikenal: {{key}}",
    focusedWindowParseFailed: "Gagal membaca keluaran jendela aktif",
    couldNotListWindows: "Gagal memuat daftar jendela",
    noWindowWithPid: "Tidak ada jendela dengan PID {{pid}}",
    noWindowWithTitle: 'Tidak ada jendela dengan judul yang memuat "{{title}}"',
    provideMonitorNameOrIndex: "Masukkan monitorName atau monitorIndex",
    monitorNotFound: "Monitor tidak ditemukan: {{monitor}}",
    noActiveWindow: "Tidak ada jendela aktif",
    kwinNoOutput: "Skrip KWin tidak menghasilkan keluaran",
    kwinNoWindowData: "Keluaran skrip KWin tidak memuat data jendela",
    windowMoveNoEffect:
      "Pemindahan gagal. Jendela tidak sampai ke monitor {{monitor}}.",
  },
};
