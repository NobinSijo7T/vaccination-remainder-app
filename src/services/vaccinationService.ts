// ──────────────────────────────────────────
// Vaccination Service
// ──────────────────────────────────────────
import { ChildVaccination, VaccinationStats } from '../types';
import { supabase } from './supabase';

export const vaccinationService = {
  /**
   * Get all vaccinations for a child.
   */
  async getChildVaccinations(childId: string): Promise<ChildVaccination[]> {
    const { data, error } = await supabase
      .from('child_vaccinations')
      .select(`
        *,
        vaccine:vaccines(*),
        hospital:hospitals(id, name, city)
      `)
      .eq('child_id', childId)
      .order('due_date', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Get upcoming vaccinations (next 30 days) across all of a parent's children.
   */
  async getUpcomingVaccinations(parentId: string): Promise<ChildVaccination[]> {
    const today = new Date().toISOString().split('T')[0];
    const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('child_vaccinations')
      .select(`
        *,
        vaccine:vaccines(*),
        child:children(id, name, parent_id)
      `)
      .gte('due_date', today)
      .lte('due_date', in30Days)
      .eq('status', 'pending')
      .order('due_date', { ascending: true });

    if (error) throw error;

    // Filter by parent_id via join
    return (data ?? []).filter((v: any) => v.child?.parent_id === parentId);
  },

  /**
   * Mark a vaccination as completed.
   */
  async markCompleted(
    vaccinationId: string,
    details: {
      administered_date: string;
      hospital_id?: string;
      doctor_name?: string;
      batch_number?: string;
      certificate_url?: string;
      notes?: string;
    }
  ): Promise<ChildVaccination> {
    const { data, error } = await supabase
      .from('child_vaccinations')
      .update({ ...details, status: 'completed' })
      .eq('id', vaccinationId)
      .select('*, vaccine:vaccines(*), hospital:hospitals(id, name)')
      .single();
    if (error) throw error;
    return data;
  },

  /**
   * Upload vaccination certificate to Supabase Storage.
   */
  async uploadCertificate(vaccinationId: string, uri: string): Promise<string> {
    const fileName = `certificates/${vaccinationId}_${Date.now()}.jpg`;
    const response = await fetch(uri);
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();

    const { error } = await supabase.storage
      .from('vaccination-certificates')
      .upload(fileName, arrayBuffer, {
        contentType: 'image/jpeg',
        upsert: true,
      });
    if (error) throw error;

    const { data } = supabase.storage
      .from('vaccination-certificates')
      .getPublicUrl(fileName);
    return data.publicUrl;
  },

  /**
   * Get vaccination stats for a child.
   */
  async getVaccinationStats(childId: string): Promise<VaccinationStats> {
    const { data, error } = await supabase
      .from('child_vaccinations')
      .select('status')
      .eq('child_id', childId);

    if (error) throw error;

    const total = data?.length ?? 0;
    const completed = data?.filter(v => v.status === 'completed').length ?? 0;
    const pending = data?.filter(v => v.status === 'pending').length ?? 0;
    const missed = data?.filter(v => v.status === 'missed').length ?? 0;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, missed, completionPercentage };
  },

  /**
   * Get all vaccines (master list).
   */
  async getVaccines() {
    const { data, error } = await supabase
      .from('vaccines')
      .select('*')
      .order('recommended_age_weeks', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Get vaccination summary from view.
   */
  async getVaccinationSummary(parentId: string) {
    const { data, error } = await supabase
      .from('vaccination_summary')
      .select('*')
      .eq('parent_id', parentId);
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Hospital: update vaccination by hospital staff.
   */
  async hospitalUpdateVaccination(
    vaccinationId: string,
    updates: Partial<ChildVaccination>
  ) {
    const { data, error } = await supabase
      .from('child_vaccinations')
      .update(updates)
      .eq('id', vaccinationId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
