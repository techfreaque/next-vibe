import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Jalankan Python",
    titleShort: "Python",
    description:
      "Ubah data Anda jadi spreadsheet, dokumen, PDF, atau grafik, lalu urutkan atau rapikan dengan Python.",
    aiDescription:
      'Menjalankan Python 3 di sandbox pada file Cortex milik pengguna. Gunakan untuk membuat atau mengonversi file (Excel .xlsx, Word .docx, PDF, CSV, JSON, grafik sebagai PNG) dan untuk membersihkan, memfilter, menggabungkan, mengurutkan, atau meringkas data. Siap di-import: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Tanpa shell, subproses, atau thread. Tanpa ffmpeg: audio dan video tidak diproses di sini. Tidak ada font sistem: di Pillow gunakan ImageFont.load_default(size=24), dan di reportlab daftarkan matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf untuk huruf Polandia, Slowakia, Yunani, atau Kiril. Tanpa jaringan dan tanpa pip: unduh data dulu dengan fetch-url (saveTo), lalu baca di sini. File: Cortex tersedia di path biasanya. Setiap file teks di /documents dan /memories sudah ada. File tersimpan (xlsx, pdf...) serta path /uploads/... dan /gens/... dimuat jika kode Anda menyebutnya sebagai string literal atau Anda mencantumkannya di files (folder ikut membawa file di dalamnya). Simpan hasil di /documents/ (misalnya /documents/exports/report.xlsx): file baru atau yang berubah di sana disimpan ke Cortex dan dikembalikan dengan tautan unduhan. Semua yang ditulis di tempat lain (direktori kerja /work, /tmp) dibuang. Buat folder baru terlebih dahulu: os.makedirs("/documents/exports", exist_ok=True). Di chat publik dan chat penyamaran, dan saat memori dimatikan, Cortex nonaktif: berikan URL file Anda sendiri di files (muncul di /inputs/) dan tulis hasil ke /outputs/. Setiap panggilan memakai interpreter baru (tidak ada state antar panggilan). Panggilan berjalan satu per satu, juga yang dikirim bersamaan: gabungkan langkah yang tidak perlu melihat hasil sebelumnya ke dalam satu skrip. Batas per run: 120 detik CPU, 1,5 GB memori, 5 menit, 50 file output masing-masing hingga 50 MB. Menunggu dan sleep ikut dihitung dalam 5 menit. Run yang dihentikan tidak menyimpan file dan hanya mengembalikan bagian akhir output-nya: bagi pekerjaan yang bisa melewati batas ke beberapa panggilan yang masing-masing menyimpan hasil antara di /documents/. stdout dan stderr dikembalikan (output panjang dipotong di bagian tengah; untuk membaca teks sebuah file, panggil cortex-read, yang memberikannya per halaman), error Python dikembalikan sebagai error beserta traceback. Tautan unduhan: selalu tampilkan setiap tautan sebagai tautan markdown [nama file](url), jangan pernah dalam backtick atau blok kode. Tautan berfungsi di browser pengguna yang sudah masuk (cookie) saat diklik atau dibuka di tab baru; tidak ditujukan untuk alat fetch atau sesi lain.',
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "Berjalan...",
      done: "Selesai",
    },
    tags: {
      code: "Kode",
      files: "File",
    },
    fields: {
      code: {
        label: "Kode Python",
        description:
          "Kode sumber Python 3. Baca dan tulis file Cortex di path-nya, simpan hasil di /documents/. Jika alat mengembalikan ID tugas, tunggu hasilnya dengan await-task. Hindari sleep dan perulangan untuk mengecek status dalam kode Python.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "File tambahan",
        description:
          "Path Cortex (file atau folder) atau URL file Anda sendiri untuk dimuat. Path yang disebut di kode tetap dimuat tanpa ini.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Jalankan",
      loadingText: "Berjalan...",
    },
    response: {
      ok: { text: "Selesai tanpa error" },
      stdout: { content: "Output" },
      stderr: { content: "Error dan peringatan" },
      error: { content: "Error Python" },
      outputFiles: {
        path: { content: "File" },
        size: { text: "Ukuran" },
        mimeType: { content: "Jenis" },
        created: { text: "Baru" },
        downloadUrl: { content: "Unduh" },
      },
      notes: { content: "Catatan" },
      cpuSeconds: { text: "Detik CPU" },
      wallMs: { text: "Durasi (ms)" },
      queuePosition: { text: "Posisi antrean" },
    },
    notes: {
      loaded: "{{path}} dimuat",
      loadedAs: "{{source}} dimuat sebagai {{path}}",
      inputNotFound:
        "{{source}} tidak ditemukan atau bukan milik Anda. Periksa path dengan cortex-list.",
      existsNotLoaded:
        "{{path}} ada, tetapi tidak dimuat. Cantumkan di files, lalu jalankan kodenya lagi.",
      moreFilesNotLoaded:
        "{{count}} file lain yang mungkin dibutuhkan kode Anda tidak dimuat: maksimal {{limit}} per eksekusi. Cantumkan yang diperlukan di files.",
      inputNotAllowed: "{{source}} tidak bisa dibuka di Python.",
      inputTooLarge:
        "{{source}} tidak dimuat: satu kali jalan menerima input maksimal {{limit}} MB. File yang dicantumkan di files dimuat lebih dulu, jadi jalankan lagi hanya dengan yang diperlukan, dan bagi menjadi beberapa kali jalan jika masih terlalu besar.",
      inputWithoutCortex:
        "{{source}} tidak dimuat: chat ini tidak punya Cortex. Berikan URL file Anda sendiri.",
      saveFailed: "{{path}} tidak disimpan: {{reason}}",
      outputSkipped: "{{path}} tidak disimpan (batas: {{limit}}).",
      discarded:
        "Tidak disimpan (ditulis di luar /documents dan /memories): {{paths}}. Tulis file yang ingin disimpan di /documents/.",
      discardedWithoutCortex:
        "Tidak disimpan (ditulis di luar /outputs): {{paths}}. Tulis file yang ingin disimpan di /outputs/.",
      gap: {
        process:
          "Sandbox tidak bisa menjalankan program lain, diulang pun tetap gagal. Kerjakan langkah ini di Python.",
        mediaProcess:
          "Sandbox tidak punya ffmpeg dan tidak bisa menjalankan program lain, diulang pun tetap gagal. Untuk audio atau video pakai alat media: {{tools}}.",
        thread:
          "Sandbox tidak bisa menjalankan thread, diulang pun tetap gagal. Jalankan pekerjaan langkah demi langkah.",
        font: "Sandbox tidak punya font sistem. Di Pillow gunakan ImageFont.load_default(size=24).",
        module:
          "Modul ini tidak ada di sandbox dan pip tidak berfungsi di sini. Pakai paket yang disebut di deskripsi alat, atau tulis kodemu langsung di skrip.",
        pdfModule:
          "Untuk file PDF, sandbox hanya punya pypdf dan reportlab, dan pip tidak berfungsi di sini. Baca, pisahkan, atau gabungkan PDF dengan pypdf, dan buat yang baru dengan reportlab. Sandbox tidak bisa mengubah halaman PDF menjadi gambar.",
        network:
          "Sandbox tidak punya jaringan, diulang pun tetap gagal. Unduh dulu data web dengan fetch-url dan saveTo, lalu baca file yang tersimpan di sini.",
        networkWithoutCortex:
          "Sandbox tidak punya jaringan, diulang pun tetap gagal. Unduh dulu data web dengan fetch-url dan saveTo, masukkan tautan hasilnya ke files, lalu baca di /inputs/.",
        networkAddress: "Gunakan fetch-url untuk alamat ini: {{address}}",
      },
    },
    widget: {
      code: "Kode",
      output: "Output",
      noOutput: "Tidak ada output",
      files: "File",
      download: "Unduh",
      failed: "Error Python",
      stats: "{{cpu}} detik CPU, {{ms}} ms",
      queued:
        "Dalam antrean: posisi {{position}}. Mulai begitu sandbox kosong.",
    },
    errors: {
      validation: {
        title: "Periksa input",
        description: "Masukkan kode Python (maksimal 100.000 karakter)",
      },
      network: {
        title: "Offline",
        description: "Server tidak bisa dijangkau",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Buat akun gratis untuk menjalankan kode pada file Anda",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak bisa menjalankan kode di sini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "File yang Anda sebut tidak ada",
      },
      server: {
        title: "Error server",
        description: "Sandbox gagal. Coba lagi.",
      },
      unknown: { title: "Error", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang dulu",
      },
      conflict: {
        title: "Konflik",
        description: "Ada file yang berubah saat kode berjalan",
      },
      inputsFailed: "File Anda gagal dimuat. Coba lagi.",
      printedBeforeStop:
        "Bagian akhir output skrip sebelum dihentikan:\n{{output}}",
      nothingPrinted:
        "Skrip belum mencetak apa pun sebelum dihentikan. Cetak progres dengan print di loop panjang: saat berhenti lagi, terlihat sudah sampai mana.",
      limitsLine:
        "Batas per run: {{cpuSeconds}} detik CPU, {{memoryMb}} MB memori, total {{wallSeconds}} detik (menunggu dan sleep ikut dihitung), tanpa jaringan. Setiap panggilan memulai interpreter baru: bagi pekerjaan panjang ke beberapa panggilan yang menyimpan hasil antara di /documents/ dan membaca hasil sebelumnya.",
      cpuLimit:
        "Dihentikan: run ini memakai {{used}} detik CPU, sedangkan satu run boleh memakai {{seconds}}. Di sini Python berjalan di WebAssembly, kira-kira setengah secepat di komputer biasa. Ganti loop Python atas byte atau baris dengan operasi array numpy atau pandas, atau proses lebih sedikit data per run. {{limits}}",
      memoryLimit:
        "Dihentikan: run ini memakai {{used}} MB memori, sedangkan satu run boleh memakai {{megabytes}} MB. Baca hanya kolom yang diperlukan atau bagi data menjadi beberapa bagian. {{limits}}",
      wallLimit:
        "Dihentikan setelah {{seconds}} detik. Kode menunggu atau berjalan terlalu lama. {{limits}}",
      outputLimit:
        "Run menghasilkan output lebih banyak daripada yang bisa dikembalikan sandbox. Tulis lebih sedikit file atau file yang lebih kecil.",
      crashed:
        "Sandbox Python berhenti tiba-tiba. Jalankan lagi; jika terulang, sederhanakan kodenya.",
      cancelled: "Dihentikan: pemanggil membatalkan proses ini.",
      unavailable:
        "Sandbox Python sedang tidak tersedia di server ini. Coba lagi dalam satu menit.",
    },
    success: {
      title: "Kode berjalan",
      description: "Output dan file ada di bawah",
    },
  },
};
