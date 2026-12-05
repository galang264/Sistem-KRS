
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

const migrationFolder = path.join(__dirname, 'migrations');

async function runMigration() {
    try {
        console.log('Memulai proses migration...');

        const files = fs.readdirSync(migrationFolder)
            .filter(file => file.endsWith('.up.sql'))
            .sort();

        for (const file of files) {
            const version = file.replace('.up.sql', '');

            const { data: existing, error: checkError } =
                await supabase
                    .from('schema_migrations')
                    .select('version')
                    .eq('version', version)
                    .maybeSingle();

            if (checkError) throw checkError;

            if (existing) {
                console.log(`Migration ${version} sudah diterapkan.`);
                continue;
            }

            console.log(`Menjalankan ${file}...`);

            console.log(
                'Eksekusi SQL harus dilakukan melalui koneksi PostgreSQL langsung.'
            );

            console.log(
                'Migration belum dijalankan atau dicatat.'
            );

            break;
        }

        console.log('Pemeriksaan migration selesai.');

    } catch (error) {
        console.error('Migration gagal:', error.message);
        process.exitCode = 1;
    }
}

runMigration();
