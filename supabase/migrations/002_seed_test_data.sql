-- ═══════════════════════════════════════════════════════════════════
-- SEED DATA FOR TESTING — Child Vaccination Reminder App
-- Run this AFTER 001_initial_schema.sql in Supabase SQL Editor
--
-- Test Credentials (all passwords: Password123!)
-- ──────────────────────────────────────────────
--   Admin    : admin@vaccinationapp.in      / Password123!
--   Hospital1: citycare@hospital.in         / Password123!
--   Hospital2: apollo@hospital.in           / Password123!
--   Parent1  : priya.sharma@gmail.com       / Password123!
--   Parent2  : rahul.verma@gmail.com        / Password123!
--   Parent3  : meena.patel@gmail.com        / Password123!
-- ═══════════════════════════════════════════════════════════════════

-- Enable pgcrypto if not enabled (needed for crypt())
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────
-- Cleanup: drop old seed data if re-running
-- ─────────────────────────────────────────────
DELETE FROM public.notifications   WHERE user_id IN (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000006'
);
DELETE FROM public.appointments     WHERE hospital_id IN (
  '10000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000002'
);
DELETE FROM public.child_vaccinations WHERE child_id IN (
  '20000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000002',
  '20000000-0000-0000-0000-000000000003',
  '20000000-0000-0000-0000-000000000004'
);
DELETE FROM public.children  WHERE id IN (
  '20000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000002',
  '20000000-0000-0000-0000-000000000003',
  '20000000-0000-0000-0000-000000000004'
);
DELETE FROM public.hospitals WHERE id IN (
  '10000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000002',
  '10000000-0000-0000-0000-000000000003'
);
DELETE FROM public.users    WHERE id IN (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000006'
);
DELETE FROM auth.users WHERE id IN (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000006'
);

