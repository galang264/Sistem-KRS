// ==========================================
// 1. NAVIGASI DASHBOARD
// ==========================================

const namaHalaman = {
    dashboard: {
        judul: 'Dashboard',
        deskripsi: 'Ringkasan informasi akademik UCN'
    },
    mahasiswa: {
        judul: 'Data Mahasiswa',
        deskripsi: 'Kelola seluruh data mahasiswa'
    },
    dosen: {
        judul: 'Data Dosen',
        deskripsi: 'Kelola seluruh data dosen'
    },
    matakuliah: {
        judul: 'Mata Kuliah',
        deskripsi: 'Kelola data mata kuliah'
    },
    krs: {
        judul: 'Data KRS',
        deskripsi: 'Kelola data Kartu Rencana Studi'
    },
    pengaturan: {
        judul: 'Pengaturan',
        deskripsi: 'Pengaturan sistem informasi KRS'
    }
};

let halamanAktif = 'dashboard';

function pindahHalaman(nama) {
    if (!namaHalaman[nama]) return;

    halamanAktif = nama;

    document.querySelectorAll('.page-content').forEach(halaman => {
        halaman.hidden = true;
    });

    const halamanTujuan = document.getElementById(`page-${nama}`);

    if (halamanTujuan) {
        halamanTujuan.hidden = false;
    }

    document.querySelectorAll('.menu button[data-page]').forEach(tombol => {
        tombol.classList.toggle(
            'active',
            tombol.dataset.page === nama
        );
    });

    document.getElementById('pageTitle').textContent =
        namaHalaman[nama].judul;

    document.getElementById('pageDescription').textContent =
        namaHalaman[nama].deskripsi;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (nama === 'mahasiswa') loadMahasiswa();
    if (nama === 'dosen') loadDosen();
    if (nama === 'matakuliah') loadMatkul();
    if (nama === 'krs') loadKRS();
}

document.querySelectorAll('[data-page]').forEach(tombol => {
    tombol.addEventListener('click', () => {
        pindahHalaman(tombol.dataset.page);
    });
});

document.getElementById('btnLogout').addEventListener('click', async () => {
    if (!confirm('Apakah kamu yakin ingin keluar?')) return;

    try {
        await fetch('/api/auth/logout', {
            method: 'POST'
        });

        window.location.href = '/';
    } catch (error) {
        alert('Gagal keluar dari sistem.');
    }
});


// ==========================================
// 2. FUNGSI ESCAPE HTML
// ==========================================

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, karakter => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    })[karakter]);
}


// ==========================================
// 3. DATA MAHASISWA
// ==========================================

const API_MAHASISWA = '/api/mahasiswa';

let daftarMahasiswa = [];
let mahasiswaEditId = null;

async function loadMahasiswa() {
    const tbody = document.getElementById('mahasiswaTable');

    tbody.innerHTML = `
        <tr>
            <td colspan="8" class="empty-message">
                Memuat data mahasiswa...
            </td>
        </tr>
    `;

    try {
        const response = await fetch(API_MAHASISWA);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal mengambil data mahasiswa.');
        }

        daftarMahasiswa = result.data || [];

        tampilkanMahasiswa(daftarMahasiswa);

        document.getElementById('totalMahasiswa').textContent =
            daftarMahasiswa.length;

        document.getElementById('totalMahasiswaHalaman').textContent =
            daftarMahasiswa.length;

    } catch (error) {
        console.error(error);

        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    Gagal mengambil data mahasiswa.
                </td>
            </tr>
        `;
    }
}

function tampilkanMahasiswa(data) {
    const tbody = document.getElementById('mahasiswaTable');

    if (!data.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    Belum ada data mahasiswa.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = data.map((m, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(m.nim)}</td>
            <td>${escapeHTML(m.nama_mahasiswa)}</td>
            <td>${escapeHTML(m.program_studi)}</td>
            <td>${escapeHTML(m.angkatan)}</td>
            <td>${escapeHTML(m.semester)}</td>
            <td>${escapeHTML(m.dosen_pa_nama || 'Belum ditentukan')}</td>
            <td>
                <button class="btn-warning"
                    onclick="editMahasiswa('${m.id}')">Edit</button>
                <button class="btn-danger"
                    onclick="hapusMahasiswa('${m.id}')">Hapus</button>
            </td>
        </tr>
    `).join('');
}


