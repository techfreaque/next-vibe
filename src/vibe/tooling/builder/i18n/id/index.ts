import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perkakas build",
  description: "Perkakas build dan bundling proyek",
  cli: {
    build: {
      description: "Jenis build: build",
      configOption: "tentukan jalur berkas konfigurasi",
      defaultConfig: "build.config.ts",
    },
  },
  enums: {
    profile: {
      development: "Pengembangan",
      production: "Produksi",
    },
    buildType: {
      reactTailwind: "React + Tailwind",
      react: "React",
      vanilla: "Vanilla JS",
      executable: "Berkas eksekusi (Bun)",
      spa: "SPA (build aplikasi Vite)",
    },
    bunTarget: {
      bun: "Runtime Bun",
      node: "Node.js",
      browser: "Peramban",
    },
    sourcemap: {
      external: "Eksternal (berkas .map)",
      inline: "Inline (tertanam)",
      none: "Tidak ada (nonaktif)",
    },
    format: {
      esm: "Modul ES",
      cjs: "CommonJS",
      iife: "IIFE (peramban)",
    },
    viteMinify: {
      esbuild: "esbuild (cepat)",
      terser: "Terser (ukuran kecil)",
      false: "Nonaktif",
    },
    viteLibFormat: {
      es: "Modul ES",
      cjs: "CommonJS",
      umd: "UMD",
      iife: "IIFE",
    },
    viteSourcemap: {
      true: "Aktif",
      false: "Nonaktif",
      inline: "Inline",
      hidden: "Tersembunyi",
    },
  },
  errors: {
    inputFileNotFound: "Berkas input {{filePath}} tidak ada",
    invalidOutputFileName: "Nama berkas keluaran tidak valid",
    invalidBuildConfig:
      "Format konfigurasi build tidak valid. Pastikan konfigurasi mengekspor objek BuildConfig sebagai ekspor bawaan.",
    configNotFound: "Berkas konfigurasi tidak ditemukan: {{path}}",
    inputRequired: "Target build ini memerlukan berkas input",
    emptyConfig: "Konfigurasi kosong. Belum ada langkah build.",
  },
  warnings: {
    outputIsDirectory:
      "Jalur keluaran harus mengarah ke berkas: {{path}} mengarah ke direktori",
    sourceNotFound: "Berkas sumber tidak ditemukan: {{path}}",
  },
  suggestions: {
    checkFilePaths: "Periksa jalur berkas dan pastikan semua berkasnya ada",
    runFromProjectRoot: "Jalankan perintah dari direktori root proyek",
    checkPermissions: "Periksa izin akses direktori input dan keluaran",
    checkDependencies:
      "Beberapa dependensi mungkin belum tersedia. Periksa impor.",
    runInstall: "Coba jalankan 'bun install' untuk memasang semua dependensi",
    increaseMemory:
      "Untuk build besar, coba tambah memori dengan NODE_OPTIONS=--max-old-space-size=4096",
    useExternals:
      "Pertimbangkan untuk menandai dependensi besar sebagai eksternal",
    checkSyntax: "Periksa apakah ada kesalahan sintaks di berkas sumber",
    runTypecheck: "Jalankan 'bun typecheck' untuk memeriksa kesalahan tipe",
    increaseTimeout: "Tambah batas waktu build",
    checkNetworkConnection: "Periksa koneksi jaringan",
    checkDiskSpace: "Periksa ruang disk yang tersedia",
    cleanBuildCache: "Coba bersihkan cache build dan berkas sementara",
  },
  messages: {
    buildStart: "Memulai build…",
    cleaningDist: "Membersihkan direktori keluaran…",
    cleaningFolders: "Membersihkan folder…",
    buildingVersion: "Menjalankan build versi {{version}}…",
    bundlingCli: "Membuat bundle CLI dengan Bun…",
    bundleFailed: "Gagal membuat bundle: {{error}}",
    bundleFailedUnknown: "Gagal membuat bundle tanpa pesan kesalahan",
    outputMissing:
      "Bundle tidak menghasilkan keluaran. {{output}} tidak ada atau kosong.",
    bundleSuccess: "Bundle CLI berhasil dibuat",
    creatingPackageJson: "Membuat package.json…",
    copyingFiles: "Menyalin README dan LICENSE…",
    copyingAdditionalFiles: "Menyalin berkas tambahan…",
    publishInstructions: "Untuk menerbitkan:",
    buildComplete: "Build selesai!",
    buildFailed: "Build gagal",
    loadingConfig: "Memuat konfigurasi dari {{path}}…",
    cleaningFolder: "Membersihkan folder: {{folder}}",
    compilingFiles: "Mengompilasi berkas dengan Vite…",
    compilingFile: "Mengompilasi: {{file}}",
    fileCompiled: "Selesai dikompilasi: {{file}}",
    buildingWithVite: "Menjalankan build dengan Vite ({{type}})…",
    usingInlineConfig: "Menggunakan konfigurasi inline…",
    filesCopied: "Berkas berhasil disalin",
    dryRunMode: "[SIMULASI] Tidak ada perubahan yang diterapkan",
    buildSummary: "Ringkasan build:",
    totalDuration: "Durasi total",
    filesBuilt: "Berkas hasil build",
    filesCopiedCount: "Berkas yang disalin",
    stepsCompleted: "Langkah yang selesai",
    usingProfile: "Menggunakan profil: {{profile}}",
    runningPreBuild: "Menjalankan hook sebelum build…",
    runningPostBuild: "Menjalankan hook setelah build…",
    preBuildComplete: "Hook sebelum build selesai",
    postBuildComplete: "Hook setelah build selesai",
    analyzingBundles: "Menganalisis ukuran bundle…",
    bundleAnalysis: "Analisis bundle",
    optimizationTips: "Tips pengoptimalan",
    suggestions: "Saran",
    validatingConfig: "Memvalidasi konfigurasi build…",
    configValid: "Konfigurasi valid",
    configWarnings: "Peringatan konfigurasi",
    tsEntrypointWithNode:
      "Titik masuk TypeScript memakai target Node. Pertimbangkan target Bun agar lebih kompatibel.",
    watchModeStarted: "Mode pantau aktif. Menunggu perubahan berkas…",
    watchModeRebuild: "Berkas berubah: {{file}}. Menjalankan build ulang…",
    watchModeReady: "Build selesai. Memantau perubahan…",
    watchModeError: "Kesalahan mode pantau: {{error}}",
    watchModeStopped: "Mode pantau berhenti",
    parallelCompiling: "Mengompilasi {{count}} berkas secara paralel…",
    parallelComplete:
      "Kompilasi paralel selesai: {{count}} berkas dalam {{duration}} ms",
    cacheHit: "Ada di cache: {{file}} (dilewati)",
    cacheMiss: "Tidak ada di cache: {{file}} (build ulang)",
    cacheCleared: "Cache build sudah dibersihkan",
    cacheStats:
      "Cache: {{hits}} ditemukan, {{misses}} tidak ditemukan (tingkat temuan {{hitRate}}%)",
    generatingReport: "Membuat laporan build…",
    reportGenerated: "Laporan build sudah dibuat: {{path}}",
    progress: "[{{current}}/{{total}}] {{step}}",
    spinnerBuilding: "Menjalankan build…",
    spinnerCompiling: "Mengompilasi…",
    spinnerBundling: "Membuat bundle…",
  },
  post: {
    title: "Jalankan build paket",
    titleShort: "Jalankan build paket",
    description:
      "Perkakas untuk bundling CLI, build Vite, React/Tailwind, dan distribusi melalui npm",
    form: {
      title: "Konfigurasi build",
      description: "Atur build atau gunakan berkas build.config.ts",
    },
    fields: {
      // Config file path
      configPath: {
        title: "Jalur berkas konfigurasi",
        description: "Jalur ke berkas konfigurasi build (build.config.ts)",
        placeholder: "build.config.ts",
      },
      // Config object
      configObject: {
        title: "Opsi build",
        description:
          "Konfigurasi build inline (menggantikan berkas konfigurasi)",
      },
      // Runtime options
      profile: {
        title: "Profil build",
        description:
          "Pengembangan (cepat, untuk debug) atau produksi (dioptimalkan dan diminifikasi)",
      },
      dryRun: {
        title: "Simulasi",
        description: "Lihat pratinjau hasil tanpa menjalankan build",
      },
      verbose: {
        title: "Keluaran terperinci",
        description: "Tampilkan rincian dan progres build",
      },
      analyze: {
        title: "Analisis bundle",
        description:
          "Analisis ukuran bundle dan cari bagian yang bisa dioptimalkan",
      },
      watch: {
        title: "Mode pantau",
        description:
          "Pantau perubahan berkas dan jalankan build ulang secara otomatis",
      },
      parallel: {
        title: "Build paralel",
        description:
          "Kompilasi beberapa berkas secara paralel untuk mempercepat build",
      },
      cache: {
        title: "Cache build",
        description:
          "Simpan hasil build di cache untuk melewati berkas yang tidak berubah",
      },
      report: {
        title: "Buat laporan",
        description:
          "Buat laporan build dalam format JSON dengan metrik terperinci",
      },
      minify: {
        title: "Minifikasi",
        description:
          "Minifikasi bundle keluaran (menggantikan pengaturan profil)",
      },
      // Folders to clean
      foldersToClean: {
        title: "Folder yang akan dibersihkan",
        description:
          "Folder yang akan dihapus sebelum build, misalnya dist atau build",
        placeholder: "dist, build, .cache",
      },
      // Files to compile
      filesToCompile: {
        title: "Berkas yang akan dikompilasi",
        description: "Daftar berkas yang akan dikompilasi dengan Vite atau Bun",
      },
      fileToCompile: {
        title: "Konfigurasi berkas",
      },
      disabled: {
        title: "Nonaktif",
        description: "Lewati entri ini saat build",
      },
      input: {
        title: "Berkas input",
        description: "Jalur berkas titik masuk, misalnya src/index.ts",
        placeholder: "src/index.ts",
      },
      output: {
        title: "Berkas keluaran",
        description: "Jalur berkas keluaran, misalnya dist/index.js",
        placeholder: "dist/index.js",
      },
      type: {
        title: "Jenis build",
        description: "Jenis build: React, Vanilla JS, atau berkas eksekusi",
      },
      modulesToExternalize: {
        title: "Modul eksternal",
        description:
          "Modul yang dikecualikan dari bundle, misalnya react atau lodash",
        placeholder: "react, react-dom, lodash",
      },
      inlineCss: {
        title: "CSS inline",
        description: "Sisipkan CSS langsung ke bundle JavaScript",
      },
      bundleReact: {
        title: "Sertakan React dalam bundle",
        description: "Masukkan React ke bundle sebagai bagian dari keluaran",
      },
      // Package config
      packageConfig: {
        title: "Konfigurasi paket",
        description: "Pengaturan build pustaka dengan deklarasi TypeScript",
      },
      isPackage: {
        title: "Mode paket",
        description: "Aktifkan mode pustaka dengan ekspor paket",
      },
      dtsInclude: {
        title: "Cakupan DTS",
        description:
          "Pola glob berkas TypeScript yang akan disertakan dalam deklarasi",
        placeholder: "src/**/*.ts",
      },
      dtsEntryRoot: {
        title: "Root titik masuk DTS",
        description: "Direktori root untuk membuat berkas deklarasi",
        placeholder: "src",
      },
      // Bun options
      bunOptions: {
        title: "Opsi Bun",
        description: "Opsi build khusus Bun untuk berkas eksekusi",
      },
      bunTarget: {
        title: "Runtime target",
        description: "Runtime target: Bun, Node.js, atau peramban",
      },
      bunMinify: {
        title: "Minifikasi",
        description: "Aktifkan minifikasi untuk memperkecil keluaran",
      },
      sourcemap: {
        title: "Source map",
        description: "Buat source map untuk debug",
      },
      external: {
        title: "Modul eksternal",
        description: "Modul yang dikecualikan dari bundle",
        placeholder: "react, react-dom",
      },
      define: {
        title: "Tetapkan konstanta",
        description:
          "Konstanta waktu kompilasi dalam format JSON, misalnya process.env.NODE_ENV",
        placeholder: '{"process.env.NODE_ENV": "\\"production\\""}',
      },
      splitting: {
        title: "Pemisahan kode",
        description: "Aktifkan pemisahan kode untuk chunk bersama",
      },
      format: {
        title: "Format keluaran",
        description: "Format modul: ESM, CommonJS, atau IIFE",
      },
      bytecode: {
        title: "Bytecode",
        description:
          "Kompilasi ke bytecode Bun agar program lebih cepat dimulai",
      },
      banner: {
        title: "Teks pembuka",
        description:
          "Teks yang ditambahkan di awal keluaran, misalnya baris shebang",
        placeholder: "#!/usr/bin/env node",
      },
      footer: {
        title: "Teks penutup",
        description: "Teks yang ditambahkan di akhir keluaran",
        placeholder: "// End of file",
      },
      publicPath: {
        title: "Jalur publik",
        label: "Jalur publik",
        description: "Awalan jalur publik untuk aset",
      },
      naming: {
        title: "Penamaan",
        label: "Penamaan",
        description: "Pola penamaan keluaran",
      },
      root: {
        title: "Root",
        label: "Root",
        description: "Direktori root",
      },
      conditions: {
        title: "Kondisi",
        label: "Kondisi",
        description: "Kondisi ekspor",
      },
      loader: {
        title: "Loader",
        label: "Loader",
        description: "Pemetaan loader berkas",
      },
      drop: {
        title: "Hapus",
        label: "Hapus",
        description: "Pengidentifikasi yang akan dihapus",
      },
      // Vite options
      viteOptions: {
        title: "Opsi Vite",
        description: "Konfigurasi build Vite lanjutan",
      },
      viteTarget: {
        title: "Target build",
        description:
          "Target peramban atau lingkungan, misalnya es2020 atau chrome80",
        placeholder: "es2020, chrome80, node18",
      },
      viteOutDir: {
        title: "Direktori keluaran",
        description: "Direktori hasil build",
        placeholder: "dist",
      },
      viteAssetsDir: {
        title: "Direktori aset",
        description: "Subdirektori untuk aset statis",
        placeholder: "assets",
      },
      viteAssetsInlineLimit: {
        title: "Batas inline",
        description:
          "Ukuran maksimum (byte) untuk menyisipkan aset sebagai base64",
        placeholder: "4096",
      },
      viteChunkSizeWarningLimit: {
        title: "Peringatan ukuran chunk",
        description: "Ukuran chunk (KB) yang memicu peringatan",
        placeholder: "500",
      },
      viteCssCodeSplit: {
        title: "Pemisahan CSS",
        description: "Pisahkan CSS ke berkas tersendiri untuk tiap chunk",
      },
      viteSourcemap: {
        title: "Source map",
        description: "Mode pembuatan source map",
      },
      viteMinify: {
        title: "Alat minifikasi",
        description: "Alat minifikasi: esbuild atau terser",
      },
      viteEmptyOutDir: {
        title: "Kosongkan direktori keluaran",
        description: "Bersihkan direktori keluaran sebelum build",
      },
      viteReportCompressedSize: {
        title: "Laporkan ukuran terkompresi",
        description: "Laporkan ukuran bundle setelah kompresi gzip",
      },
      viteManifest: {
        title: "Manifes build",
        description: "Buat manifest.json untuk mencatat sidik digital aset",
      },
      // Vite lib options
      viteLib: {
        title: "Mode pustaka",
        description: "Atur mode build pustaka Vite",
      },
      viteLibEntry: {
        title: "Titik masuk",
        description: "Berkas titik masuk pustaka",
        placeholder: "src/index.ts",
      },
      viteLibName: {
        title: "Nama pustaka",
        description: "Nama variabel global untuk build UMD/IIFE",
        placeholder: "MyLibrary",
      },
      viteLibFormats: {
        title: "Format keluaran",
        description: "Format keluaran pustaka (ES, CJS, UMD, IIFE)",
      },
      viteLibFileName: {
        title: "Nama berkas",
        description: "Nama berkas keluaran (tanpa ekstensi)",
        placeholder: "my-library",
      },
      // Rollup options
      viteRollupOptions: {
        title: "Opsi Rollup",
        description: "Konfigurasi lanjutan bundler Rollup",
      },
      rollupExternal: {
        title: "Modul eksternal",
        description: "Modul yang dikecualikan dari bundle",
        placeholder: "react, react-dom",
      },
      rollupTreeshake: {
        title: "Tree Shaking",
        description: "Buang kode yang tidak dipakai dari bundle",
      },
      rollupOutput: {
        title: "Opsi keluaran Rollup",
        label: "Opsi keluaran Rollup",
        description: "Teruskan opsi keluaran ke Rollup",
      },
      viteTsconfigPath: {
        title: "Jalur tsconfig",
        description: "Jalur ke tsconfig untuk vite-tsconfig-paths (mode SPA)",
        placeholder: "tsconfig.tanstack.json",
      },
      viteModuleAliases: {
        label: "Alias modul",
        description:
          "Petakan pengenal impor ke jalur berkas tujuannya (berlaku untuk klien dan SSR)",
      },
      vitePlugins: {
        title: "Plugin Vite",
        label: "Plugin Vite",
        description:
          "Array plugin Vite apa adanya (untuk penggunaan terprogram)",
      },
      viteBuild: {
        title: "Opsi build langsung",
        label: "Opsi build langsung",
        description: "Teruskan opsi build ke Vite",
      },
      // Files to copy
      filesOrFoldersToCopy: {
        title: "Berkas yang akan disalin",
        description: "Berkas atau folder yang akan disalin setelah kompilasi",
      },
      copyConfig: {
        title: "Konfigurasi penyalinan",
      },
      copyInput: {
        title: "Sumber",
        description: "Jalur berkas atau folder sumber",
        placeholder: "README.md",
      },
      copyOutput: {
        title: "Tujuan",
        description: "Jalur berkas atau folder tujuan",
        placeholder: "dist/README.md",
      },
      copyPattern: {
        title: "Pola",
        description: "Pola glob untuk memfilter berkas",
        placeholder: "**/*.json",
      },
      // NPM package
      npmPackage: {
        title: "Paket npm",
        description: "Buat package.json untuk distribusi melalui npm",
      },
      packageName: {
        title: "Nama paket",
        description: "Nama paket npm, misalnya @scope/package",
        placeholder: "@myorg/package-name",
      },
      packageVersion: {
        title: "Versi",
        description:
          "Versi paket (secara bawaan diambil dari package.json di root)",
        placeholder: "1.0.0",
      },
      packageDescription: {
        title: "Deskripsi",
        description: "Deskripsi singkat paket untuk npm",
        placeholder: "Deskripsi singkat paket Anda",
      },
      packageMain: {
        title: "Titik masuk utama",
        description: "Titik masuk CommonJS (kolom main)",
        placeholder: "./dist/index.cjs",
      },
      packageModule: {
        title: "Titik masuk modul",
        description: "Titik masuk modul ES (kolom module)",
        placeholder: "./dist/index.mjs",
      },
      packageTypes: {
        title: "Titik masuk tipe",
        description: "Titik masuk deklarasi TypeScript (kolom types)",
        placeholder: "./dist/index.d.ts",
      },
      packageBin: {
        title: "Berkas eksekusi",
        description: "Pemetaan berkas eksekusi CLI dalam format JSON",
        placeholder: '{"my-cli": "./dist/bin/cli.js"}',
      },
      packageExports: {
        title: "Peta ekspor",
        description: "Kolom ekspor paket dalam format JSON",
        placeholder:
          '{".": {"import": "./dist/index.mjs", "require": "./dist/index.cjs"}}',
      },
      packageDependencies: {
        title: "Dependensi",
        description: "Dependensi runtime dalam format JSON",
        placeholder: '{"lodash": "^4.17.21"}',
      },
      packagePeerDependencies: {
        title: "Dependensi peer",
        description: "Dependensi peer dalam format JSON",
        placeholder: '{"react": ">=18.0.0"}',
      },
      packagePeerDependenciesMeta: {
        title: "Metadata dependensi peer",
        description: "Tandai dependensi peer sebagai opsional",
        placeholder: '{"react": {"optional": true}}',
      },
      packageFiles: {
        title: "Berkas yang disertakan",
        description: "Berkas yang akan disertakan saat paket diterbitkan",
        placeholder: "dist, README.md, LICENSE",
      },
      packageKeywords: {
        title: "Kata kunci",
        description: "Kata kunci pencarian di npm",
        placeholder: "typescript, build, vite",
      },
      packageLicense: {
        title: "Lisensi",
        description: "Lisensi paket, misalnya MIT atau Apache-2.0",
        placeholder: "MIT",
      },
      packageRepository: {
        title: "Repositori",
        description: "URL repositori Git",
        placeholder: "https://github.com/user/repo",
      },
      packageOutputDir: {
        title: "Direktori keluaran",
        description: "Direktori untuk menulis package.json (bawaan: dist/)",
        placeholder: ".dist/checker",
      },
      // Response fields
      success: {
        title: "Berhasil",
      },
      buildOutput: {
        title: "Keluaran build",
      },
      duration: {
        title: "Durasi (ms)",
      },
      outputPath: {
        title: "Jalur keluaran",
      },
      filesBuilt: {
        title: "Berkas hasil build",
        item: "Berkas hasil build",
      },
      filesCopied: {
        title: "Berkas yang disalin",
        item: "Berkas yang disalin",
      },
      packageJson: {
        title: "package.json hasil build",
      },
      profileUsed: {
        title: "Profil yang digunakan",
      },
      cacheStats: {
        title: "Statistik cache",
        description: "Metrik kinerja cache build",
      },
      reportPath: {
        title: "Jalur laporan",
        description: "Jalur ke laporan hasil build",
      },
      stepTimings: {
        title: "Durasi tiap langkah",
        description: "Rincian waktu untuk tiap langkah build",
        step: "Langkah",
        duration: "Durasi (ms)",
        status: "Status",
        filesAffected: "Berkas",
      },
    },
    errors: {
      buildFailed: {
        title: "Build gagal: {{error}}",
        description: "Terjadi kesalahan saat build",
      },
      validation: {
        title: "Validasi gagal",
        description: "Konfigurasi build yang diberikan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat build",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Anda tidak punya otorisasi untuk menjalankan build",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya akses ke sistem build",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat build",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Berkas atau konfigurasi yang diminta tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum tersimpan",
        description:
          "Ada perubahan yang belum disimpan dan bisa memengaruhi build",
      },
      conflict: {
        title: "Konflik build",
        description: "Build lain yang berkonflik sedang berjalan",
      },
    },
    success: {
      title: "Build berhasil",
      description: "Build paket berhasil",
    },
  },
  tags: {
    build: "build",
    npm: "npm",
    vite: "vite",
  },
  profiles: {
    development: "Pengembangan",
    production: "Produksi",
  },
  analysis: {
    criticalSize: "KRITIS: Ukuran bundle ({{size}}) melampaui ambang batas",
    largeBundle: "PERINGATAN: Bundle berukuran besar ({{size}})",
    considerTreeShaking:
      "Pertimbangkan untuk mengaktifkan tree shaking agar bundle lebih kecil",
    checkLargeDeps: "Periksa apakah ada dependensi besar yang bisa diganti",
    largeSourcemaps:
      "Source map berukuran besar. Pertimbangkan untuk menonaktifkannya di produksi.",
    possibleDuplicates:
      "Ada kemungkinan dependensi ganda. Pertimbangkan untuk menghapus duplikatnya.",
    totalSize: "Ukuran total",
    largestFiles: "Berkas terbesar",
  },
};
