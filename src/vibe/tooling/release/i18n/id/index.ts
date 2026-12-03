import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Alat rilis",
  titleShort: "Alat rilis",
  description:
    "Kelola rilis paket dengan menaikkan versi, membuat tag Git, dan mengintegrasikan CI/CD",
  category: "Alat rilis",
  tags: {
    release: "Rilis",
  },
  enums: {
    versionIncrement: {
      patch: "Patch",
      minor: "Minor",
      major: "Major",
      prepatch: "Pre-patch",
      preminor: "Pre-minor",
      premajor: "Pre-major",
      prerelease: "Prarilis",
    },
    packageManager: {
      bun: "Bun",
      npm: "NPM",
      yarn: "Yarn",
      pnpm: "PNPM",
      deno: "Deno",
    },
    webhookType: {
      slack: "Slack",
      discord: "Discord",
      teams: "Microsoft Teams",
      custom: "Kustom",
    },
    npmAccess: {
      public: "Publik",
      restricted: "Terbatas",
    },
    changelogPreset: {
      "conventional-commits": "Conventional Commits",
      angular: "Angular",
      atom: "Atom",
      eslint: "ESLint",
      ember: "Ember",
    },
  },
  form: {
    title: "Konfigurasi rilis",
    description: "Atur opsi rilis untuk paket Anda",
  },
  fields: {
    configPath: {
      title: "Path konfigurasi",
      description:
        "Path ke file release.config.ts (default: release.config.ts)",
    },
    ci: {
      title: "Mode CI",
      description:
        "Jalankan dalam mode CI (tanpa prompt interaktif, memakai ciReleaseCommand)",
    },
    forceUpdate: {
      title: "Paksa pembaruan dependensi",
      description:
        "Paksa pembaruan semua dependensi tanpa konfirmasi (lewati semua langkah lain)",
    },
    dryRun: {
      title: "Simulasi",
      description: "Simulasikan rilis tanpa membuat perubahan",
    },
    skipLint: {
      title: "Lewati lint",
      description: "Lewati langkah lint",
    },
    skipTypecheck: {
      title: "Lewati pemeriksaan tipe",
      description: "Lewati pemeriksaan tipe TypeScript",
    },
    skipBuild: {
      title: "Lewati build",
      description: "Lewati langkah build",
    },
    skipTests: {
      title: "Lewati pengujian",
      description: "Lewati langkah menjalankan tes",
    },
    skipSnyk: {
      title: "Lewati Snyk",
      description: "Lewati pemindaian kerentanan Snyk",
    },
    skipPublish: {
      title: "Lewati publikasi",
      description: "Lewati publikasi ke npm atau registry",
    },
    skipChangelog: {
      title: "Lewati changelog",
      description: "Lewati pembuatan changelog",
    },
    prereleaseId: {
      title: "ID prarilis",
      description: "ID prarilis (alpha, beta, rc) untuk menaikkan versi",
    },
    versionIncrement: {
      title: "Kenaikan versi",
      description:
        "Jenis kenaikan versi (patch, minor, major), hanya untuk mode lokal",
    },
    targetPackage: {
      title: "Paket target",
      description:
        "Pilih direktori paket tertentu (opsional, default: semua paket)",
    },
    inlineConfig: {
      title: "Konfigurasi langsung",
      description:
        "Berikan konfigurasi rilis langsung tanpa memakai file konfigurasi",
    },
    skipGitTag: {
      title: "Lewati tag Git",
      description: "Lewati pembuatan tag Git saat rilis",
    },
    skipGitPush: {
      title: "Lewati push Git",
      description: "Lewati push ke repositori jarak jauh",
    },
    verbose: {
      title: "Log terperinci",
      description: "Aktifkan log terperinci",
    },
    skipInstall: {
      title: "Lewati instalasi",
      description: "Lewati instalasi dependensi",
    },
    skipClean: {
      title: "Lewati pembersihan",
      description: "Lewati pembersihan sebelum build",
    },
    commitMessage: {
      title: "Pesan commit",
      description:
        // eslint-disable-next-line no-template-curly-in-string -- Intentional template placeholder documentation
        "Pesan commit kustom untuk kenaikan versi (mendukung placeholder ${version})",
    },
    notifyWebhook: {
      title: "Webhook notifikasi",
      description:
        "URL webhook tujuan notifikasi rilis (Slack, Discord, Teams, atau kustom)",
    },
    configObject: {
      title: "Objek konfigurasi",
      description: "Pengaturan konfigurasi rilis",
    },
    packageManager: {
      title: "Pengelola paket",
      description: "Pengelola paket untuk rilis (bun, npm, yarn, pnpm, deno)",
    },
    globalVersion: {
      title: "Versi global",
      description: "Tetapkan satu versi global untuk semua paket di monorepo",
    },
    parallel: {
      title: "Eksekusi paralel",
      description: "Aktifkan pemrosesan paket secara paralel",
    },
    maxParallelJobs: {
      title: "Jumlah maksimum tugas paralel",
      description: "Jumlah maksimum tugas yang berjalan bersamaan",
    },
    continueOnError: {
      title: "Lanjutkan saat ada kesalahan",
      description: "Lanjutkan memproses paket lain jika satu paket gagal",
    },
    verifyGitStatus: {
      title: "Periksa status Git",
      description: "Periksa status Git sebelum rilis",
    },
    requireCleanWorkingDir: {
      title: "Wajibkan direktori kerja bersih",
      description: "Pastikan direktori kerja bersih sebelum rilis",
    },
    verifyLockfile: {
      title: "Periksa lockfile",
      description: "Periksa integritas lockfile sebelum rilis",
    },
    branch: {
      title: "Konfigurasi branch",
      description: "Pengaturan branch Git",
    },
    branchMain: {
      title: "Branch utama",
      description: "Nama branch utama atau produksi",
    },
    branchDevelop: {
      title: "Branch pengembangan",
      description: "Nama branch pengembangan",
    },
    allowNonMain: {
      title: "Izinkan rilis dari branch lain",
      description: "Izinkan rilis dari branch selain branch utama",
    },
    protectedBranches: {
      title: "Branch terlindungi",
      description: "Daftar nama branch yang dilindungi",
    },
    notifications: {
      title: "Notifikasi",
      description: "Konfigurasi notifikasi untuk peristiwa rilis",
    },
    notificationsEnabled: {
      title: "Aktifkan notifikasi",
      description: "Aktifkan notifikasi rilis",
    },
    webhookUrl: {
      title: "URL webhook",
      description: "URL untuk notifikasi webhook",
    },
    webhookType: {
      title: "Jenis webhook",
      description: "Jenis webhook (Slack, Discord, Teams, atau kustom)",
    },
    onSuccess: {
      title: "Beri tahu jika berhasil",
      description: "Kirim notifikasi saat rilis berhasil",
    },
    onFailure: {
      title: "Beri tahu jika gagal",
      description: "Kirim notifikasi saat rilis gagal",
    },
    messageTemplate: {
      title: "Templat pesan",
      description: "Templat pesan kustom untuk notifikasi",
    },
    includeTimings: {
      title: "Sertakan durasi",
      description: "Sertakan informasi durasi dalam notifikasi",
    },
    retry: {
      title: "Konfigurasi percobaan ulang",
      description: "Pengaturan percobaan ulang untuk operasi yang gagal",
    },
    maxAttempts: {
      title: "Jumlah maksimum percobaan",
      description: "Jumlah maksimum percobaan ulang",
    },
    delayMs: {
      title: "Jeda percobaan ulang",
      description: "Jeda awal antarpercobaan dalam milidetik",
    },
    backoffMultiplier: {
      title: "Pengali jeda",
      description: "Faktor pengali untuk jeda eksponensial",
    },
    maxDelayMs: {
      title: "Jeda maksimum",
      description: "Jeda maksimum antarpercobaan dalam milidetik",
    },
    rollback: {
      title: "Konfigurasi rollback",
      description: "Pengaturan rollback otomatis saat gagal",
    },
    rollbackEnabled: {
      title: "Aktifkan rollback",
      description: "Aktifkan rollback otomatis saat gagal",
    },
    rollbackGit: {
      title: "Batalkan perubahan Git",
      description: "Batalkan commit dan tag Git saat gagal",
    },
    rollbackVersion: {
      title: "Pulihkan versi sebelumnya",
      description: "Batalkan perubahan versi saat gagal",
    },
    packages: {
      title: "Paket",
      description: "Daftar paket yang akan dirilis",
    },
    package: {
      title: "Konfigurasi paket",
    },
    directory: {
      title: "Direktori",
    },
    name: {
      title: "Nama",
    },
    updateDeps: {
      title: "Perbarui dependensi",
      description: "Perbarui dependensi pada paket yang bergantung padanya",
    },
    clean: {
      title: "Perintah pembersihan",
      description: "Perintah atau skrip untuk membersihkan paket",
    },
    lint: {
      title: "Perintah lint",
      description: "Perintah atau skrip untuk menjalankan lint pada paket",
    },
    typecheck: {
      title: "Perintah pemeriksaan tipe",
      description: "Perintah atau skrip untuk memeriksa tipe pada paket",
    },
    build: {
      title: "Perintah build",
      description: "Perintah atau skrip untuk menjalankan build paket",
    },
    test: {
      title: "Perintah pengujian",
      description: "Perintah atau skrip untuk menguji paket",
    },
    snyk: {
      title: "Pemindaian Snyk",
      description: "Aktifkan pemindaian keamanan Snyk",
    },
    install: {
      title: "Perintah instalasi",
      description: "Perintah atau skrip untuk memasang dependensi",
    },
    release: {
      title: "Konfigurasi rilis",
    },
    releaseVersion: {
      title: "Versi rilis",
    },
    tagPrefix: {
      title: "Awalan tag",
    },
    tagSuffix: {
      title: "Akhiran tag",
    },
    ciReleaseCommand: {
      title: "Perintah rilis CI",
      description: "Perintah untuk menerbitkan rilis dalam mode CI",
    },
    ciCommand: {
      title: "Perintah",
      description: "Array perintah yang akan dijalankan",
    },
    ciEnvMapping: {
      title: "Pemetaan variabel lingkungan",
      description: "Pemetaan variabel lingkungan untuk CI",
    },
    gitOps: {
      title: "Operasi Git",
    },
    skipTag: {
      title: "Lewati tag",
    },
    skipPush: {
      title: "Lewati push",
    },
    skipCommit: {
      title: "Lewati commit",
    },
    signCommit: {
      title: "Tandatangani commit",
    },
    signTag: {
      title: "Tandatangani tag",
    },
    remote: {
      title: "Repositori jarak jauh",
    },
    npm: {
      title: "Konfigurasi NPM",
    },
    npmEnabled: {
      title: "Aktifkan publikasi NPM",
    },
    npmRegistry: {
      title: "Registry NPM",
    },
    npmTag: {
      title: "Tag NPM",
    },
    npmAccess: {
      title: "Akses NPM",
    },
    otpEnvVar: {
      title: "Variabel lingkungan OTP",
    },
    provenance: {
      title: "Bukti asal paket",
    },
    ignoreScripts: {
      title: "Abaikan skrip",
    },
    npmDryRun: {
      title: "Simulasi NPM",
    },
    jsr: {
      title: "Konfigurasi JSR",
    },
    jsrEnabled: {
      title: "Aktifkan publikasi JSR",
    },
    allowSlowTypes: {
      title: "Izinkan tipe yang lambat",
    },
    allowDirty: {
      title: "Izinkan perubahan lokal",
    },
    jsrDryRun: {
      title: "Simulasi JSR",
    },
    changelog: {
      title: "Konfigurasi changelog",
    },
    changelogEnabled: {
      title: "Aktifkan changelog",
    },
    changelogFile: {
      title: "File changelog",
    },
    changelogHeader: {
      title: "Judul changelog",
    },
    compareUrlFormat: {
      title: "Format URL perbandingan",
    },
    commitUrlFormat: {
      title: "Format URL commit",
    },
    includeBody: {
      title: "Sertakan isi pesan",
    },
    changelogPreset: {
      title: "Preset changelog",
    },
    gitRelease: {
      title: "Konfigurasi rilis Git",
    },
    gitReleaseEnabled: {
      title: "Aktifkan rilis Git",
    },
    releaseTitle: {
      title: "Judul rilis",
    },
    generateNotes: {
      title: "Buat catatan rilis",
    },
    releaseBody: {
      title: "Isi catatan rilis",
    },
    draft: {
      title: "Draf",
    },
    prerelease: {
      title: "Prarilis",
    },
    discussionCategory: {
      title: "Kategori diskusi",
    },
    target: {
      title: "Target",
    },
    assets: {
      title: "Aset",
      description: "Aset rilis yang akan diunggah",
    },
    foldersToZip: {
      title: "Folder untuk dijadikan ZIP",
      description: "Folder yang akan dikemas sebagai ZIP untuk rilis",
    },
    versionBumper: {
      title: "Pengaturan kenaikan versi",
      description: "Konfigurasi kenaikan versi untuk file selain package.json",
    },
    hooks: {
      title: "Hook tahapan rilis",
      description: "Perintah yang dijalankan pada berbagai tahap",
    },
    preInstall: {
      title: "Hook sebelum instalasi",
    },
    postInstall: {
      title: "Hook setelah instalasi",
    },
    preClean: {
      title: "Hook sebelum pembersihan",
    },
    postClean: {
      title: "Hook setelah pembersihan",
    },
    preLint: {
      title: "Hook sebelum lint",
    },
    postLint: {
      title: "Hook setelah lint",
    },
    preTypecheck: {
      title: "Hook sebelum pemeriksaan tipe",
    },
    postTypecheck: {
      title: "Hook setelah pemeriksaan tipe",
    },
    preBuild: {
      title: "Hook sebelum build",
    },
    postBuild: {
      title: "Hook setelah build",
    },
    preTest: {
      title: "Hook sebelum pengujian",
    },
    postTest: {
      title: "Hook setelah pengujian",
    },
    prePublish: {
      title: "Hook sebelum publikasi",
    },
    postPublish: {
      title: "Hook setelah publikasi",
    },
    preRelease: {
      title: "Hook sebelum rilis",
    },
    postRelease: {
      title: "Hook setelah rilis",
    },
    globalHooks: {
      title: "Hook global",
      description: "Hook global untuk seluruh proses rilis",
    },
  },
  response: {
    status: "Status",
    success: "Status rilis",
    output: "Log rilis",
    duration: "Durasi",
    packages: "Paket",
    packagesProcessed: "Paket yang diproses",
    ciEnvironment: "Lingkungan CI",
    errors: "Kesalahan",
    warnings: "Peringatan",
    gitInfo: "Informasi Git",
    published: "Paket yang dipublikasikan",
    publishedPackages: "Paket yang dipublikasikan",
    timings: "Kinerja",
    rollbackPerformed: "Rollback dilakukan",
    notificationsSent: "Notifikasi",
  },
  table: {
    name: "Paket",
    directory: "Direktori",
    version: "Versi",
    tag: "Tag",
    status: "Status",
    message: "Pesan",
    registry: "Registry",
    url: "URL",
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Konfigurasi rilis tidak valid",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "File konfigurasi atau paket tidak ditemukan",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan saat merilis",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Terjadi kesalahan jaringan saat merilis",
    },
    unauthorized: {
      title: "Perlu otorisasi",
      description: "Anda tidak berwenang menjalankan rilis",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses untuk menjalankan rilis ditolak",
    },
    conflict: {
      title: "Konflik",
      description: "Terdeteksi konflik rilis (tag mungkin sudah ada)",
    },
    unsavedChanges: {
      title: "Perubahan belum tersimpan",
      description: "Ada perubahan yang perlu di-commit terlebih dahulu",
    },
    packageNotFound:
      "Paket '{{targetPackage}}' tidak ditemukan dalam konfigurasi",
    gitOperationFailed: "Operasi Git gagal: {{error}}",
    gitAddFailed: "Git add gagal: {{error}}",
    gitTagFailed: "Gagal membuat tag Git '{{tag}}': {{error}}",
    gitPushFailed: "Git push ke '{{remote}}' gagal: {{error}}",
    gitPushTagFailed: "Git push tag '{{tag}}' ke '{{remote}}' gagal: {{error}}",
  },
  success: {
    title: "Rilis selesai",
    description: "Proses rilis berhasil diselesaikan",
  },
  config: {
    fileNotFound: "File konfigurasi tidak ditemukan: {{path}}",
    invalidFormat:
      "Format konfigurasi tidak valid. Pastikan konfigurasi memakai ekspor default berupa objek dengan array 'packages'. Lihat dokumentasi untuk detailnya.",
    errorLoading: "Gagal memuat konfigurasi: {{error}}",
  },
  packageJson: {
    notFound: "package.json tidak ditemukan: {{path}}",
    invalidFormat: "Format package.json tidak valid: {{path}}",
    errorReading: "Gagal membaca package.json: {{error}}",
    errorUpdatingDeps:
      "Gagal memperbarui dependensi untuk {{directory}}: {{error}}",
    errorUpdatingVersion:
      "Gagal memperbarui versi paket untuk {{directory}}: {{error}}",
  },
  scripts: {
    invalidPackageJson: "Format package.json di {{path}} tidak valid",
    testsFailed: "Pengujian gagal di {{path}}: {{error}}",
    lintFailed: "Lint gagal di {{path}}: {{output}}",
    typecheckFailed: "Pemeriksaan tipe gagal di {{path}}: {{error}}",
    buildFailed: "Build gagal di {{path}}: {{error}}",
    packageJsonNotFound: "package.json tidak ditemukan di {{path}}",
  },
  snyk: {
    cliNotFound: "Snyk CLI tidak ditemukan. Pasang dengan: npm install -g snyk",
    testFailed:
      "Pemindaian kerentanan Snyk gagal untuk {{packageName}}: {{error}}",
    tokenRequired: "{{packageName}} memerlukan variabel lingkungan SNYK_TOKEN",
    orgKeyRequired:
      "{{packageName}} memerlukan variabel lingkungan SNYK_ORG_KEY",
    monitorFailed: "Pemantauan Snyk gagal untuk {{packageName}}: {{error}}",
  },
  git: {
    tagCreated: "Tag Git '{{tag}}' berhasil dibuat",
    tagExists: "Tag Git '{{tag}}' sudah ada",
    pushSuccess: "Perubahan berhasil dikirim ke repositori jarak jauh",
    noCommits: "Belum ada commit baru sejak tag '{{lastTag}}'",
    uncommittedChanges: "Ada perubahan yang belum di-commit",
    notOnMain:
      "Tidak berada di branch '{{main}}' (branch saat ini: {{currentBranch}})",
    commitFailed: "Gagal membuat commit",
    tagFailed: "Gagal membuat tag",
    pushFailed: "Gagal mengirim perubahan ke repositori jarak jauh",
  },
  version: {
    bumped: "Versi naik dari {{from}} ke {{to}} ({{increment}})",
    fileUpdated: "Versi di {{file}} diperbarui ke {{newVersion}}",
    invalidFormat: "Format versi tidak valid: {{version}}",
  },
  ci: {
    commandRunning:
      "Menjalankan perintah rilis CI untuk {{package}}: {{command}}",
    commandSuccess: "Perintah rilis CI selesai untuk {{package}}",
    commandFailed: "Perintah rilis CI gagal untuk {{package}}: {{error}}",
    commandRequired:
      "Mode CI memerlukan konfigurasi ciReleaseCommand untuk {{package}}",
    envVarMissing:
      "Variabel lingkungan wajib '{{variable}}' belum diatur untuk {{package}}",
  },
  zip: {
    starting: "Mengemas folder sebagai ZIP...",
    complete: "{{input}} berhasil dikemas ke {{output}} ({{bytes}} byte)",
    failed: "Gagal mengemas {{input}} sebagai ZIP: {{error}}",
    noFolders:
      "Konfigurasi tidak mencantumkan folder untuk dikemas sebagai ZIP",
    inputNotFound: "Folder masukan {{input}} tidak ada",
  },
  dryRun: {
    prefix: "[SIMULASI]",
    wouldExecute: "Yang akan dijalankan: {{action}}",
  },
  release: {
    starting: "Memulai proses rilis...",
    ciMode: "Menjalankan rilis dalam mode CI...",
    localMode: "Menjalankan rilis dalam mode lokal...",
    forceUpdate: "Memaksa pembaruan dependensi...",
    complete: "Proses rilis selesai",
    failed: "Proses rilis gagal",
    processingPackage: "Memproses paket: {{name}}",
    packageSkipped: "Paket '{{name}}' dilewati: {{reason}}",
    packageComplete: "Pemrosesan paket '{{name}}' selesai",
    packageFailed: "Pemrosesan paket '{{name}}' gagal: {{error}}",
    firstRelease: "Belum ada tag sebelumnya. Ini akan menjadi rilis pertama.",
  },
  qualityChecks: {
    linting: "Menjalankan lint untuk {{package}}...",
    lintPassed: "{{package}} lolos lint",
    lintFailed: "Lint gagal untuk {{package}}",
    typeChecking: "Memeriksa tipe pada {{package}}...",
    typeCheckPassed: "{{package}} lolos pemeriksaan tipe",
    typeCheckFailed: "Pemeriksaan tipe gagal untuk {{package}}",
    building: "Menjalankan build {{package}}...",
    buildPassed: "Build berhasil untuk {{package}}",
    buildFailed: "Build gagal untuk {{package}}",
    testing: "Menjalankan pengujian untuk {{package}}...",
    testsPassed: "{{package}} lolos pengujian",
    testsFailed: "Pengujian gagal untuk {{package}}",
    snykTesting: "Menjalankan pemindaian Snyk untuk {{package}}...",
    snykTestPassed: "{{package}} lolos pemindaian Snyk",
    snykTestFailed: "Pemindaian Snyk gagal untuk {{package}}",
    snykMonitoring: "Menjalankan pemantauan Snyk untuk {{package}}...",
    snykMonitorPassed: "Pemantauan Snyk selesai untuk {{package}}",
    snykMonitorFailed: "Pemantauan Snyk gagal untuk {{package}}",
  },
  dependencies: {
    updating: "Memperbarui dependensi untuk {{directory}}...",
    updated: "Dependensi {{directory}} sudah diperbarui",
    failed: "Gagal memperbarui dependensi untuk {{directory}}: {{error}}",
    skipped: "Melewati pembaruan dependensi untuk {{directory}}",
    dedupeFailed:
      "Gagal menghapus duplikat dependensi untuk {{directory}}: {{error}}",
  },
  security: {
    auditFailed: "Audit keamanan gagal untuk {{directory}}: {{error}}",
  },
  hooks: {
    running: "Menjalankan hook {{hook}} untuk {{package}}...",
    completed: "Hook {{hook}} selesai untuk {{package}}",
    failed: "Perintah hook '{{command}}' gagal: {{error}}",
    skipped: "Melewati hook {{hook}} (continueOnError)",
  },
  npm: {
    publishing: "Mempublikasikan {{package}} ke npm...",
    published: "{{package}}@{{version}} berhasil dipublikasikan ke npm",
    publishFailed: "Gagal mempublikasikan {{package}} ke npm: {{error}}",
    registry: "Memakai registry npm: {{registry}}",
    dryRun: "[SIMULASI] Akan mempublikasikan {{package}}@{{version}} ke npm",
  },
  changelog: {
    generating: "Membuat changelog untuk {{package}}...",
    generated: "Changelog {{package}} selesai dibuat",
    failed: "Gagal membuat changelog untuk {{directory}}: {{error}}",
    noChanges: "Tidak ada perubahan untuk ditambahkan ke changelog {{package}}",
  },
  branch: {
    checking: "Memeriksa status branch...",
    notAllowed:
      "Rilis dari branch '{{branch}}' tidak diizinkan (branch utama: {{main}})",
    isProtected: "Branch '{{branch}}' dilindungi",
  },
  gitRelease: {
    creating: "Membuat rilis GitHub untuk {{tag}}...",
    created: "Rilis GitHub berhasil dibuat: {{url}}",
    failed: "Gagal membuat rilis GitHub: {{error}}",
    ghNotFound: "GitHub CLI (gh) tidak ditemukan. Rilis GitHub dilewati.",
    notGitHub: "Rilis GitHub hanya tersedia untuk repositori GitHub",
  },
  validation: {
    branchNotAllowed: "Rilis dari branch '{{branch}}' tidak diizinkan",
    dirtyWorkingDir: "Ada perubahan yang belum di-commit di direktori kerja",
    passed: "Semua pemeriksaan validasi lolos",
  },
  summary: {
    header: "Ringkasan rilis",
    successCount: "{{count}} paket berhasil dirilis",
    skipCount: "{{count}} paket dilewati",
    failCount: "{{count}} paket gagal dirilis",
  },
  jsr: {
    publishing: "Mempublikasikan {{package}} ke JSR...",
    published: "{{package}} berhasil dipublikasikan ke JSR",
    failed: "Gagal mempublikasikan {{package}} ke JSR: {{error}}",
  },
  gitlab: {
    creating: "Membuat rilis GitLab untuk {{tag}}...",
    created: "Rilis GitLab berhasil dibuat: {{url}}",
    failed: "Gagal membuat rilis GitLab: {{error}}",
    glabNotFound: "GitLab CLI (glab) tidak ditemukan. Rilis GitLab dilewati.",
  },
  lockfile: {
    checking: "Memeriksa integritas lockfile...",
    valid: "Lockfile valid",
    invalid: "Pemeriksaan integritas lockfile gagal: {{error}}",
    missing: "Lockfile tidak ditemukan (seharusnya: {{expected}})",
  },
  notifications: {
    sending: "Mengirim notifikasi...",
    sent: "Notifikasi berhasil dikirim",
    failed: "Gagal mengirim notifikasi: {{error}}",
    disabled: "Notifikasi nonaktif",
  },
  retry: {
    attempt: "Mencoba lagi {{operation}} ({{attempt}} dari {{maxAttempts}})",
    failed: "Semua percobaan ulang untuk {{operation}} gagal",
    success: "Operasi {{operation}} berhasil setelah dicoba ulang",
  },
  rollback: {
    starting: "Memulai rollback...",
    complete: "Rollback berhasil",
    failed: "Rollback gagal: {{error}}",
    git: "Membatalkan perubahan Git...",
    version: "Memulihkan versi sebelumnya...",
  },
  timings: {
    report: "Rincian durasi",
    validation: "Validasi",
    install: "Instalasi",
    clean: "Pembersihan",
    lint: "Lint",
    typecheck: "Pemeriksaan tipe",
    build: "Build",
    test: "Pengujian",
    publish: "Publikasi",
    changelog: "Changelog",
    gitOperations: "Operasi Git",
  },
  widget: {
    runRelease: "Jalankan rilis",
    runAgain: "Jalankan lagi",
    complete: "Rilis selesai",
    failed: "Rilis gagal",
    published: "Dipublikasikan",
    errors: "Kesalahan",
    bullet: "•",
    warning: "⚠",
  },
};