// ==========================================
// 4. FORM MAHASISWA
// ==========================================

async function bukaFormMahasiswa(data = null) {
    const isEdit = data !== null;
    mahasiswaEditId = isEdit ? data.id : null;

    await loadDosen();

    const selectDosen = document.getElementById('inputDosenPA');

    selectDosen.innerHTML = `
        <option value="">Pilih Dosen PA</option>
        ${daftarDosen.map(dosen => `
            <option value="${escapeHTML(dosen.id)}">
                ${escapeHTML(dosen.nama_dosen)}
            </option>
        `).join('')}
    `;

    const form = document.getElementById('formMahasiswa');
    form.reset();

    document.getElementById('formTitleMahasiswa').textContent =
        isEdit ? 'Edit Data Mahasiswa' : 'Tambah Mahasiswa Baru';

    document.getElementById('inputNim').value =
        isEdit ? data.nim : '';

    document.getElementById('inputNama').value =
        isEdit ? data.nama_mahasiswa : '';

    document.getElementById('inputProdi').value =
        isEdit ? data.program_studi : 'Sistem Informasi';

    document.getElementById('inputAngkatan').value =
        isEdit ? data.angkatan : 2026;

    document.getElementById('inputSemester').value =
        isEdit ? data.semester : '';

    selectDosen.value = isEdit ? (data.dosen_pa || '') : '';

    document.getElementById('emailGroup').hidden = isEdit;
    document.getElementById('passwordGroup').hidden = isEdit;

    document.getElementById('inputEmail').required = !isEdit;
    document.getElementById('inputPassword').required = !isEdit;

    document.getElementById('btnSimpanMahasiswa').textContent =
        isEdit ? 'Simpan Perubahan' : 'Simpan Mahasiswa';

    document.getElementById('formMahasiswaContainer').hidden = false;

    document.getElementById('formMahasiswaContainer')
        .scrollIntoView({ behavior: 'smooth' });
}

function tutupFormMahasiswa() {
    document.getElementById('formMahasiswaContainer').hidden = true;
    document.getElementById('formMahasiswa').reset();
    document.getElementById('inputDosenPA').value = '';

    mahasiswaEditId = null;

    document.getElementById('emailGroup').hidden = false;
    document.getElementById('passwordGroup').hidden = false;

    document.getElementById('inputEmail').required = true;
    document.getElementById('inputPassword').required = true;

    document.getElementById('btnSimpanMahasiswa').textContent =
        'Simpan Mahasiswa';
}


// ==========================================
// 5. SIMPAN MAHASISWA
// ==========================================

