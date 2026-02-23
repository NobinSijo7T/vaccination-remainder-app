-- ═══════════════════════════════════════════════════════════════
-- Fix: Hospital & Admin users had no SELECT policy on child_vaccinations
--      → RLS silently returned empty arrays → all stats showed 0
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- Allow hospital staff and admins to read any vaccination record
-- (they already had UPDATE + INSERT; only SELECT was missing)
DROP POLICY IF EXISTS "Hospitals can view vaccination records" ON public.child_vaccinations;
CREATE POLICY "Hospitals can view vaccination records"
  ON public.child_vaccinations FOR SELECT
  USING (public.current_user_role() IN ('hospital', 'admin'));

-- Verify
DO $$
BEGIN
  RAISE NOTICE 'RLS fix applied:';
  RAISE NOTICE '  + Hospitals/Admins can now SELECT from child_vaccinations';
END $$;
