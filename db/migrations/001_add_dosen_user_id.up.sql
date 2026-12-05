-- Migration 001
-- Menghubungkan tabel dosen dengan profiles

ALTER TABLE public.dosen
ADD COLUMN user_id UUID;

ALTER TABLE public.dosen
ADD CONSTRAINT dosen_user_id_fkey
FOREIGN KEY (user_id)
REFERENCES public.profiles(id)
ON DELETE SET NULL;

ALTER TABLE public.dosen
ADD CONSTRAINT dosen_user_id_unique
UNIQUE (user_id);