async function simpanMahasiswa(event) {
    event.preventDefault();

    const isEdit = mahasiswaEditId !== null;

    const payload = {
        nim: document.getElementById('inputNim').value.trim(),
        nama_mahasiswa: document.getElementById('inputNama').value.trim(),
        program_studi: document.getElementById('inputProdi').value.trim(),
        angkatan: Number(document.getElementById('inputAngkatan').value),
        semester: Number(document.getElementById('inputSemester').value),
        dosen_pa: document.getElementById('inputDosenPA').value
    };

    if (
        !payload.nim ||
        !payload.nama_mahasiswa ||
        !payload.program_studi ||
        !Number.isInteger(payload.angkatan) ||
        !Number.isInteger(payload.semester) ||
        payload.semester < 1 ||
        payload.semester > 14 ||
        !payload.dosen_pa
    ) {
        alert('Lengkapi semua data mahasiswa dan pilih Dosen PA.');
        return;
    }

    if (!isEdit) {
        payload.email = document.getElementById('inputEmail').value.trim();
        payload.password = document.getElementById('inputPassword').value;

        if (!payload.email || payload.password.length < 8) {
            alert('Email wajib diisi dan password minimal 8 karakter.');
            return;
        }
    }

    const tombol = document.getElementById('btnSimpanMahasiswa');

    tombol.disabled = true;
    tombol.textContent = 'Menyimpan...';

    try {
        const response = await fetch(
            isEdit
                ? `${API_MAHASISWA}/${encodeURIComponent(mahasiswaEditId)}`
                : API_MAHASISWA,
            {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menyimpan mahasiswa.');
        }

        alert(result.message || 'Data mahasiswa berhasil disimpan.');

        tutupFormMahasiswa();
        await loadMahasiswa();

    } catch (error) {
        console.error('Error menyimpan mahasiswa:', error);
        alert(error.message);

    } finally {
        tombol.disabled = false;
        tombol.textContent = isEdit
            ? 'Simpan Perubahan'
            : 'Simpan Mahasiswa';
    }
}

function editMahasiswa(id) {
    const mahasiswa = daftarMahasiswa.find(
        m => String(m.id) === String(id)
    );

    if (!mahasiswa) {
        alert('Data mahasiswa tidak ditemukan.');
        return;
    }

    bukaFormMahasiswa(mahasiswa);
}

async function hapusMahasiswa(id) {
    if (!confirm('Yakin ingin menghapus mahasiswa ini?')) return;

    try {
        const response = await fetch(
            `${API_MAHASISWA}/${encodeURIComponent(id)}`,
            { method: 'DELETE' }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menghapus mahasiswa.');
        }

        alert(result.message);
        await loadMahasiswa();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}


// ==========================================
// 6. PENCARIAN MAHASISWA
// ==========================================

document.getElementById('searchMahasiswa')
    .addEventListener('input', function () {

        const keyword = this.value.toLowerCase();

        const hasil = daftarMahasiswa.filter(m =>
            String(m.nim).toLowerCase().includes(keyword) ||
            String(m.nama_mahasiswa).toLowerCase().includes(keyword) ||
            String(m.program_studi).toLowerCase().includes(keyword)
        );

        tampilkanMahasiswa(hasil);
    });

document.getElementById('btnTambahMahasiswa')
    .addEventListener('click', () => bukaFormMahasiswa());

document.getElementById('btnBatalMahasiswa')
    .addEventListener('click', tutupFormMahasiswa);

document.getElementById('formMahasiswa')
    .addEventListener('submit', simpanMahasiswa);

    // ==========================================
// 7. DATA DOSEN
// ==========================================

let daftarDosen = [];

async function loadDosen() {
    const tbody = document.getElementById('dosenTable');

    tbody.innerHTML = `
        <tr>
            <td colspan="5" class="empty-message">
                Memuat data dosen...
            </td>
        </tr>
    `;

    try {
        const response = await fetch('/api/dosen');
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal mengambil data dosen.');
        }

        daftarDosen = result.data || [];
        tampilkanDosen(daftarDosen);

        document.getElementById('totalDosen').textContent =
            daftarDosen.length;

    } catch (error) {
        console.error(error);

        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Gagal mengambil data dosen.
                </td>
            </tr>
        `;
    }
}

function tampilkanDosen(data) {
    const tbody = document.getElementById('dosenTable');

    if (!data.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Belum ada data dosen.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = data.map((dosen, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(dosen.nidn)}</td>
            <td>${escapeHTML(dosen.nama_dosen)}</td>
            <td>${escapeHTML(dosen.email || '')}</td>
            <td>
                <button class="btn-warning"
                    onclick="editDosen('${dosen.id}')">
                    Edit
                </button>

                <button class="btn-danger"
                    onclick="hapusDosen('${dosen.id}')">
                    Hapus
                </button>
            </td>
        </tr>
    `).join('');
}


// ==========================================
// 8. FORM DOSEN
// ==========================================

function bukaFormDosen(dosen = null) {
    const form = document.getElementById('formDosen');
    const container = document.getElementById('formDosenContainer');
    const passwordGroup = document.getElementById('passwordDosenGroup');
    const passwordInput = document.getElementById('inputPasswordDosen');

    form.reset();

    document.getElementById('dosenId').value =
        dosen ? dosen.id : '';

    document.getElementById('inputNidn').value =
        dosen ? dosen.nidn : '';

    document.getElementById('inputNamaDosen').value =
        dosen ? dosen.nama_dosen : '';

    document.getElementById('inputEmailDosen').value =
        dosen ? dosen.email : '';

    document.getElementById('formTitleDosen').textContent =
        dosen ? 'Edit Data Dosen' : 'Tambah Dosen';

    passwordGroup.hidden = Boolean(dosen);
    passwordInput.required = !dosen;
    passwordInput.value = '';

    container.hidden = false;
}

function tutupFormDosen() {
    document.getElementById('formDosenContainer').hidden = true;
    document.getElementById('formDosen').reset();

    document.getElementById('dosenId').value = '';
    document.getElementById('passwordDosenGroup').hidden = false;
    document.getElementById('inputPasswordDosen').required = true;

    document.getElementById('formTitleDosen').textContent =
        'Tambah Dosen';
}


// ==========================================
// 9. SIMPAN DOSEN
// ==========================================

async function simpanDosen(event) {
    event.preventDefault();

    const id = document.getElementById('dosenId').value;

    const dataDosen = {
        nidn: document.getElementById('inputNidn').value.trim(),
        nama_dosen: document.getElementById('inputNamaDosen').value.trim(),
        email: document.getElementById('inputEmailDosen').value.trim()
    };

    if (!dataDosen.nidn || !dataDosen.nama_dosen || !dataDosen.email) {
        alert('Semua data dosen wajib diisi.');
        return;
    }

    if (!id) {
        dataDosen.password =
            document.getElementById('inputPasswordDosen').value;

        if (dataDosen.password.length < 8) {
            alert('Password minimal 8 karakter.');
            return;
        }
    }

    const tombol = document.getElementById('btnSimpanDosen');

    tombol.disabled = true;
    tombol.textContent = 'Menyimpan...';

    try {
        const response = await fetch(
            id ? `/api/dosen/${encodeURIComponent(id)}` : '/api/dosen',
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dataDosen)
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menyimpan dosen.');
        }

        alert(result.message);

        tutupFormDosen();
        await loadDosen();

    } catch (error) {
        console.error(error);
        alert(error.message);

    } finally {
        tombol.disabled = false;
        tombol.textContent = 'Simpan';
    }
}


