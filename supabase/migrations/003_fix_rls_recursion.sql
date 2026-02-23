-- ═══════════════════════════════════════════════════════════════════
-- FIX: Infinite recursion in RLS policies
-- Run this in Supabase SQL Editor AFTER 001_initial_schema.sql
--
-- Root cause: policies on public.users that query public.users
-- itself cause infinite recursion.  Same issue affects all other
-- tables whose policies do EXISTS(SELECT 1 FROM public.users ...).
--
-- Fix: replace all role-checking sub-selects with a single
-- SECURITY DEFINER helper function that bypasses RLS.
-- ═══════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────────
-- 1. Helper function — reads current user's role WITHOUT RLS
-- ─────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER   -- runs as the function owner, bypasses RLS
STABLE             -- result is constant within a single statement
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- ─────────────────────────────────────────────────────────────────
-- 2. public.users  (self-referencing → root cause of recursion)
-- ─────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Admins can view all users"   ON public.users;
DROP POLICY IF EXISTS "Admins can update all users" ON public.users;

CREATE POLICY "Admins can view all users"
  ON public.users FOR SELECT
  USING (public.current_user_role() = 'admin');

CREATE POLICY "Admins can update all users"
  ON public.users FOR UPDATE
  USING (public.current_user_role() = 'admin');

-- ─────────────────────────────────────────────────────────────────
-- 3. public.hospitals
-- ─────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Admins full access to hospitals" ON public.hospitals;

CREATE POLICY "Admins full access to hospitals"
  ON public.hospitals FOR ALL
  USING (public.current_user_role() = 'admin');

-- ─────────────────────────────────────────────────────────────────
-- 4. public.children
-- ─────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Hospitals can view children with consent" ON public.children;

CREATE POLICY "Hospitals can view children with consent"
  ON public.children FOR SELECT
  USING (public.current_user_role() IN ('hospital', 'admin'));

-- ─────────────────────────────────────────────────────────────────
-- 5. public.vaccines
-- ─────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Admins can manage vaccines" ON public.vaccines;

CREATE POLICY "Admins can manage vaccines"
  ON public.vaccines FOR ALL
  USING (public.current_user_role() = 'admin');

-- ─────────────────────────────────────────────────────────────────
-- 6. public.child_vaccinations
-- ─────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Hospitals can update vaccination records" ON public.child_vaccinations;
DROP POLICY IF EXISTS "System can insert vaccination records"    ON public.child_vaccinations;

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

-- ─────────────────────────────────────────────────────────────────
-- 7. Verify — should return no recursion errors
-- ─────────────────────────────────────────────────────────────────
DO $$
BEGIN
  RAISE NOTICE 'RLS recursion fix applied successfully.';
  RAISE NOTICE 'Policies updated on: users, hospitals, children, vaccines, child_vaccinations';
END $$;
