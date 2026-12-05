
const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const role = document.getElementById('role').value;
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const button = loginForm.querySelector('button');

    button.disabled = true;
    button.textContent = 'Memproses...';

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                role: role,
                email: email,
                password: password
            })
        });

        const result = await response.json();

        console.log('Hasil login:', result);

        if (!response.ok || !result.success) {
            alert(result.message || 'Login gagal.');
            return;
        }

        alert('Login berhasil! Selamat datang.');

        window.location.href = result.redirect;

    } catch (error) {
        console.error('Login error:', error);
        alert('Tidak dapat terhubung ke server.');
    } finally {
        button.disabled = false;
        button.textContent = 'Masuk';
    }
});