// ==========================================
// 10. EDIT, HAPUS, PENCARIAN DOSEN
// ==========================================

function editDosen(id) {
    const dosen = daftarDosen.find(
        item => String(item.id) === String(id)
    );

    if (!dosen) {
        alert('Data dosen tidak ditemukan.');
        return;
    }

    bukaFormDosen(dosen);
}

async function hapusDosen(id) {
    if (!confirm('Apakah kamu yakin ingin menghapus data dosen ini?')) {
        return;
    }

    try {
        const response = await fetch(
            `/api/dosen/${encodeURIComponent(id)}`,
            { method: 'DELETE' }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal menghapus dosen.');
        }

        alert(result.message);
        await loadDosen();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

document.getElementById('searchDosen')
    .addEventListener('input', function () {

        const keyword = this.value.toLowerCase();

        const hasil = daftarDosen.filter(dosen =>
            String(dosen.nidn).toLowerCase().includes(keyword) ||
            String(dosen.nama_dosen).toLowerCase().includes(keyword) ||
            String(dosen.email || '').toLowerCase().includes(keyword)
        );

        tampilkanDosen(hasil);
    });

document.getElementById('btnTambahDosen')
    .addEventListener('click', () => bukaFormDosen());

document.getElementById('btnBatalDosen')
    .addEventListener('click', tutupFormDosen);

document.getElementById('formDosen')
    .addEventListener('submit', simpanDosen);


// ==========================================
// 11. MULAI DASHBOARD
// ==========================================

async function loadStatistikAwal() {
    await Promise.all([
        loadMahasiswa(),
        loadDosen(),
        loadMatkul()
    ]);
}

pindahHalaman('dashboard');
loadStatistikAwal();


// ==========================================
// 12. CRUD DATA MATA KULIAH
// ==========================================

// Menyimpan daftar mata kuliah
let daftarMatkul = [];


// Mengambil data mata kuliah
async function loadMatkul() {
    const tabel = document.getElementById('matkulSemesterContainer');

    if (!tabel) return;

    tabel.innerHTML = `
        <p class="empty-message">Memuat data mata kuliah...</p>
    `;

    try {
        // Ambil data dosen terlebih dahulu
        await loadDosen();

        const response = await fetch('/api/mata-kuliah');
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Gagal mengambil data mata kuliah.');
        }

        daftarMatkul = Array.isArray(result) ? result : [];

        tampilkanMatkul(daftarMatkul);

        const total = document.getElementById('totalMatkul');

        if (total) {
            total.textContent = daftarMatkul.length;
        }

    } catch (error) {
        console.error(error);

        tabel.innerHTML = `
            <p class="empty-message">Gagal mengambil data mata kuliah.</p>
        `;
    }
}

// ==========================================
// MENAMPILKAN MATA KULIAH PER SEMESTER
// ==========================================

function tampilkanMatkul(data) {
    const container = document.getElementById('matkulSemesterContainer');

    if (!container) return;

    if (!data || data.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                Belum ada data mata kuliah.
            </p>
        `;
        return;
    }

    // Kelompokkan data berdasarkan semester
    const kelompokSemester = {};

    data.forEach(matkul => {
        const semester = Number(matkul.semester);
        const key = Number.isFinite(semester) ? semester : 'Lainnya';

        if (!kelompokSemester[key]) {
            kelompokSemester[key] = [];
        }

        kelompokSemester[key].push(matkul);
    });

    // Urutkan semester dari terkecil
    const daftarSemester = Object.keys(kelompokSemester).sort((a, b) => {
        if (a === 'Lainnya') return 1;
        if (b === 'Lainnya') return -1;

        return Number(a) - Number(b);
    });

    // Buat tabel terpisah untuk setiap semester
    container.innerHTML = daftarSemester.map(semester => {
        const daftar = kelompokSemester[semester];

        const judulSemester = semester === 'Lainnya'
            ? 'Semester belum ditentukan'
            : `Semester ${semester}`;

        return `
            <section class="content-card" style="margin-top: 20px;">

                <div class="content-heading">
                    <h2>${judulSemester}</h2>
                    <p>Total ${daftar.length} mata kuliah</p>
                </div>

                <div class="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Kode MK</th>
                                <th>Nama Mata Kuliah</th>
                                <th>SKS</th>
                                <th>Dosen Pengampu</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${daftar.map((matkul, index) => {

                                const dosen = daftarDosen.find(
                                    d => String(d.id) === String(matkul.dosen_id)
                                );

                                return `
                                    <tr>
                                        <td>${index + 1}</td>
                                        <td>${escapeHTML(matkul.kode_mk)}</td>
                                        <td>${escapeHTML(matkul.nama_mk)}</td>
                                        <td>${escapeHTML(matkul.sks)}</td>
                                        <td>
                                            ${dosen
                                                ? escapeHTML(dosen.nama_dosen)
                                                : '-'}
                                        </td>
                                        <td>
                                            <button
                                                class="btn-warning"
                                                onclick="editMatkul('${matkul.id}')">
                                                Edit
                                            </button>

                                            <button
                                                class="btn-danger"
                                                onclick="hapusMatkul('${matkul.id}')">
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>

            </section>
        `;
    }).join('');
}


// ==========================================
// FORM MATA KULIAH
// ==========================================

async function bukaFormMatkul(data = null) {
    await loadDosen();

    const selectDosen = document.getElementById('inputDosenMK');

    selectDosen.innerHTML = `
        <option value="">Belum ditentukan</option>
        ${daftarDosen.map(dosen => `
            <option value="${dosen.id}">
                ${escapeHTML(dosen.nama_dosen)}
            </option>
        `).join('')}
    `;

    document.getElementById('formMatkul').reset();

    document.getElementById('formTitleMatkul').textContent =
        data ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah';

    document.getElementById('matkulId').value =
        data ? data.id : '';

    document.getElementById('inputKodeMK').value =
        data ? data.kode_mk : '';

    document.getElementById('inputNamaMK').value =
        data ? data.nama_mk : '';

    document.getElementById('inputSKS').value =
        data ? data.sks : '';

    document.getElementById('inputSemesterMK').value =
        data ? data.semester : '';

    document.getElementById('inputDosenMK').value =
        data ? (data.dosen_id || '') : '';

    document.getElementById('formMatkulContainer').hidden = false;

    document.getElementById('formMatkulContainer')
        .scrollIntoView({ behavior: 'smooth' });
}


// Menutup form mata kuliah
function tutupFormMatkul() {
    document.getElementById('formMatkul').reset();

    document.getElementById('matkulId').value = '';

    document.getElementById('formMatkulContainer').hidden = true;
}


// ==========================================
// SIMPAN MATA KULIAH
// ==========================================

async function simpanMatkul(event) {
    event.preventDefault();

    const id = document.getElementById('matkulId').value;

    const data = {
        kode_mk: document.getElementById('inputKodeMK').value.trim(),
        nama_mk: document.getElementById('inputNamaMK').value.trim(),
        sks: Number(document.getElementById('inputSKS').value),
        semester: Number(document.getElementById('inputSemesterMK').value),
        dosen_id: document.getElementById('inputDosenMK').value || null
    };

    if (!data.kode_mk || !data.nama_mk || !data.sks || !data.semester) {
        alert('Semua data mata kuliah wajib diisi.');
        return;
    }

    const tombol = document.getElementById('btnSimpanMatkul');

    tombol.disabled = true;
    tombol.textContent = 'Menyimpan...';

    try {
        const response = await fetch(
            id ? `/api/mata-kuliah/${id}` : '/api/mata-kuliah',
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message ||
                result.error ||
                'Gagal menyimpan mata kuliah.'
            );
        }

        alert(result.message || 'Data mata kuliah berhasil disimpan.');

        tutupFormMatkul();
        await loadMatkul();

    } catch (error) {
        console.error(error);
        alert(error.message);

    } finally {
        tombol.disabled = false;
        tombol.textContent = 'Simpan';
    }
}


// ==========================================
// EDIT MATA KULIAH
// ==========================================

function editMatkul(id) {
    const matkul = daftarMatkul.find(
        m => String(m.id) === String(id)
    );

    if (!matkul) {
        alert('Data mata kuliah tidak ditemukan.');
        return;
    }

    bukaFormMatkul(matkul);
}


// ==========================================
// HAPUS MATA KULIAH
// ==========================================

async function hapusMatkul(id) {
    if (!confirm('Yakin ingin menghapus mata kuliah ini?')) {
        return;
    }

    try {
        const response = await fetch(
            `/api/mata-kuliah/${id}`,
            {
                method: 'DELETE'
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message ||
                result.error ||
                'Gagal menghapus mata kuliah.'
            );
        }

        alert(result.message || 'Mata kuliah berhasil dihapus.');

        await loadMatkul();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}


// ==========================================
// PENCARIAN MATA KULIAH
// ==========================================

document.getElementById('searchMatkul')
    ?.addEventListener('input', function () {

        const keyword = this.value.toLowerCase();

        const hasil = daftarMatkul.filter(matkul =>
            String(matkul.kode_mk).toLowerCase().includes(keyword) ||
            String(matkul.nama_mk).toLowerCase().includes(keyword)
        );

        tampilkanMatkul(hasil);
    });


// Tombol tambah, batal, dan simpan
document.getElementById('btnTambahMatkul')
    ?.addEventListener('click', () => bukaFormMatkul());

document.getElementById('btnBatalMatkul')
    ?.addEventListener('click', tutupFormMatkul);

document.getElementById('formMatkul')
    ?.addEventListener('submit', simpanMatkul);


// ==========================================
// 13. DATA KRS
// ==========================================

let daftarKRS = [];


// Mengambil data KRS dari database
async function loadKRS() {
    const tabel = document.getElementById('krsTable');

    if (!tabel) return;

    tabel.innerHTML = `
        <tr>
            <td colspan="9">Memuat data KRS...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/krs');
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Gagal mengambil data KRS.');
        }

        daftarKRS = result.data || [];

        tampilkanKRS(daftarKRS);

        const total = document.getElementById('totalKRS');

        if (total) {
            total.textContent = daftarKRS.length;
        }

    } catch (error) {
        console.error('Error mengambil KRS:', error);

        tabel.innerHTML = `
            <tr>
                <td colspan="9">Gagal mengambil data KRS.</td>
            </tr>
        `;
    }
}


// Menampilkan data KRS
function tampilkanKRS(data) {
    const tabel = document.getElementById('krsTable');

    if (!tabel) return;

    if (data.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="9">Belum ada data KRS.</td>
            </tr>
        `;
        return;
    }

    tabel.innerHTML = data.map((krs, index) => {

        const mahasiswa = Array.isArray(krs.mahasiswa)
            ? krs.mahasiswa[0]
            : krs.mahasiswa;

        const detail = krs.detail_krs || [];

        const daftarNamaMK = detail.map(item => {
            const matkul = Array.isArray(item.mata_kuliah)
                ? item.mata_kuliah[0]
                : item.mata_kuliah;

            return matkul ? escapeHTML(matkul.nama_mk) : '-';
        });

        const totalSKS = detail.reduce((total, item) => {
            const matkul = Array.isArray(item.mata_kuliah)
                ? item.mata_kuliah[0]
                : item.mata_kuliah;

            return total + Number(matkul?.sks || 0);
        }, 0);

        const tanggal = krs.tanggal_pengisian
            ? new Date(krs.tanggal_pengisian).toLocaleDateString('id-ID')
            : '-';

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(mahasiswa?.nim || '-')}</td>
                <td>${escapeHTML(mahasiswa?.nama_mahasiswa || '-')}</td>
                <td>${escapeHTML(mahasiswa?.program_studi || '-')}</td>
                <td>${escapeHTML(krs.semester_akademik || '-')}</td>
                <td>${daftarNamaMK.length ? daftarNamaMK.join(', ') : '-'}</td>
                <td>${totalSKS}</td>
                <td>${escapeHTML(krs.status || '-')}</td>
                <td>${tanggal}</td>
            </tr>
        `;
    }).join('');
}


// Pencarian data KRS
document.getElementById('searchKRS')
    ?.addEventListener('input', function () {

        const keyword = this.value.toLowerCase();

        const hasil = daftarKRS.filter(krs => {
            const mahasiswa = Array.isArray(krs.mahasiswa)
                ? krs.mahasiswa[0]
                : krs.mahasiswa;

            return (
                String(mahasiswa?.nim || '').toLowerCase().includes(keyword) ||
                String(mahasiswa?.nama_mahasiswa || '').toLowerCase().includes(keyword) ||
                String(krs.semester_akademik || '').toLowerCase().includes(keyword)
            );
        });

        tampilkanKRS(hasil);
    });