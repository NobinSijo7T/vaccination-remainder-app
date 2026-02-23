-- ═══════════════════════════════════════════════════
-- Child Vaccination Reminder App – Supabase Schema
-- Run this in your Supabase SQL Editor
-- ═══════════════════════════════════════════════════

-- ─────────────────────────────────
-- 1. USERS (extends auth.users)
-- ─────────────────────────────────
CREATE TABLE public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  phone       TEXT,
  role        TEXT NOT NULL DEFAULT 'parent' CHECK (role IN ('parent','hospital','admin')),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all users"
  ON public.users FOR SELECT
  USING (public.current_user_role() = 'admin');

CREATE POLICY "Admins can update all users"
  ON public.users FOR UPDATE
  USING (public.current_user_role() = 'admin');

-- Trigger: auto-create user profile on sign-up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'parent')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper: get current user's role bypassing RLS (prevents infinite recursion in policies)
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql SECURITY DEFINER STABLE
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- ─────────────────────────────────
-- 2. HOSPITALS
-- ─────────────────────────────────
CREATE TABLE public.hospitals (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES public.users(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  address             TEXT NOT NULL,
  city                TEXT NOT NULL,
  state               TEXT NOT NULL,
  latitude            DOUBLE PRECISION,
  longitude           DOUBLE PRECISION,
  contact_phone       TEXT,
  contact_email       TEXT,
  timings             TEXT DEFAULT 'Mon-Sat: 9AM-5PM',
  hospital_type       TEXT NOT NULL DEFAULT 'government' CHECK (hospital_type IN ('government','private','ngo')),
  available_vaccines  TEXT[] DEFAULT '{}',
  approval_status     TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending','approved','rejected','suspended')),
  rating              NUMERIC(2,1),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved hospitals"
  ON public.hospitals FOR SELECT
  USING (approval_status = 'approved');

CREATE POLICY "Hospital users can view own record"
  ON public.hospitals FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Hospital users can update own record"
  ON public.hospitals FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Hospital users can insert own record"
  ON public.hospitals FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins full access to hospitals"
  ON public.hospitals FOR ALL
  USING (public.current_user_role() = 'admin');

-- ─────────────────────────────────
-- 3. CHILDREN
-- ─────────────────────────────────
CREATE TABLE public.children (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  dob          DATE NOT NULL,
  gender       TEXT NOT NULL CHECK (gender IN ('male','female','other')),
  blood_group  TEXT,
  photo_url    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can manage own children"
  ON public.children FOR ALL
  USING (parent_id = auth.uid());

CREATE POLICY "Hospitals can view children with consent"
  ON public.children FOR SELECT
  USING (public.current_user_role() IN ('hospital', 'admin'));

-- ─────────────────────────────────
-- 4. VACCINES (master data)
-- ─────────────────────────────────
CREATE TABLE public.vaccines (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    TEXT NOT NULL,
  full_name               TEXT NOT NULL,
  recommended_age_weeks   INTEGER NOT NULL,
  recommended_age_label   TEXT NOT NULL,
  description             TEXT,
  diseases_prevented      TEXT[] DEFAULT '{}',
  dose_number             INTEGER NOT NULL DEFAULT 1,
  doses_required          INTEGER NOT NULL DEFAULT 1,
  category                TEXT NOT NULL,
  color                   TEXT DEFAULT '#0EA5E9',
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.vaccines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view vaccines"
  ON public.vaccines FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage vaccines"
  ON public.vaccines FOR ALL
  USING (public.current_user_role() = 'admin');

-- ─────────────────────────────────────────────
-- 5. CHILD VACCINATIONS (vaccination records)
-- ─────────────────────────────────────────────
CREATE TABLE public.child_vaccinations (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id          UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  vaccine_id        UUID NOT NULL REFERENCES public.vaccines(id),
  due_date          DATE NOT NULL,
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','missed')),
  administered_date DATE,
  hospital_id       UUID REFERENCES public.hospitals(id),
  doctor_name       TEXT,
  batch_number      TEXT,
  certificate_url   TEXT,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (child_id, vaccine_id)
);

ALTER TABLE public.child_vaccinations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view child vaccinations"
  ON public.child_vaccinations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.children
      WHERE id = child_vaccinations.child_id AND parent_id = auth.uid()
    )
  );

CREATE POLICY "Parents can update vaccination status"
  ON public.child_vaccinations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.children
      WHERE id = child_vaccinations.child_id AND parent_id = auth.uid()
    )
  );

CREATE POLICY "Hospitals can update vaccination records"
  ON public.child_vaccinations FOR UPDATE
  USING (public.current_user_role() IN ('hospital', 'admin'));

CREATE POLICY "System can insert vaccination records"
  ON public.child_vaccinations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.children
      WHERE id = child_vaccinations.child_id AND parent_id = auth.uid()
    )
    OR public.current_user_role() IN ('hospital', 'admin')
  );

