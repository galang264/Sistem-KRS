
// Memeriksa apakah pengguna sudah login
function isAuthenticated(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.redirect('/');
    }

    next();
}

// Memeriksa role pengguna
function authorizeRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            return res.redirect('/');
        }

        const userRole = req.session.user.role;

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).send(`
                <h1>403 - Akses Ditolak</h1>
                <p>Anda tidak memiliki izin untuk membuka halaman ini.</p>
                <a href="/dashboard/${userRole}">Kembali ke Dashboard</a>
            `);
        }

        next();
    };
}

module.exports = {
    isAuthenticated,
    authorizeRole
};