-- ─────────────────────────────────────────────
-- 1. AUTH USERS  (password: Password123!)
-- ─────────────────────────────────────────────
INSERT INTO auth.users (
  id, instance_id, aud, role,
  email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_user_meta_data, is_super_admin, is_sso_user, deleted_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
VALUES
  -- Admin
  ('00000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'admin@vaccinationapp.in',
   crypt('Password123!', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Super Admin","role":"admin"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', ''),
  -- Hospital 1
  ('00000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'citycare@hospital.in',
   crypt('Password123!', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"City Care Hospital","role":"hospital"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', ''),
  -- Hospital 2
  ('00000000-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'apollo@hospital.in',
   crypt('Password123!', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Apollo Child Clinic","role":"hospital"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', ''),
  -- Parent 1
  ('00000000-0000-0000-0000-000000000004',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'priya.sharma@gmail.com',
   crypt('Password123!', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Priya Sharma","role":"parent"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', ''),
  -- Parent 2
  ('00000000-0000-0000-0000-000000000005',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'rahul.verma@gmail.com',
   crypt('Password123!', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Rahul Verma","role":"parent"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', ''),
  -- Parent 3
  ('00000000-0000-0000-0000-000000000006',
   '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
   'meena.patel@gmail.com',
   crypt('Password123!', gen_salt('bf', 10)),
   NOW(), NOW(), NOW(),
   '{"name":"Meena Patel","role":"parent"}'::jsonb, FALSE, FALSE, NULL,
   '', '', '', '');

-- ─────────────────────────────────────────────
-- 2. PUBLIC USER PROFILES
-- Note: on_auth_user_created trigger already inserted basic rows
-- when auth.users was populated above. We upsert here to fill in
-- the phone column which the trigger does not set.
-- ─────────────────────────────────────────────
INSERT INTO public.users (id, name, email, phone, role, avatar_url, created_at) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Super Admin',         'admin@vaccinationapp.in',  '+919000000001', 'admin',    NULL, NOW()),
  ('00000000-0000-0000-0000-000000000002', 'City Care Hospital',  'citycare@hospital.in',     '+919000000002', 'hospital', NULL, NOW()),
  ('00000000-0000-0000-0000-000000000003', 'Apollo Child Clinic', 'apollo@hospital.in',       '+919000000003', 'hospital', NULL, NOW()),
  ('00000000-0000-0000-0000-000000000004', 'Priya Sharma',        'priya.sharma@gmail.com',   '+919876543201', 'parent',   NULL, NOW()),
  ('00000000-0000-0000-0000-000000000005', 'Rahul Verma',         'rahul.verma@gmail.com',    '+919876543202', 'parent',   NULL, NOW()),
  ('00000000-0000-0000-0000-000000000006', 'Meena Patel',         'meena.patel@gmail.com',    '+919876543203', 'parent',   NULL, NOW())
ON CONFLICT (id) DO UPDATE
  SET phone      = EXCLUDED.phone,
      name       = EXCLUDED.name,
      role       = EXCLUDED.role,
      avatar_url = EXCLUDED.avatar_url;

-- ─────────────────────────────────────────────
-- 3. HOSPITALS  (real Indian locations)
-- ─────────────────────────────────────────────
INSERT INTO public.hospitals (
  id, user_id, name, address, city, state,
  latitude, longitude,
  contact_phone, contact_email,
  timings, hospital_type, available_vaccines, approval_status, rating
) VALUES
  ('10000000-0000-0000-0000-000000000001',
   '00000000-0000-0000-0000-000000000002',
   'City Care Child Hospital',
   '14, MG Road, Vile Parle East',
   'Mumbai', 'Maharashtra',
   19.0989, 72.8469,
   '+912226123456', 'citycare@hospital.in',
   'Mon-Sat: 8AM-8PM, Sun: 9AM-2PM',
   'private',
   ARRAY['BCG','OPV-0','Hep B-0','Pentavalent-1','OPV-1','Rotavirus-1','PCV-1','MR-1','MR-2','DPT-Booster'],
   'approved', 4.7),

  ('10000000-0000-0000-0000-000000000002',
   '00000000-0000-0000-0000-000000000003',
   'Apollo Child & Vaccination Clinic',
   '22, Linking Road, Bandra West',
   'Mumbai', 'Maharashtra',
   19.0595, 72.8363,
   '+912226987654', 'apollo@hospital.in',
   'Mon-Sun: 9AM-9PM',
   'private',
   ARRAY['BCG','Pentavalent-1','Pentavalent-2','Pentavalent-3','IPV-1','MR-1','MR-2','PCV-1','PCV-2','PCV-Booster'],
   'approved', 4.5),

  ('10000000-0000-0000-0000-000000000003',
   NULL,
   'Government Primary Health Centre, Andheri',
   'Near Station Rd, Andheri West',
   'Mumbai', 'Maharashtra',
   19.1197, 72.8464,
   '+912228345678', 'phc.andheri@gov.in',
   'Mon-Fri: 9AM-4PM',
   'government',
   ARRAY['BCG','OPV-0','OPV-1','OPV-2','OPV-3','Hep B-0','Pentavalent-1','Pentavalent-2','Pentavalent-3','Vitamin A'],
   'pending', NULL);

-- ─────────────────────────────────────────────
-- 4. CHILDREN
-- ─────────────────────────────────────────────
-- Current date reference: 2026-02-23
-- child1 Aarav  (Priya): DOB 2025-08-15  → 6 months old  (active schedule)
-- child2 Diya   (Priya): DOB 2024-02-10  → 2 years old   (many done)
-- child3 Karan  (Rahul): DOB 2026-01-05  → 7 weeks old   (just started)
-- child4 Ananya (Meena): DOB 2023-05-20  → 2.5 years old (mostly done)
INSERT INTO public.children (id, parent_id, name, dob, gender, blood_group, created_at) VALUES
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', 'Aarav Sharma',  '2025-08-15', 'male',   'O+',  NOW() - INTERVAL '6 months'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004', 'Diya Sharma',   '2024-02-10', 'female', 'B+',  NOW() - INTERVAL '24 months'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005', 'Karan Verma',   '2026-01-05', 'male',   'A+',  NOW() - INTERVAL '7 weeks'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000006', 'Ananya Patel',  '2023-05-20', 'female', 'AB+', NOW() - INTERVAL '33 months');

-- ─────────────────────────────────────────────
-- 5. AUTO-GENERATE VACCINATION SCHEDULES
-- ─────────────────────────────────────────────
SELECT public.generate_vaccination_schedule('20000000-0000-0000-0000-000000000001', '2025-08-15');
SELECT public.generate_vaccination_schedule('20000000-0000-0000-0000-000000000002', '2024-02-10');
SELECT public.generate_vaccination_schedule('20000000-0000-0000-0000-000000000003', '2026-01-05');
SELECT public.generate_vaccination_schedule('20000000-0000-0000-0000-000000000004', '2023-05-20');

-- ─────────────────────────────────────────────
-- 6. MARK COMPLETED VACCINATIONS
--    (realistic history for each child)
-- ─────────────────────────────────────────────

-- ── Aarav Sharma (6 months) ──
-- At Birth vaccines: completed at Apollo
UPDATE public.child_vaccinations cv
SET status = 'completed',
    administered_date = '2025-08-15',
    hospital_id = '10000000-0000-0000-0000-000000000002',
    doctor_name = 'Dr. Priya Nair',
    batch_number = 'BCG-MH-2025-0448',
    notes = 'Administered at birth. No adverse reaction.'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'BCG');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-08-15',
    hospital_id = '10000000-0000-0000-0000-000000000002', doctor_name = 'Dr. Priya Nair',
    batch_number = 'OPV-MH-2025-1102'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'OPV-0');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-08-15',
    hospital_id = '10000000-0000-0000-0000-000000000002', doctor_name = 'Dr. Priya Nair',
    batch_number = 'HEPB-MH-2025-0765'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'Hep B-0');

-- 6-week vaccines: completed at City Care
UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-09-26',
    hospital_id = '10000000-0000-0000-0000-000000000001', doctor_name = 'Dr. Suresh Kumar',
    batch_number = 'PENTA-MH-2025-3310', notes = '6-week visit. Baby doing well.'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'Pentavalent-1');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-09-26',
    hospital_id = '10000000-0000-0000-0000-000000000001', doctor_name = 'Dr. Suresh Kumar',
    batch_number = 'OPV-MH-2025-4401'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'OPV-1');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-09-26',
    hospital_id = '10000000-0000-0000-0000-000000000001', doctor_name = 'Dr. Suresh Kumar',
    batch_number = 'ROTA-MH-2025-0890'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'Rotavirus-1');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-09-26',
    hospital_id = '10000000-0000-0000-0000-000000000001', doctor_name = 'Dr. Suresh Kumar',
    batch_number = 'PCV-MH-2025-2210'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'PCV-1');

-- 10-week vaccines: completed
UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-10-24',
    hospital_id = '10000000-0000-0000-0000-000000000001', doctor_name = 'Dr. Suresh Kumar',
    batch_number = 'PENTA-MH-2025-6612'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'Pentavalent-2');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-10-24',
    hospital_id = '10000000-0000-0000-0000-000000000001', doctor_name = 'Dr. Suresh Kumar',
    batch_number = 'OPV-MH-2025-7823'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'OPV-2');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2025-10-24',
    hospital_id = '10000000-0000-0000-0000-000000000001', doctor_name = 'Dr. Suresh Kumar',
    batch_number = 'ROTA-MH-2025-1020'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000001'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'Rotavirus-2');

-- 14-week vaccines: upcoming (due 2025-11-21) — leave as pending

-- ── Diya Sharma (2 years old) — mostly complete ──
UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = cv.due_date,
    hospital_id = '10000000-0000-0000-0000-000000000001',
    doctor_name = 'Dr. Anita Mehta', batch_number = 'BULK-COMPLETED-DIYA'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000002'
  AND cv.due_date <= '2025-12-01';

-- ── Karan Verma (7 weeks old) — birth vaccines done ──
UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2026-01-05',
    hospital_id = '10000000-0000-0000-0000-000000000002',
    doctor_name = 'Dr. Rohan Desai', batch_number = 'BCG-MH-2026-0089'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000003'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'BCG');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2026-01-05',
    hospital_id = '10000000-0000-0000-0000-000000000002',
    doctor_name = 'Dr. Rohan Desai', batch_number = 'OPV-MH-2026-0112'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000003'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'OPV-0');

UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = '2026-01-05',
    hospital_id = '10000000-0000-0000-0000-000000000002',
    doctor_name = 'Dr. Rohan Desai', batch_number = 'HEPB-MH-2026-0044'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000003'
  AND cv.vaccine_id = (SELECT id FROM public.vaccines WHERE name = 'Hep B-0');

-- ── Ananya Patel (2.5 years) — all early vaccines done, boosters done ──
UPDATE public.child_vaccinations cv
SET status = 'completed', administered_date = cv.due_date,
    hospital_id = '10000000-0000-0000-0000-000000000001',
    doctor_name = 'Dr. Kavita Shah', batch_number = 'BULK-COMPLETED-ANANYA'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000004'
  AND cv.due_date <= '2025-06-01';

-- Mark a couple of Ananya's upcoming as missed (for testing missed state)
UPDATE public.child_vaccinations cv
SET status = 'missed'
WHERE cv.child_id = '20000000-0000-0000-0000-000000000004'
  AND cv.vaccine_id IN (
    SELECT id FROM public.vaccines WHERE name IN ('DPT-Booster','OPV-Booster')
  )
  AND cv.status = 'pending';

-- ─────────────────────────────────────────────
-- 7. APPOINTMENTS
-- ─────────────────────────────────────────────
INSERT INTO public.appointments (
  id, hospital_id, child_id, vaccine_id,
  scheduled_date, scheduled_time, status, notes, created_at
) VALUES
  -- Aarav: 14-week visit booked at Apollo
  (gen_random_uuid(),
   '10000000-0000-0000-0000-000000000002',
   '20000000-0000-0000-0000-000000000001',
   (SELECT id FROM public.vaccines WHERE name = 'Pentavalent-3'),
   '2026-03-05', '10:30', 'scheduled',
   '14-week vaccination appointment. Please bring vaccination card.',
   NOW()),

  -- Karan: 6-week visit upcoming at Apollo
  (gen_random_uuid(),
   '10000000-0000-0000-0000-000000000002',
   '20000000-0000-0000-0000-000000000003',
   (SELECT id FROM public.vaccines WHERE name = 'Pentavalent-1'),
   '2026-02-27', '09:00', 'scheduled',
   'First 6-week vaccination. Mother confirmed.',
   NOW()),

  -- Ananya: MR-2 catch-up appointment at City Care
  (gen_random_uuid(),
   '10000000-0000-0000-0000-000000000001',
   '20000000-0000-0000-0000-000000000004',
   (SELECT id FROM public.vaccines WHERE name = 'MR-2'),
   '2026-02-28', '11:00', 'scheduled',
   'Catch-up for missed booster dose.',
   NOW()),

  -- Past appointment: Diya at City Care (completed)
  (gen_random_uuid(),
   '10000000-0000-0000-0000-000000000001',
   '20000000-0000-0000-0000-000000000002',
   (SELECT id FROM public.vaccines WHERE name = 'MR-1'),
   '2024-11-10', '10:00', 'completed',
   '9-month MR vaccine. No adverse events.',
   NOW() - INTERVAL '15 months');

-- ─────────────────────────────────────────────
-- 8. NOTIFICATIONS
-- ─────────────────────────────────────────────
INSERT INTO public.notifications (id, user_id, title, message, type, is_read, sent_at, child_id, vaccine_id) VALUES
  -- Parent 1 (Priya) — upcoming reminder for Aarav
  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000004',
   '⏰ Upcoming Vaccination for Aarav',
   'Aarav''s Pentavalent-3 vaccine is due in 7 days on 2026-03-05. Please visit your nearest health centre.',
   'reminder', FALSE, NOW() - INTERVAL '2 days',
   '20000000-0000-0000-0000-000000000001',
   (SELECT id FROM public.vaccines WHERE name = 'Pentavalent-3')),

  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000004',
   '✅ Vaccination Completed – Aarav',
   'Aarav''s Rotavirus-2 vaccine was successfully administered on 24 Oct 2025 at City Care Child Hospital.',
   'reminder', TRUE, NOW() - INTERVAL '120 days',
   '20000000-0000-0000-0000-000000000001',
   (SELECT id FROM public.vaccines WHERE name = 'Rotavirus-2')),

  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000004',
   '💉 Vaccination Due Today – Aarav',
   'Aarav''s PCV-1 vaccination is due today. Please visit Apollo Clinic or City Care Hospital.',
   'reminder', TRUE, NOW() - INTERVAL '5 months',
   '20000000-0000-0000-0000-000000000001',
   (SELECT id FROM public.vaccines WHERE name = 'PCV-1')),

  -- Parent 2 (Rahul) — upcoming for Karan
  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000005',
   '⏰ Upcoming Vaccination for Karan',
   'Karan''s 6-week vaccines (Pentavalent-1, OPV-1, Rotavirus-1, PCV-1) are due in 2 days on 2026-02-27.',
   'reminder', FALSE, NOW() - INTERVAL '1 day',
   '20000000-0000-0000-0000-000000000003',
   (SELECT id FROM public.vaccines WHERE name = 'Pentavalent-1')),

  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000005',
   '✅ Birth Vaccines Completed – Karan',
   'Karan''s birth vaccines (BCG, OPV-0, Hep B-0) have been recorded on 05 Jan 2026 at Apollo Child Clinic.',
   'reminder', TRUE, NOW() - INTERVAL '7 weeks',
   '20000000-0000-0000-0000-000000000003',
   (SELECT id FROM public.vaccines WHERE name = 'BCG')),

  -- Parent 3 (Meena) — missed alert for Ananya
  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000006',
   '⚠️ Missed Vaccination – Ananya',
   'Ananya''s DPT Booster was missed. Please schedule an appointment at your nearest health centre immediately.',
   'alert', FALSE, NOW() - INTERVAL '3 days',
   '20000000-0000-0000-0000-000000000004',
   (SELECT id FROM public.vaccines WHERE name = 'DPT-Booster')),

  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000006',
   '⚠️ Overdue: OPV Booster – Ananya',
   'Ananya''s OPV Booster is now overdue. Catch-up appointment available at City Care on 28-Feb-2026.',
   'alert', FALSE, NOW() - INTERVAL '1 day',
   '20000000-0000-0000-0000-000000000004',
   (SELECT id FROM public.vaccines WHERE name = 'OPV-Booster')),

  -- Admin broadcast
  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000004',
   '📢 National Immunization Week – April 2026',
   'The Government of India is conducting National Immunization Week from April 27 – May 3, 2026. Free vaccinations available at all PHCs.',
   'campaign', FALSE, NOW() - INTERVAL '5 days',
   NULL, NULL),

  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000005',
   '📢 National Immunization Week – April 2026',
   'The Government of India is conducting National Immunization Week from April 27 – May 3, 2026. Free vaccinations available at all PHCs.',
   'campaign', TRUE, NOW() - INTERVAL '5 days',
   NULL, NULL),

  (gen_random_uuid(),
   '00000000-0000-0000-0000-000000000006',
   '📢 National Immunization Week – April 2026',
   'The Government of India is conducting National Immunization Week from April 27 – May 3, 2026. Free vaccinations available at all PHCs.',
   'campaign', FALSE, NOW() - INTERVAL '5 days',
   NULL, NULL);

