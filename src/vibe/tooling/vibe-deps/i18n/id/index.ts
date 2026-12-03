import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vibe Deps",
  titleShort: "Dependensi",
  description:
    "Petakan impor di seluruh basis kode dan periksa batas antar paket. Gunakan --mode=files / categories / unused untuk melihat graf impor dan kode yang tidak dipakai. --mode=boundaries menampilkan semua impor kode aplikasi oleh paket agar Anda tahu apa yang perlu dipindahkan sebelum memisahkan paket. --mode=layers mendeteksi arah impor antar paket yang melanggar aturan. --mode=shared-candidates mengurutkan komponen dasar aplikasi yang sudah dipakai paket. --mode=importers --focus=X merinci pengimpor satu file menurut paket.",
  category: "Alat pengembangan",
  tag: "analisis",

  mode: {
    report: "Laporan",
    files: "File",
    categories: "Kategori",
    unused: "Tidak terpakai",
    boundaries: "Batas paket",
    layers: "Lapisan",
    sharedCandidates: "Kandidat untuk dipakai bersama",
    importers: "Pengimpor",
    needsMove: "Perlu dipindahkan",
    unusedSymbols: "Simbol tidak terpakai",
    unusedI18n: "Kunci i18n tidak terpakai",
    crossDomain: "Lintas domain",
    pageViolations: "Pelanggaran aturan halaman",
  },

  container: {
    title: "Analisis dependensi",
    description: "Atur cakupan dan mode pemindaian dependensi",
  },

  fields: {
    focus: {
      label: "Jalur fokus",
      description:
        "Batasi ke file atau direktori tertentu, misalnya 'agent/ai-stream' atau 'user'. Kosongkan untuk menganalisis seluruh basis kode.",
      placeholder: "contoh: agent/ai-stream atau user",
    },
    mode: {
      label: "Mode",
      description:
        "files: graf impor per file. categories: ringkasan menurut direktori tingkat atas. unused: file tanpa pengimpor. boundaries: impor kode aplikasi oleh paket. layers: arah impor antar paket yang melanggar aturan. shared-candidates: komponen dasar aplikasi yang dipakai paket. importers: pengimpor satu file, menurut paket (perlu --focus).",
    },
    package: {
      label: "Paket",
      description:
        "Batasi mode boundaries atau layers ke satu paket yang dideklarasikan, misalnya vibe-ui atau vibe-unified-ui. Kosongkan untuk mencakup semua paket.",
      placeholder: "contoh: vibe-unified-ui",
    },
    depth: {
      label: "Kedalaman",
      description:
        "Jumlah tingkat dependensi transitif yang disertakan. Nilai bawaan 1 hanya menyertakan dependensi langsung. Nilai 0 berarti tanpa batas.",
    },
    limit: {
      label: "Batas",
      description: "Jumlah entri maksimum yang dikembalikan (bawaan: 100).",
    },
  },

  response: {
    success: "Analisis dependensi selesai",
    entries: {
      title: "Entri dependensi",
      emptyState: {
        description: "Tidak ada file yang cocok dengan filter.",
      },
      importedBy: "diimpor oleh",
    },
    summary: {
      title: "Ringkasan",
      totalFiles: "Total file dipindai",
      totalEdges: "Total relasi impor",
      unusedCount: "Ekspor tidak terpakai",
    },
    boundaries: {
      title: "Batas paket",
      cleanState:
        "Tidak ada pelanggaran batas paket. Setiap paket berdiri sendiri.",
      legendTitle: "Keterangan",
      legendOut: "di luar paket (paket mengimpor kode aplikasi)",
      legendCross: "lintas paket (dependensi yang dilarang)",
      legendReverse: "arah terbalik (lapisan bawah mengimpor lapisan atas)",
      legendHot:
        "target yang sering dipakai (10+ pengimpor, prioritas utama untuk dipindahkan ke core)",
      colTarget: "target",
      colCount: "penggunaan",
      colKind: "jenis",
      packageHeader: "paket",
      violationsAcross: "pelanggaran di",
      packagesWord: "paket",
    },
    layers: {
      title: "Arah antar lapisan",
      cleanState:
        "Semua arah impor sesuai aturan. Tidak ada impor lintas paket yang melanggar.",
      edge: "mengimpor",
    },
    sharedCandidates: {
      title: "Kandidat untuk dipakai bersama",
      description:
        "File kode aplikasi yang diimpor oleh paket, diurutkan menurut jumlah pengimpor dari paket. Jumlah tinggi berarti layak dipindahkan ke vibe-core.",
      colCount: "penggunaan oleh paket",
      colPath: "jalur",
      emptyState: "Kode paket tidak mengimpor file aplikasi.",
    },
    importers: {
      title: "Pengimpor menurut paket",
      colCount: "penggunaan",
      colGroup: "paket / kategori",
    },
    needsMove: {
      title: "Daftar pemindahan",
      description:
        "File yang belum berada di lokasi akhirnya dikelompokkan menurut tujuan pemindahan. Daftar melewati file yang sudah ditempatkan dan masuk daftar izin. Pindahkan file sesuai urutan dari atas ke bawah.",
      colTarget: "→ area",
      colPath: "file",
      emptyState: "Semua file dalam cakupan sudah berada di lokasi yang tepat.",
      relocate: "pindahkan",
      reorganize: "tata ulang",
    },
    unusedSymbols: {
      title: "Antarmuka publik yang tidak terpakai",
      description:
        "Ekspor mati, metode statis yang tidak terpakai, dan file tanpa pengimpor. Tinjau temuan berbasis regex ini. Deteksi konservatif ini bisa melewatkan penggunaan dinamis.",
      colKind: "jenis",
      colSymbol: "simbol",
      colPath: "file",
      emptyState:
        "Tidak ditemukan antarmuka publik yang tidak terpakai dalam cakupan ini.",
      wholeFile: "(seluruh file, tanpa pengimpor)",
    },
    unusedI18n: {
      title: "Kunci i18n tidak terpakai",
      description:
        "Kunci terjemahan en dalam satu cakupan yang tidak dirujuk file sumber mana pun. Prefiks templat seperti t(`a.b.<x>`) melindungi semua kunci turunannya. Hapus dari en, de, dan pl sekaligus.",
      colKey: "kunci",
      colPath: "file",
      emptyState: "Semua kunci terjemahan dalam cakupan ini dirujuk.",
    },
    pageViolations: {
      title: "Pelanggaran arsitektur halaman",
      description:
        "File page.tsx yang mengimpor modul selain repository/definition/i18n/page-client. Gunakan halaman hanya sebagai pembungkus SSR. Tempatkan logika bisnis, UI, enum, dan akses basis data di repository.ts atau page-client.tsx.",
      colCount: "pelanggaran",
      colPath: "halaman",
      emptyState: "Semua file page.tsx mematuhi batas arsitektur.",
    },
    crossDomain: {
      title: "Kandidat lintas domain",
      description:
        "Impor yang melintasi batas domain dan bukan komponen dasar framework yang diizinkan. Pertimbangkan memindah tiap impor ke vibe (engine/core) atau memutus dependensinya. Impor yang paling sering dipakai muncul lebih dulu. Relasi ke komponen dasar yang diizinkan tetap dihitung secara terpisah.",
      colCount: "penggunaan",
      colTarget: "target yang diimpor",
      emptyState:
        "Tidak ada relasi lintas domain yang belum ditinjau. Semua relasi lintas domain diizinkan.",
      allowedTally:
        "relasi ke komponen dasar yang diizinkan (tidak ditampilkan)",
    },
    violations: {
      title: "Pelanggaran",
      outOfPackage: "Di luar paket",
      crossPackage: "Lintas paket",
      reverseDirection: "Arah terbalik",
      total: "Total",
    },
  },

  errors: {
    validation: {
      title: "Parameter tidak valid",
      description: "Parameter analisis dependensi tidak valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Terjadi kesalahan internal saat menganalisis dependensi",
    },
    unauthorized: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk menjalankan analisis dependensi",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ke analisis dependensi ditolak",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Jalur fokus yang ditentukan tidak ditemukan",
    },
    focusNotFound: "Tidak ada file yang cocok dengan jalur fokus {{focus}}",
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan server saat menganalisis dependensi",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description:
        "Terjadi kesalahan yang tidak diketahui saat menganalisis dependensi",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik saat menganalisis dependensi",
    },
  },

  success: {
    title: "Analisis selesai",
    description: "Analisis dependensi berhasil diselesaikan",
  },
};
