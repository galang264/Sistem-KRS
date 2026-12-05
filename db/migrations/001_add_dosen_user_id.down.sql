-- Rollback Migration 001
-- Menghapus relasi akun dosen

ALTER TABLE public.dosen
DROP CONSTRAINT IF EXISTS dosen_user_id_unique;

ALTER TABLE public.dosen
DROP CONSTRAINT IF EXISTS dosen_user_id_fkey;

ALTER TABLE public.dosen
DROP COLUMN IF EXISTS user_id;