-- ─────────────────────────────────────────────
-- 9. VERIFICATION QUERIES — check counts
-- ─────────────────────────────────────────────
DO $$
DECLARE
  v_users       INT; v_hospitals INT; v_children INT;
  v_vaccs       INT; v_completed INT; v_appts INT; v_notifs INT;
BEGIN
  SELECT COUNT(*) INTO v_users     FROM public.users
    WHERE id IN ('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000006');
  SELECT COUNT(*) INTO v_hospitals FROM public.hospitals
    WHERE id IN ('10000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000003');
  SELECT COUNT(*) INTO v_children  FROM public.children
    WHERE id IN ('20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000004');
  SELECT COUNT(*) INTO v_vaccs     FROM public.child_vaccinations
    WHERE child_id IN ('20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000004');
  SELECT COUNT(*) INTO v_completed FROM public.child_vaccinations
    WHERE child_id IN ('20000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000004')
      AND status = 'completed';
  SELECT COUNT(*) INTO v_appts  FROM public.appointments;
  SELECT COUNT(*) INTO v_notifs FROM public.notifications;

  RAISE NOTICE '══════════════════════════════════';
  RAISE NOTICE ' SEED DATA SUMMARY';
  RAISE NOTICE '══════════════════════════════════';
  RAISE NOTICE ' Users    : %', v_users;
  RAISE NOTICE ' Hospitals: %', v_hospitals;
  RAISE NOTICE ' Children : %', v_children;
  RAISE NOTICE ' Vaccines (total records): %', v_vaccs;
  RAISE NOTICE ' Completed vaccinations  : %', v_completed;
  RAISE NOTICE ' Appointments: %', v_appts;
  RAISE NOTICE ' Notifications: %', v_notifs;
  RAISE NOTICE '══════════════════════════════════';
END $$;
