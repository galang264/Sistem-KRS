
const express = require('express');
const router = express.Router();

const krsController = require('../controllers/krsController');

const {
    isAuthenticated,
    authorizeRole
} = require('../middleware/auth');

// ===================================
// MENGAMBIL SEMUA KRS (ADMIN)
// ===================================

router.get(
    '/',
    isAuthenticated,
    authorizeRole('admin'),
    krsController.getAllKRS
);

// ===================================
// VALIDASI KRS OLEH DOSEN PA
// ===================================

// Mengambil pengajuan KRS mahasiswa bimbingan
router.get(
    '/dosen',
    isAuthenticated,
    authorizeRole('dosen'),
    krsController.getKRSdosen
);

// Menyetujui atau menolak KRS
router.patch(
    '/:id/validasi',
    isAuthenticated,
    authorizeRole('dosen'),
    krsController.validasiKRS
);

// ===================================
// DASHBOARD MAHASISWA
// ===================================

router.get(
    '/dashboard',
    isAuthenticated,
    authorizeRole('mahasiswa'),
    krsController.getDashboardMahasiswa
);

// ===================================
// RIWAYAT KRS MAHASISWA
// ===================================

router.get(
    '/saya',
    isAuthenticated,
    authorizeRole('mahasiswa'),
    krsController.getKRSsaya
);

// ===================================
// MATA KULIAH YANG SUDAH DISETUJUI
// ===================================

router.get(
    '/sudah-diambil',
    isAuthenticated,
    authorizeRole('mahasiswa'),
    krsController.getMataKuliahSudahDiambil
);

// ===================================
// MENYIMPAN KRS MAHASISWA
// ===================================

router.post(
    '/',
    isAuthenticated,
    authorizeRole('mahasiswa'),
    krsController.createKRS
);

module.exports = router;