-- ─────────────────────────────────
-- 6. NOTIFICATIONS
-- ─────────────────────────────────
CREATE TABLE public.notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  message    TEXT NOT NULL,
  type       TEXT NOT NULL DEFAULT 'reminder' CHECK (type IN ('reminder','alert','campaign','emergency')),
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  sent_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  child_id   UUID REFERENCES public.children(id),
  vaccine_id UUID REFERENCES public.vaccines(id)
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can mark notifications read"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

-- ─────────────────────────────────
-- 7. APPOINTMENTS
-- ─────────────────────────────────
CREATE TABLE public.appointments (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id      UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  child_id         UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  vaccine_id       UUID NOT NULL REFERENCES public.vaccines(id),
  scheduled_date   DATE NOT NULL,
  scheduled_time   TIME NOT NULL,
  status           TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled','no_show')),
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own appointments"
  ON public.appointments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.children
      WHERE id = appointments.child_id AND parent_id = auth.uid()
    )
  );

CREATE POLICY "Hospitals can manage appointments"
  ON public.appointments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.hospitals
      WHERE id = appointments.hospital_id AND user_id = auth.uid()
    )
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
  );

-- ─────────────────────────────────
-- 8. PUSH NOTIFICATION TOKENS
-- ─────────────────────────────────
CREATE TABLE public.push_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  token      TEXT NOT NULL,
  platform   TEXT NOT NULL CHECK (platform IN ('ios','android')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, token)
);

ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own push tokens"
  ON public.push_tokens FOR ALL
  USING (user_id = auth.uid());

-- ─────────────────────────────────
-- 9. VACCINE SEED DATA (National Immunization Schedule)
-- ─────────────────────────────────
INSERT INTO public.vaccines (name, full_name, recommended_age_weeks, recommended_age_label, description, diseases_prevented, dose_number, category, color) VALUES
  ('BCG', 'Bacillus Calmette-Guérin', 0, 'At Birth', 'Protects against Tuberculosis.', ARRAY['Tuberculosis'], 1, 'At Birth', '#0EA5E9'),
  ('OPV-0', 'Oral Polio Vaccine Birth Dose', 0, 'At Birth', 'Birth dose Oral Polio Vaccine.', ARRAY['Poliomyelitis'], 1, 'At Birth', '#10B981'),
  ('Hep B-0', 'Hepatitis B Birth Dose', 0, 'At Birth', 'Prevents chronic Hepatitis B infection.', ARRAY['Hepatitis B'], 1, 'At Birth', '#F59E0B'),
  ('Pentavalent-1', 'Pentavalent Vaccine Dose 1', 6, '6 Weeks', 'Protects against 5 diseases: DPT + HepB + Hib.', ARRAY['Diphtheria','Pertussis','Tetanus','Hepatitis B','Hib'], 1, '6 Weeks', '#8B5CF6'),
  ('OPV-1', 'Oral Polio Vaccine Dose 1', 6, '6 Weeks', 'First dose of OPV.', ARRAY['Poliomyelitis'], 2, '6 Weeks', '#10B981'),
  ('Rotavirus-1', 'Rotavirus Vaccine Dose 1', 6, '6 Weeks', 'Protects against Rotavirus diarrhoea.', ARRAY['Rotavirus Diarrhoea'], 1, '6 Weeks', '#EC4899'),
  ('PCV-1', 'Pneumococcal Conjugate Vaccine Dose 1', 6, '6 Weeks', 'Protects against pneumococcal diseases.', ARRAY['Pneumonia','Meningitis'], 1, '6 Weeks', '#F97316'),
  ('Pentavalent-2', 'Pentavalent Vaccine Dose 2', 10, '10 Weeks', 'Second dose of Pentavalent Vaccine.', ARRAY['Diphtheria','Pertussis','Tetanus','Hepatitis B','Hib'], 2, '10 Weeks', '#8B5CF6'),
  ('OPV-2', 'Oral Polio Vaccine Dose 2', 10, '10 Weeks', 'Second dose of OPV.', ARRAY['Poliomyelitis'], 3, '10 Weeks', '#10B981'),
  ('Rotavirus-2', 'Rotavirus Vaccine Dose 2', 10, '10 Weeks', 'Second dose of Rotavirus Vaccine.', ARRAY['Rotavirus Diarrhoea'], 2, '10 Weeks', '#EC4899'),
  ('Pentavalent-3', 'Pentavalent Vaccine Dose 3', 14, '14 Weeks', 'Third dose of Pentavalent Vaccine.', ARRAY['Diphtheria','Pertussis','Tetanus','Hepatitis B','Hib'], 3, '14 Weeks', '#8B5CF6'),
  ('OPV-3', 'Oral Polio Vaccine Dose 3', 14, '14 Weeks', 'Third dose of OPV.', ARRAY['Poliomyelitis'], 4, '14 Weeks', '#10B981'),
  ('Rotavirus-3', 'Rotavirus Vaccine Dose 3', 14, '14 Weeks', 'Third dose of Rotavirus Vaccine.', ARRAY['Rotavirus Diarrhoea'], 3, '14 Weeks', '#EC4899'),
  ('PCV-2', 'Pneumococcal Conjugate Vaccine Dose 2', 14, '14 Weeks', 'Second dose of PCV.', ARRAY['Pneumonia','Meningitis'], 2, '14 Weeks', '#F97316'),
  ('IPV-1', 'Inactivated Polio Vaccine Dose 1', 14, '14 Weeks', 'Injectable Polio Vaccine.', ARRAY['Poliomyelitis'], 1, '14 Weeks', '#06B6D4'),
  ('MR-1', 'Measles-Rubella Vaccine Dose 1', 39, '9 Months', 'Protects against Measles and Rubella.', ARRAY['Measles','Rubella'], 1, '9 Months', '#EF4444'),
  ('JE-1', 'Japanese Encephalitis Vaccine Dose 1', 39, '9 Months', 'Protects against Japanese Encephalitis.', ARRAY['Japanese Encephalitis'], 1, '9 Months', '#D97706'),
  ('Vitamin A', 'Vitamin A Supplementation 1st Dose', 39, '9 Months', 'Prevents Vitamin A deficiency.', ARRAY['Vitamin A Deficiency'], 1, '9 Months', '#F59E0B'),
  ('PCV-Booster', 'Pneumococcal Conjugate Vaccine Booster', 52, '12 Months', 'Booster dose of PCV.', ARRAY['Pneumonia','Meningitis'], 3, '12 Months', '#F97316'),
  ('DPT-Booster', 'DPT Booster Dose', 78, '16-24 Months', 'Booster for DPT.', ARRAY['Diphtheria','Pertussis','Tetanus'], 4, '16-24 Months', '#7C3AED'),
  ('OPV-Booster', 'Oral Polio Vaccine Booster', 78, '16-24 Months', 'Booster dose of OPV.', ARRAY['Poliomyelitis'], 5, '16-24 Months', '#10B981'),
  ('MR-2', 'Measles-Rubella Vaccine Dose 2', 78, '16-24 Months', 'Second dose for Measles-Rubella.', ARRAY['Measles','Rubella'], 2, '16-24 Months', '#EF4444'),
  ('JE-2', 'Japanese Encephalitis Vaccine Dose 2', 78, '16-24 Months', 'Second dose of JE vaccine.', ARRAY['Japanese Encephalitis'], 2, '16-24 Months', '#D97706'),
  ('DPT-2nd Booster', 'DPT Second Booster', 260, '5-6 Years', 'Second booster for school-age children.', ARRAY['Diphtheria','Pertussis','Tetanus'], 5, '5-6 Years', '#7C3AED'),
  ('OPV-2nd Booster', 'Oral Polio Vaccine 2nd Booster', 260, '5-6 Years', 'Second booster of OPV.', ARRAY['Poliomyelitis'], 6, '5-6 Years', '#10B981');

