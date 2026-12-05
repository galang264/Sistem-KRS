
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');

// ===================================
// IMPORT ROUTES
// ===================================

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const mahasiswaRoutes = require('./routes/mahasiswa');
const dosenRoutes = require('./routes/dosen');
const mataKuliahRoutes = require('./routes/mataKuliah');
const krsRoutes = require('./routes/krs');

// ===================================
// INISIALISASI APLIKASI
// ===================================

const app = express();
const PORT = process.env.PORT || 3000;

// ===================================
// MIDDLEWARE
// ===================================

// Membaca JSON
app.use(express.json());

// Membaca data dari form
app.use(express.urlencoded({ extended: true }));

// Session login
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60,
        httpOnly: true,
        secure: false,
        sameSite: 'lax'
    }
}));

// Mengakses folder public
app.use(express.static(path.join(__dirname, 'public')));

// ===================================
// ROUTES API
// ===================================

// Route autentikasi
app.use('/api/auth', authRoutes);

// Route data mahasiswa
app.use('/api/mahasiswa', mahasiswaRoutes);

// Route data dosen
app.use('/api/dosen', dosenRoutes);

// Route mata kuliah
app.use('/api/mata-kuliah', mataKuliahRoutes);

// Route KRS
app.use('/api/krs', krsRoutes);

// ===================================
// ROUTES HALAMAN
// ===================================

// Route dashboard
app.use('/dashboard', dashboardRoutes);

// ===================================
// HALAMAN UTAMA / LOGIN
// ===================================

app.get('/', (req, res) => {

    // Jika pengguna sudah login
    if (req.session.user) {

        const role = req.session.user.role;

        // Jika mahasiswa, arahkan ke dashboard mahasiswa
        if (role === 'mahasiswa') {
            return res.redirect('/dashboard/mahasiswa/home');
        }

        // Jika admin atau dosen
        return res.redirect(`/dashboard/${role}`);
    }

    // Jika belum login, tampilkan halaman login
    res.sendFile(
        path.join(__dirname, 'views', 'login.html')
    );
});

// ===================================
// STATUS SERVER
// ===================================

app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        message: 'Server Sistem KRS berjalan'
    });
});

// ===================================
// PENANGANAN HALAMAN TIDAK DITEMUKAN
// ===================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Halaman atau endpoint tidak ditemukan.'
    });
});

// ===================================
// JALANKAN SERVER
// ===================================

app.listen(PORT, () => {

    console.log('================================');
    console.log('       SISTEM INFORMASI KRS');
    console.log('================================');

    console.log(`Server berjalan di http://localhost:${PORT}`);
    console.log('Status: Server aktif');
    console.log('Route Auth       : /api/auth');
    console.log('Route Dashboard  : /dashboard');
    console.log('Route Mahasiswa  : /api/mahasiswa');
    console.log('Route Dosen      : /api/dosen');
    console.log('Route Mata Kuliah: /api/mata-kuliah');
    console.log('Route KRS        : /api/krs');

    console.log('================================');
});
