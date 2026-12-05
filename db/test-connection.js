require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function testConnection() {
    try {
        const result = await pool.query(
            'SELECT current_database(), NOW()'
        );

        console.log('Koneksi PostgreSQL berhasil!');
        console.log(result.rows[0]);

    } catch (error) {
        console.error('Koneksi gagal:', error.message);

    } finally {
        await pool.end();
    }
}

testConnection();