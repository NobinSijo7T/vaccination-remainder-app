-- ═══════════════════════════════════════════════════════════════════
-- DEMO ACCOUNTS  (password: demo123)
-- Run this in Supabase SQL Editor AFTER 003_fix_rls_recursion.sql
--
-- Logins
--   Admin    : admin@demo.com    / demo123
--   Hospital : hospital@demo.com / demo123
--   Parent   : parent@demo.com   / demo123
-- ═══════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────
-- Cleanup — safe to re-run
-- ─────────────────────────────────────────────
DELETE FROM public.hospitals  WHERE id = '10000000-0000-0000-0000-000000000101';
DELETE FROM public.users      WHERE email IN ('admin@demo.com', 'hospital@demo.com', 'parent' || chr(64) || 'demo.com');
DELETE FROM auth.users        WHERE email IN ('admin@demo.com', 'hospital@demo.com', 'parent' || chr(64) || 'demo.com');

-- ─────────────────────────────────────────────
-- 1. AUTH USERS
-- ─────────────────────────────────────────────
INSERT INTO auth.users (
  id, instance_id, aud, role,
  email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_user_meta_data, is_super_admin, is_sso_user, deleted_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
VALUES
  -- Demo Admin
  ('00000000-0000-0000-0000-000000000101',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'admin@demo.com',
   crypt('demo123', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Demo Admin","role":"admin"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', ''),

  -- Demo Hospital
  ('00000000-0000-0000-0000-000000000102',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'hospital@demo.com',
   crypt('demo123', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Demo Hospital","role":"hospital"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', ''),

  -- Demo Parent
  ('00000000-0000-0000-0000-000000000103',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'parent' || chr(64) || 'demo.com',
   crypt('demo123', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Demo Parent","role":"parent"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', '');

-- ─────────────────────────────────────────────
-- 2. PUBLIC USER PROFILES
-- The on_auth_user_created trigger already inserted basic rows.
-- Upsert to ensure name/role/phone are correct.
-- ─────────────────────────────────────────────
INSERT INTO public.users (id, name, email, phone, role, avatar_url, created_at)
VALUES
  ('00000000-0000-0000-0000-000000000101', 'Demo Admin',    'admin@demo.com',    NULL, 'admin',    NULL, NOW()),
  ('00000000-0000-0000-0000-000000000102', 'Demo Hospital', 'hospital@demo.com', NULL, 'hospital', NULL, NOW()),
  ('00000000-0000-0000-0000-000000000103', 'Demo Parent',   'parent' || chr(64) || 'demo.com',   NULL, 'parent',   NULL, NOW())
ON CONFLICT (id) DO UPDATE
  SET name  = EXCLUDED.name,
      role  = EXCLUDED.role,
      email = EXCLUDED.email;

-- ─────────────────────────────────────────────
-- 3. HOSPITAL PROFILE for hospital@demo.com
-- ─────────────────────────────────────────────
INSERT INTO public.hospitals (
  id, user_id, name, address, city, state,
  latitude, longitude,
  contact_phone, contact_email,
  timings, hospital_type, available_vaccines, approval_status, rating
) VALUES (
  '10000000-0000-0000-0000-000000000101',
  '00000000-0000-0000-0000-000000000102',
  'Demo Vaccination Centre',
  '1, Demo Street, Connaught Place',
  'New Delhi', 'Delhi',
  28.6315, 77.2167,
  '+911100000001', 'hospital@demo.com',
  'Mon-Sat: 9AM-6PM',
  'private',
  ARRAY['BCG','OPV-0','Hep B-0','Pentavalent-1','MR-1','MR-2','PCV-1'],
  'approved', 4.0
);

-- ─────────────────────────────────────────────
-- Verify
-- ─────────────────────────────────────────────
DO $$
BEGIN
  RAISE NOTICE 'Demo accounts created:';
  RAISE NOTICE '  admin@demo.com    / demo123  (role: admin)';
  RAISE NOTICE '  hospital@demo.com / demo123  (role: hospital)';
  RAISE NOTICE '  parent[at]demo.com / demo123  (role: parent)';
END $$;
