
const express = require('express');
const router = express.Router();

const { isAuthenticated, authorizeRole } = require('../middleware/auth');
const dosenController = require('../controllers/dosenController');

// ======================================
// ROUTE KHUSUS DOSEN
// ======================================

// Mengambil mahasiswa bimbingan dosen yang login
router.get(
    '/bimbingan',
    isAuthenticated,
    authorizeRole('dosen'),
    dosenController.getMahasiswaBimbingan
);

// ======================================
// ROUTE KHUSUS ADMIN
// ======================================

router.use(isAuthenticated, authorizeRole('admin'));

// Mengambil seluruh data dosen
router.get('/', dosenController.getAllDosen);

// Menambahkan dosen
router.post('/', dosenController.createDosen);

// Mengubah data dosen
router.put('/:id', dosenController.updateDosen);

// Menghapus data dosen
router.delete('/:id', dosenController.deleteDosen);

module.exports = router;
