import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Karyawan",
  tags: {
    hr: "SDM",
    employee: "karyawan",
    department: "departemen",
    timeOff: "cuti",
  },
  enums: {
    workWeekday: {
      monday: "Senin",
      tuesday: "Selasa",
      wednesday: "Rabu",
      thursday: "Kamis",
      friday: "Jumat",
      saturday: "Sabtu",
      sunday: "Minggu",
    },
    employmentType: {
      fullTime: "Penuh waktu",
      partTime: "Paruh waktu",
      contractor: "Kontraktor",
      intern: "Magang",
    },
    timeOffUnit: {
      days: "Hari",
      hours: "Jam",
    },
    timeOffStatus: {
      draft: "Draf",
      submitted: "Menunggu persetujuan",
      approved: "Disetujui",
      refused: "Ditolak",
      cancelled: "Dibatalkan",
    },
    statusFilter: {
      active: "Aktif",
      archived: "Diarsipkan",
      all: "Semua",
    },
    requestScope: {
      all: "Semua pengajuan",
      mine: "Pengajuan saya",
      toApprove: "Perlu disetujui",
    },
    teamDay: {
      there: "Masuk",
      away: "Tidak masuk",
      trip: "Perjalanan dinas",
      requested: "Mengajukan cuti",
      holiday: "Libur nasional",
      free: "Tidak dijadwalkan",
    },
  },
  defaultTypes: {
    paidLeave: "Cuti tahunan",
    sickLeave: "Cuti sakit",
    unpaidLeave: "Cuti tanpa gaji",
  },
  fields: {
    workWeek: {
      label: "Hari kerja rutin",
      description:
        "Pilih hari kerja rutin karyawan. Jika semua pilihan dikosongkan, hanya sif dengan tanggal yang dihitung.",
    },
    extraWorkDays: {
      label: "Sif tambahan",
      description: "Tambahkan tanggal kerja di luar jadwal mingguan.",
    },
    daysOff: {
      label: "Hari libur terjadwal",
      description:
        "Tambahkan tanggal libur karyawan, termasuk hari libur nasional saat ia tidak bekerja.",
    },
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan pemilik data ini.",
    },
    search: {
      label: "Cari",
      description: "Nama, nomor, jabatan, atau email.",
      placeholder: "Cari",
    },
    statusFilter: {
      label: "Status",
      description: "Tampilkan data aktif, diarsipkan, atau semua.",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman, mulai dari 1.",
    },
    pageSize: {
      label: "Per halaman",
      description: "Baris per halaman (maks. 200).",
    },
    name: {
      label: "Nama",
      description: "Nama lengkap sesuai kontrak dan slip gaji.",
      placeholder: "Siti Rahayu",
    },
    employeeNumber: {
      label: "NIK karyawan",
      description: "Nomor induk karyawan internal. Unik per perusahaan.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Jabatan",
      description: "Pekerjaan orang ini, misalnya Kepala gudang.",
      placeholder: "Kepala gudang",
    },
    workEmail: {
      label: "Email kantor",
      description:
        "Alamat yang dipakai rekan kerja untuk menghubungi orang ini.",
      placeholder: "nama@example.com",
    },
    workPhone: {
      label: "Telepon kantor",
      description: "Nomor langsung atau ponsel kantor.",
      placeholder: "+62 812 3456 7890",
    },
    departmentId: {
      label: "Departemen",
      description: "Departemen tempat orang ini bekerja.",
    },
    departmentFilter: {
      description: "Hanya orang di departemen ini.",
    },
    managerId: {
      label: "Atasan",
      description:
        "Kepada siapa orang ini melapor. Atasan yang menyetujui cutinya.",
    },
    employmentType: {
      label: "Status kerja",
      description: "Penuh waktu, paruh waktu, kontraktor, atau magang.",
    },
    employmentTypeFilter: {
      description: "Hanya status kerja ini.",
    },
    weeklyHours: {
      label: "Jam per minggu",
      description: "Jam kerja per minggu sesuai kontrak.",
      placeholder: "40",
    },
    startDate: {
      label: "Tanggal mulai",
    },
    endDate: {
      label: "Tanggal selesai",
    },
    employeeStartDate: {
      description: "Hari kerja pertama.",
    },
    employeeEndDate: {
      description: "Hari kerja terakhir, jika sudah diketahui.",
    },
    archiveEndDate: {
      description: "Hari kerja terakhir. Kosong berarti hari ini.",
    },
    country: {
      label: "Negara tempat kerja",
      description: "Pilih negara tempat karyawan bekerja.",
      placeholder: "Pilih negara",
    },
    loginEmail: {
      label: "Akses akun",
      description:
        "Email anggota perusahaan. Dengan login, orang ini bisa mengajukan cuti sendiri.",
      placeholder: "nama@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Rekening bank untuk penggantian biaya.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "Biaya per jam",
      description:
        "Biaya per jam dalam mata uang perusahaan, dipakai untuk menilai timesheet.",
      placeholder: "32.50",
    },
    notes: {
      label: "Catatan pribadi",
      description: "Hanya terlihat oleh pemilik, admin, dan akuntan.",
      placeholder: "Detail kontrak, kesepakatan",
    },
    isActive: {
      label: "Aktif",
    },
    code: {
      label: "Kode",
    },
    departmentName: {
      description: "Nama departemen, misalnya Gudang.",
      placeholder: "Gudang",
    },
    departmentCode: {
      description: "Kode singkat untuk laporan. Unik per perusahaan.",
      placeholder: "GDG",
    },
    parentId: {
      label: "Departemen induk",
      description: "Departemen yang membawahi departemen ini.",
    },
    managerEmployeeId: {
      label: "Kepala departemen",
      description: "Karyawan yang memimpin departemen ini.",
    },
    createDimension: {
      label: "Laporkan biaya per departemen",
      description:
        "Membuat dimensi departemen yang sama di akuntansi, agar biaya dan pengeluaran bisa dibukukan ke sana.",
    },
    typeName: {
      description: "Nama yang dilihat karyawan, misalnya Hari pelatihan.",
      placeholder: "Hari pelatihan",
    },
    typeCode: {
      description: "Kode tetap untuk ekspor, misalnya PELATIHAN.",
      placeholder: "PELATIHAN",
    },
    typeActive: {
      description: "Jenis yang diarsipkan tidak bisa diajukan lagi.",
    },
    unit: {
      label: "Satuan",
      description: "Dihitung dalam hari atau jam.",
    },
    isPaid: {
      label: "Dibayar",
      description: "Karyawan tetap menerima gaji selama cuti ini.",
    },
    requiresApproval: {
      label: "Perlu persetujuan",
      description:
        "Atasan menyetujui setiap pengajuan. Nonaktif: pengajuan langsung disetujui begitu dikirim.",
    },
    requiresAllocation: {
      label: "Perlu jatah",
      description:
        "Setiap orang hanya bisa memakai jatah tahun itu. Nonaktif: tanpa batas, misalnya cuti sakit.",
    },
    sortOrder: {
      label: "Urutan",
      description: "Angka lebih kecil tampil lebih dulu.",
    },
    employeeId: {
      label: "Karyawan",
      description: "Karyawan yang bersangkutan.",
    },
    employeeFilter: {
      description: "Hanya karyawan ini.",
    },
    typeId: {
      label: "Jenis cuti",
      description: "Cuti tahunan, cuti sakit, atau jenis lain.",
    },
    typeFilter: {
      description: "Hanya jenis ini.",
    },
    year: {
      label: "Tahun",
      description: "Tahun kalender untuk jatah ini.",
    },
    yearFilter: {
      description: "Hanya tahun kalender ini.",
    },
    balanceYear: {
      description: "Tahun kalender. Kosong berarti tahun ini.",
    },
    amount: {
      label: "Jumlah",
    },
    allocationAmount: {
      description:
        "Jumlah hari atau jam. Angka minus mengoreksi entri sebelumnya.",
    },
    note: {
      label: "Catatan",
      description: "Alasannya, misalnya sisa cuti tahun lalu.",
      placeholder: "Sisa cuti tahun lalu",
    },
    requestEmployee: {
      description: "Siapa yang cuti. Tanpa hak admin: Anda sendiri.",
    },
    requestStart: {
      description: "Hari pertama cuti.",
    },
    requestEnd: {
      description: "Hari terakhir cuti. Kosongkan jika cuti hanya satu hari.",
    },
    hours: {
      label: "Jam",
      description: "Jam cuti, untuk jenis yang dihitung per jam.",
    },
    reason: {
      label: "Alasan",
      description: "Opsional. Terlihat oleh pemberi persetujuan.",
      placeholder: "Liburan keluarga",
    },
    requestId: {
      label: "Pengajuan cuti",
      description: "Pengajuan yang akan diubah.",
    },
    requestStatus: {
      label: "Status",
      description: "Draf, menunggu, disetujui, ditolak, atau dibatalkan.",
    },
    scope: {
      label: "Tampilkan",
      description:
        "Semua pengajuan, milik Anda, atau yang menunggu persetujuan Anda.",
    },
    decisionNote: {
      label: "Catatan untuk karyawan",
      description: "Ditampilkan ke karyawan bersama keputusannya.",
      placeholder: "Selamat menikmati liburan",
    },
  },
  figures: {
    title: "Angka SDM",
    description:
      "Jumlah orang per departemen dan jenis, siapa yang absen hari ini, dan permintaan mana yang menunggu keputusan.",
    range: "Periode",
    peopleByDepartment: "Orang per departemen",
    peopleByType: "Orang per jenis pekerjaan",
    absentToday: "Absen hari ini",
    absentTodayHint: "Orang dengan cuti yang disetujui untuk hari ini.",
    absentTodayList: "Siapa yang absen hari ini",
    requestsToApprove: "Cuti yang perlu disetujui",
    noDepartment: "Tanpa departemen",
    ownTeamOnly: "Hanya Anda dan orang yang Anda pimpin.",
  },
  response: {
    id: "ID",
    total: "Total",
    currentPage: "Halaman",
    pageSizeApplied: "Per halaman",
    pageCount: "Jumlah halaman",
    selectedCompanyId: "Perusahaan",
    canWrite: "Bisa mengedit",
    canSeePrivate: "Bisa lihat data pribadi",
    hasLogin: "Punya login",
    employee: "Karyawan",
    department: "Departemen",
    type: "Jenis cuti",
    allocation: "Jatah cuti",
    request: "Pengajuan cuti",
    path: "Departemen",
    depth: "Tingkat",
    employeeCount: "Jumlah karyawan",
    dimensionId: "Dimensi akuntansi",
    directReports: "Bawahan langsung",
    daysTakenThisYear: "Hari yang disetujui tahun ini",
    allocated: "Jatah",
    taken: "Disetujui",
    pending: "Menunggu",
    remaining: "Sisa",
    carriedIn: "Dipindahkan dari tahun lalu",
    carriedOut: "Dipindahkan ke tahun depan",
    lastYearLeft: "Sisa dari tahun sebelumnya",
    canSubmit: "Bisa mengajukan",
    canDecide: "Bisa memutuskan",
    canCancel: "Bisa membatalkan",
    why: "Asal angkanya",
    left: "Sisa cuti",
    allowanceEntered: "Jatah sudah diisi",
  },
  errors: {
    workCalendarOverlap:
      "Tanggal yang sama tidak bisa menjadi hari kerja sekaligus hari libur. Hapus dari salah satu daftar.",
    validation: {
      title: "Periksa isian",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Masuk untuk mengelola karyawan.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Data ini tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kesalahan server",
      description: "Ada yang gagal di sisi kami. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description: "Data sudah berubah atau bentrok dengan data lain.",
    },
    nameRequired: "Isi nama.",
    invalidIban: "{{value}} bukan IBAN yang valid.",
    invalidDates: "Tanggal selesai lebih awal dari tanggal mulai.",
    unknownDepartment: "Pilih departemen dari perusahaan ini.",
    unknownManager: "Pilih karyawan dari perusahaan ini.",
    unknownType: "Pilih jenis cuti dari perusahaan ini.",
    managerCycle:
      "Tidak ada yang bisa melapor ke dirinya sendiri atau ke bawahannya.",
    departmentCycle:
      "Departemen tidak bisa berada di dalam dirinya sendiri atau sub-departemennya.",
    duplicateNumber: "NIK karyawan {{number}} sudah dipakai {{name}}.",
    duplicateCode: "Kode {{code}} sudah dipakai.",
    notAMember:
      "{{email}} bukan anggota perusahaan ini. Undang dulu, lalu hubungkan loginnya.",
    loginLinked: "Login ini sudah milik {{name}}.",
    managesOthers:
      "{{name}} masih menjadi atasan {{names}}. Tetapkan atasan baru untuk mereka dulu.",
    departmentInUse:
      "{{name}} masih punya {{employees}} karyawan aktif dan {{children}} sub-departemen aktif. Pindahkan dulu.",
    employeeInactive: "Karyawan ini sudah diarsipkan.",
    hoursExceedSpan:
      "{{hours}} jam tidak muat dalam {{days}} hari. Isi paling banyak 24 jam per hari.",
    crossYear:
      "Pisahkan cuti ini di akhir tahun: satu pengajuan sampai 31 Desember {{year}}, satu lagi mulai 1 Januari. Setiap tahun memotong saldonya sendiri.",
    unitInUse:
      "Jenis ini sudah punya jatah atau pengajuan, jadi satuannya tidak bisa diubah. Buat jenis baru.",
    typeInactive: "Jenis cuti ini sudah diarsipkan.",
    hoursRequired: "Isi jumlah jam: jenis ini dihitung per jam.",
    noWorkingDays:
      "Karyawan ini tidak memiliki jadwal kerja pada rentang tanggal tersebut.",
    zeroAmount: "Isi jumlah selain 0.",
    overlap: "{{name}} sudah cuti dari {{start}} sampai {{end}}.",
    overBalance:
      "Sisa {{type}} untuk {{year}} hanya {{remaining}}. Pengajuan ini butuh {{amount}}.",
    notSelfService:
      "Anda hanya bisa mengajukan dan mengubah cuti sendiri. Admin mengelola cuti semua orang.",
    selfApproval: "Anda tidak bisa menyetujui atau menolak cuti sendiri.",
    notApprover:
      "Hanya atasan karyawan atau admin perusahaan yang bisa memutuskan pengajuan ini.",
    wrongStatus:
      "Pengajuan ini berstatus {{status}}. Langkah itu tidak bisa dilakukan sekarang.",
  },
  employeeCreate: {
    title: "Karyawan baru",
    titleShort: "Karyawan baru",
    description:
      "Tambahkan orang yang bekerja di perusahaan. Login tidak wajib.",
    success: {
      title: "Karyawan ditambahkan",
      description: "Karyawan sudah masuk daftar.",
    },
  },
  employeeList: {
    title: "Karyawan",
    titleShort: "Karyawan",
    description: "Semua orang yang bekerja di perusahaan, per departemen.",
    success: {
      title: "Karyawan dimuat",
      description: "Daftar karyawan sudah terbaru.",
    },
  },
  employeeGet: {
    title: "Karyawan",
    titleShort: "Karyawan",
    description:
      "Satu karyawan dengan departemen, atasan, bawahan langsung, dan sisa cuti tahun ini.",
    success: {
      title: "Karyawan dimuat",
      description: "Data karyawan sudah terbaru.",
    },
  },
  employeeUpdate: {
    title: "Edit karyawan",
    titleShort: "Ubah",
    description: "Ubah jabatan, departemen, atasan, login, atau data pribadi.",
    success: {
      title: "Karyawan disimpan",
      description: "Perubahan sudah disimpan.",
    },
  },
  employeeArchive: {
    title: "Arsipkan karyawan",
    titleShort: "Arsipkan",
    description: "Tandai karyawan yang sudah keluar. Riwayatnya tetap ada.",
    success: {
      title: "Karyawan diarsipkan",
      description: "Karyawan tidak lagi tampil di daftar aktif.",
    },
    widget: {
      consequence:
        "Orang ini keluar dari daftar karyawan dan tidak bisa mengajukan cuti lagi. Pengajuan dan jatah lama tetap ada.",
    },
  },
  departmentCreate: {
    title: "Departemen baru",
    titleShort: "Departemen baru",
    description: "Tambahkan departemen, bisa juga di dalam departemen lain.",
    success: {
      title: "Departemen ditambahkan",
      description: "Sekarang Anda bisa memasukkan karyawan ke sana.",
    },
  },
  departmentList: {
    title: "Departemen",
    titleShort: "Departemen",
    description:
      "Struktur perusahaan, lengkap dengan kepala dan jumlah karyawan.",
    success: {
      title: "Departemen dimuat",
      description: "Struktur departemen sudah terbaru.",
    },
  },
  departmentUpdate: {
    title: "Edit departemen",
    titleShort: "Ubah",
    description: "Ganti nama, pindahkan, atau ganti kepala departemen.",
    success: {
      title: "Departemen disimpan",
      description: "Perubahan sudah disimpan.",
    },
  },
  departmentArchive: {
    title: "Arsipkan departemen",
    titleShort: "Arsipkan",
    description: "Tutup departemen yang sudah tidak ada karyawannya.",
    success: {
      title: "Departemen diarsipkan",
      description: "Departemen tidak lagi tampil di struktur aktif.",
    },
    widget: {
      consequence:
        "Hanya bisa jika tidak ada lagi karyawan aktif maupun sub-departemen aktif di dalamnya.",
    },
  },
  typeCreate: {
    title: "Jenis cuti baru",
    titleShort: "Jenis baru",
    description:
      "Tambahkan jenis cuti, misalnya hari pelatihan atau cuti melahirkan.",
    success: {
      title: "Jenis cuti ditambahkan",
      description: "Karyawan sudah bisa mengajukannya.",
    },
  },
  typeList: {
    title: "Jenis cuti",
    titleShort: "Jenis cuti",
    description:
      "Jenis cuti yang tersedia di perusahaan Anda beserta aturannya.",
    success: {
      title: "Jenis cuti dimuat",
      description: "Daftar sudah terbaru.",
    },
  },
  typeUpdate: {
    title: "Edit jenis cuti",
    titleShort: "Ubah",
    description: "Ganti nama jenis, ubah aturannya, atau arsipkan.",
    success: {
      title: "Jenis cuti disimpan",
      description: "Perubahan berlaku untuk pengajuan baru.",
    },
  },
  allocationCreate: {
    title: "Isi jatah cuti",
    titleShort: "Isi jatah",
    description: "Berapa hari atau jam yang bisa diambil dalam setahun.",
    carry: {
      done: "{{amount}} dari {{year}} kini dihitung di {{next}}",
      from: "Tahun asal hari cuti",
      title: "Pindahkan sisa cuti {{year}}",
      help: "Hari-hari itu keluar dari {{year}} dan dihitung di {{next}}. Tidak ada yang dihitung dua kali.",
      note: "Dipindahkan dari {{year}} ke {{next}}",
    },
    success: {
      title: "Jatah tersimpan",
      description: "Harinya sudah bisa dipakai.",
    },
  },
  allocationList: {
    title: "Jatah cuti per tahun",
    titleShort: "Jatah",
    description:
      "Jatah hari atau jam tiap orang dalam setahun. Yang masih tersisa ada di Sisa cuti.",
    success: {
      title: "Jatah dimuat",
      description: "Daftar sudah terbaru.",
    },
  },
  requestCreate: {
    title: "Ajukan cuti",
    titleShort: "Ajukan cuti",
    description:
      "Pilih jenis dan tanggal. Pengajuan dikirim di langkah berikutnya.",
    success: {
      title: "Draf disimpan",
      description: "Kirim agar atasan menerimanya.",
    },
  },
  requestList: {
    title: "Cuti",
    titleShort: "Cuti",
    description: "Pengajuan per status dan di kalender.",
    success: {
      title: "Cuti dimuat",
      description: "Daftar sudah terbaru.",
    },
  },
  requestSubmit: {
    title: "Kirim pengajuan",
    titleShort: "Kirim",
    description: "Kirim draf ke atasan.",
    success: {
      title: "Pengajuan terkirim",
      description:
        "Selanjutnya atasan yang memutuskan. Jenis tanpa persetujuan langsung disetujui.",
    },
    widget: {
      consequence:
        "Hari-harinya dihitung sebagai menunggu dan mengurangi sisa cuti sampai atasan memutuskan.",
    },
  },
  requestApprove: {
    title: "Setujui pengajuan",
    titleShort: "Setujui",
    description: "Berikan cutinya.",
    success: {
      title: "Pengajuan disetujui",
      description: "Harinya dipotong dari jatah.",
    },
    widget: {
      approvedFor: "Pengajuan {{name}} disetujui.",
      leftAfter: "Sisa setelah itu",
      alsoAway: "Juga tidak masuk pada hari itu",
      nobodyAway: "Tidak ada",
      consequence: "Cuti menjadi pasti dan harinya dipotong dari jatah.",
    },
  },
  requestRefuse: {
    title: "Tolak pengajuan",
    titleShort: "Tolak",
    description: "Tolak pengajuan dengan alasan singkat.",
    success: {
      title: "Pengajuan ditolak",
      description: "Hari-harinya kembali ke sisa cuti.",
    },
    widget: {
      consequence:
        "Karyawan melihat catatan Anda. Hari-harinya kembali ke sisa cuti.",
    },
  },
  requestCancel: {
    title: "Batalkan pengajuan",
    titleShort: "Batalkan",
    description: "Tarik pengajuan, bahkan yang sudah disetujui.",
    success: {
      title: "Pengajuan dibatalkan",
      description: "Hari-harinya kembali ke sisa cuti.",
    },
    widget: {
      consequence:
        "Hari yang menunggu atau sudah disetujui kembali ke sisa cuti.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} dari {{year}}",
    search: "Cari nama karyawan",
    grants: "Lihat jatah",
    title: "Sisa cuti",
    titleShort: "Sisa cuti",
    description: "Sisa cuti setiap orang dan asal angkanya.",
    success: {
      title: "Dimuat",
      description: "Sisa cuti sudah terbaru.",
    },
    why: {
      allowance: "jatah {{amount}}",
      carriedIn: "{{amount}} dipindahkan dari {{year}}",
      carriedOut: "{{amount}} dipindahkan ke {{year}}",
      approved: "disetujui {{amount}} ({{dates}})",
      waiting: "menunggu persetujuan {{amount}} ({{dates}})",
      more: "{{count}} lagi",
      noAllowance: "Jatah {{year}} belum diisi.",
      lastYear: "sisa {{amount}} dari {{year}}, belum dipindahkan",
      nothing: "Belum ada catatan.",
    },
    takeOver: "Pindahkan sisa {{amount}} dari {{year}}",
    left: "{{type}} {{year}}: sisa {{remaining}}",
    sentence: "{{type}} {{year}}: sekarang sisa {{remaining}} ({{why}}).",
    after: "Setelah ini: {{amount}}.",
    requests: "Lihat cuti",
    leftIn: "Sisa {{year}}",
    approvedIn: "Hari disetujui {{year}}",
    notEntered: "Belum diisi",
  },
  workflow: {
    upcoming: "Cuti mendatang",
    nextWeek: "Minggu depan",
    recordTimeOff: "Catat hari libur",
    recordNow:
      "Hari libur dicatat langsung atau diajukan untuk persetujuan bila perlu.",
    recorded: "Hari libur tercatat",
    recordedMessage: "Tanggalnya sudah disetujui. Tidak ada langkah lagi.",
    submitted: "Diajukan untuk persetujuan",
    submittedMessage:
      "Tanggalnya akan dikonfirmasi setelah pengajuan disetujui.",
    allowanceAdded: "Jatah {{year}} bertambah {{amount}}.",
    grantAndRecord: "Tambah jatah {{amount}} dan catat cuti",
    grantDays: "Isi jatah",
    employeeReady:
      "{{name}} sudah ada di daftar karyawan. Sekarang Anda bisa mencatat hari liburnya.",
    saveEmployee: "Simpan karyawan",
  },
  widget: {
    back: "Kembali",
    save: "Simpan",
    saveDraft: "Simpan draf",
    edit: "Ubah",
    archive: "Arsipkan",
    submit: "Kirim",
    approve: "Setujui",
    refuse: "Tolak",
    cancelRequest: "Batalkan pengajuan",
    retry: "Coba lagi",
    loading: "Memuat",
    yes: "Ya",
    no: "Tidak",
    active: "Aktif",
    archived: "Diarsipkan",
    count: "{{shown}} dari {{total}}",
    newEmployee: "Karyawan baru",
    newDepartment: "Departemen baru",
    newType: "Jenis baru",
    newAllocation: "Isi jatah",
    newRequest: "Ajukan cuti",
    openEmployee: "Buka karyawan",
    allDepartments: "Semua departemen",
    allTypes: "Semua jenis",
    allRequests: "Semua pengajuan",
    requestTimeOff: "Ajukan cuti",
    sectionIdentity: "Data diri",
    sectionWorkCalendar: "Jadwal kerja",
    addCalendarDate: "Tambahkan tanggal ke {{label}}",
    removeCalendarDate: "Hapus {{date}}",
    datedShiftsOnly: "Hanya sif dengan tanggal",
    sectionWork: "Pekerjaan",
    sectionPrivate: "Pribadi",
    sectionMore: "Detail lainnya",
    sectionPay: "Rekening bank, biaya, dan catatan (pribadi)",
    sectionTimeOff: "Cuti {{year}}",
    noLogin: "Tanpa login",
    remainingOf: "Sisa {{remaining}} dari {{allocated}}",
    unlimited: "Tanpa batas",
    headcount: "{{count}} orang",
    period: "Periode",
    holidaysHint:
      "Hanya hari kerja yang dihitung. Libur nasional tidak mengurangi cuti.",
    noCompany: "Anda belum menjadi anggota perusahaan mana pun.",
    emptyEmployees: "Belum ada karyawan",
    emptyEmployeesHint:
      "Tambahkan orang yang bekerja untuk Anda, dengan atau tanpa login.",
    emptyDepartments: "Belum ada departemen",
    emptyDepartmentsHint:
      "Tambahkan departemen untuk mengelompokkan karyawan dan biaya.",
    emptyTypes: "Belum ada jenis cuti",
    emptyAllocations: "Belum ada jatah cuti",
    emptyAllocationsHint: "Tentukan jatah cuti karyawan untuk satu tahun.",
    emptyRequests: "Belum ada pengajuan cuti",
    nothingToApprove: "Tidak ada yang menunggu persetujuan Anda",
    emptyBalances: "Belum ada karyawan",
  },
  holidays: {
    counted: "Ini memakai {{amount}}.",
    free: "{{days}}: libur nasional, tidak dihitung.",
    regionUnknown:
      "Libur daerah baru dihitung jika daerahnya tercantum di alamat perusahaan.",
    national:
      "Hanya libur nasional yang tersedia. Masukkan libur daerah sebagai hari libur di jadwal kerja.",
    missing:
      "Belum ada kalender libur untuk negara ini. Masukkan sebagai hari libur di jadwal kerja.",
  },
  team: {
    title: "Siapa yang masuk?",
    description: "Pilih hari dan lihat siapa yang masuk dan siapa yang cuti.",
    success: {
      title: "Dimuat",
      description: "Minggu ini sudah terbaru.",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "{{there}} dari {{total}} masuk",
    awayCount: "{{count}} cuti",
    tripCount: "{{count}} perjalanan dinas",
    askedCount: "{{count}} mengajukan cuti, belum diputuskan",
    asked: "Diajukan, belum diputuskan ({{count}})",
    decide: "Putuskan pengajuan",
    holiday: "{{day}} adalah libur nasional",
    nobodyWorks: "{{day}}: tidak ada yang dijadwalkan",
    day: {
      label: "Hari",
      description: "Hari yang ingin dicek. Kosong: hari ini.",
    },
    week: "Seminggu penuh",
    previousWeek: "Minggu sebelumnya",
    nextWeek: "Minggu berikutnya",
    today: "Hari ini",
    away: "Tidak masuk ({{count}})",
    there: "Masuk ({{count}})",
    off: "Tidak bekerja hari itu ({{count}})",
    trip: "Perjalanan dinas ({{count}})",
    awayUntil: "{{type}} sampai {{date}}",
    tripUntil: "Perjalanan dinas: {{place}}, sampai {{date}}",
    askedUntil: "Mengajukan {{type}} sampai {{date}}",
    allThere: "{{day}}: semua masuk ({{total}})",
  },
};
