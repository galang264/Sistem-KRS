
const express = require('express');
const path = require('path');

const router = express.Router();

const {
    isAuthenticated,
    authorizeRole
} = require('../middleware/auth');

// ===================================
// DASHBOARD ADMIN
// ===================================

router.get(
    '/admin',
    isAuthenticated,
    authorizeRole('admin'),
    (req, res) => {
        res.sendFile(
            path.join(__dirname, '../views/dashboard-admin.html')
        );
    }
);

// ===================================
// HALAMAN DATA MAHASISWA (ADMIN)
// ===================================

router.get(
    '/mahasiswa',
    isAuthenticated,
    authorizeRole('admin'),
    (req, res) => {
        res.sendFile(
            path.join(__dirname, '../views/mahasiswa.html')
        );
    }
);

// ===================================
// DASHBOARD MAHASISWA
// ===================================

router.get(
    '/mahasiswa/home',
    isAuthenticated,
    authorizeRole('mahasiswa'),
    (req, res) => {
        res.sendFile(
            path.join(__dirname, '../views/dashboard-mahasiswa.html')
        );
    }
);

// ===================================
// DASHBOARD DOSEN
// ===================================

router.get(
    '/dosen',
    isAuthenticated,
    authorizeRole('dosen'),
    (req, res) => {
        res.sendFile(
            path.join(__dirname, '../views/dashboard-dosen.html')
        );
    }
);

module.exports = router;

// Halaman Data Dosen untuk Admin
router.get(
    '/admin/dosen', 
    isAuthenticated, 
    authorizeRole('admin'), 
    (req, res) => {
        res.sendFile(
            path.join(__dirname, '../views/dosen.html')
        );
});