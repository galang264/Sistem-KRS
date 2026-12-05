
const express = require('express');
const router = express.Router();

const {
    isAuthenticated,
    authorizeRole
} = require('../middleware/auth');

const mahasiswaController = require('../controllers/mahasiswaController');

// Semua route hanya bisa diakses Admin yang sudah login
router.use(isAuthenticated, authorizeRole('admin'));

// Menampilkan semua mahasiswa
router.get('/', mahasiswaController.getAllMahasiswa);

// Menambahkan mahasiswa
router.post('/', mahasiswaController.createMahasiswa);

// Mengedit mahasiswa
router.put('/:id', mahasiswaController.updateMahasiswa);

// Menghapus mahasiswa
router.delete('/:id', mahasiswaController.deleteMahasiswa);

module.exports = router;
