
const express = require('express');
const router = express.Router();

const mataKuliahController = require('../controllers/mataKuliahController');
const {
    isAuthenticated,
    authorizeRole
} = require('../middleware/auth');

// ===================================
// MENGAMBIL SEMUA MATA KULIAH
// Bisa diakses Admin dan Mahasiswa
// ===================================
router.get(
    '/',
    isAuthenticated,
    authorizeRole('admin', 'mahasiswa'),
    mataKuliahController.getAllMataKuliah
);

// ===================================
// MENAMBAHKAN MATA KULIAH
// Khusus Admin
// ===================================
router.post(
    '/',
    isAuthenticated,
    authorizeRole('admin'),
    mataKuliahController.createMataKuliah
);

// ===================================
// MENGEDIT MATA KULIAH
// Khusus Admin
// ===================================
router.put(
    '/:id',
    isAuthenticated,
    authorizeRole('admin'),
    mataKuliahController.updateMataKuliah
);

// ===================================
// MENGHAPUS MATA KULIAH
// Khusus Admin
// ===================================
router.delete(
    '/:id',
    isAuthenticated,
    authorizeRole('admin'),
    mataKuliahController.deleteMataKuliah
);

module.exports = router;
