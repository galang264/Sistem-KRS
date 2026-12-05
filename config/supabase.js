
require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

function createSupabaseClient() {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_KEY,
        {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false
            }
        }
    );
}

module.exports = createSupabaseClient;