-- ─────────────────────────────────────────────────────────────────
-- Function: generate_vaccination_schedule(child_id, dob)
-- Automatically creates child_vaccination records from DOB
-- ─────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.generate_vaccination_schedule(p_child_id UUID, p_dob DATE)
RETURNS VOID AS $$
DECLARE
  v_vaccine RECORD;
  v_due_date DATE;
  v_status TEXT;
BEGIN
  FOR v_vaccine IN SELECT * FROM public.vaccines LOOP
    v_due_date := p_dob + (v_vaccine.recommended_age_weeks * INTERVAL '1 week');
    IF v_due_date < CURRENT_DATE THEN
      v_status := 'missed';
    ELSE
      v_status := 'pending';
    END IF;
    
    INSERT INTO public.child_vaccinations (child_id, vaccine_id, due_date, status)
    VALUES (p_child_id, v_vaccine.id, v_due_date, v_status)
    ON CONFLICT (child_id, vaccine_id) DO NOTHING;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────────────────────────
-- Function: update_missed_vaccinations()
-- Called by cron to mark past-due records as missed
-- ─────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.update_missed_vaccinations()
RETURNS INTEGER AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE public.child_vaccinations
  SET status = 'missed'
  WHERE status = 'pending'
    AND due_date < CURRENT_DATE;
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────────────────────────
-- View: vaccination_summary
-- An aggregated view for dashboard stats per child
-- ─────────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW public.vaccination_summary AS
SELECT
  c.id          AS child_id,
  c.name        AS child_name,
  c.parent_id,
  COUNT(cv.id)                                           AS total_vaccines,
  COUNT(cv.id) FILTER (WHERE cv.status = 'completed')   AS completed,
  COUNT(cv.id) FILTER (WHERE cv.status = 'pending')     AS pending,
  COUNT(cv.id) FILTER (WHERE cv.status = 'missed')      AS missed,
  ROUND(
    COUNT(cv.id) FILTER (WHERE cv.status = 'completed')::NUMERIC /
    NULLIF(COUNT(cv.id), 0) * 100, 1
  ) AS completion_percentage,
  MIN(cv.due_date) FILTER (WHERE cv.status = 'pending') AS next_due_date
FROM public.children c
LEFT JOIN public.child_vaccinations cv ON cv.child_id = c.id
GROUP BY c.id, c.name, c.parent_id;

-- Storage buckets
-- Run these separately or via Supabase Dashboard:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('vaccination-certificates', 'vaccination-certificates', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('hospital-documents', 'hospital-documents', false);
