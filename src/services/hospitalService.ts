// ──────────────────────────────────────────
// Hospital Service
// ──────────────────────────────────────────
import { Hospital } from '../types';
import { supabase } from './supabase';

export const hospitalService = {
  /**
   * Get all approved hospitals (for parents browsing).
   */
  async getApprovedHospitals(): Promise<Hospital[]> {
    const { data, error } = await supabase
      .from('hospitals')
      .select('*')
      .eq('approval_status', 'approved')
      .order('name', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Get all hospitals (admin view).
   */
  async getAllHospitals(): Promise<Hospital[]> {
    const { data, error } = await supabase
      .from('hospitals')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Get a hospital by its linked user_id.
   */
  async getHospitalByUserId(userId: string): Promise<Hospital | null> {
    const { data, error } = await supabase
      .from('hospitals')
      .select('*')
      .eq('user_id', userId)
      .single();
    if (error) return null;
    return data;
  },

  /**
   * Get a single hospital.
   */
  async getHospital(hospitalId: string): Promise<Hospital | null> {
    const { data, error } = await supabase
      .from('hospitals')
      .select('*')
      .eq('id', hospitalId)
      .single();
    if (error) return null;
    return data;
  },

  /**
   * Create / register a new hospital.
   */
  async createHospital(hospital: Omit<Hospital, 'id' | 'created_at' | 'approval_status'>): Promise<Hospital> {
    const { data, error } = await supabase
      .from('hospitals')
      .insert({ ...hospital, approval_status: 'pending' })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  /**
   * Update hospital profile.
   */
  async updateHospital(hospitalId: string, updates: Partial<Hospital>): Promise<Hospital> {
    const { data, error } = await supabase
      .from('hospitals')
      .update(updates)
      .eq('id', hospitalId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  /**
   * Admin: approve or reject a hospital.
   */
  async updateApprovalStatus(hospitalId: string, status: Hospital['approval_status']): Promise<void> {
    const { error } = await supabase
      .from('hospitals')
      .update({ approval_status: status })
      .eq('id', hospitalId);
    if (error) throw error;
  },

  /**
   * Search hospitals by city or name.
   */
  async searchHospitals(query: string): Promise<Hospital[]> {
    const { data, error } = await supabase
      .from('hospitals')
      .select('*')
      .eq('approval_status', 'approved')
      .or(`name.ilike.%${query}%,city.ilike.%${query}%`);
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Get nearby hospitals by bounding box coordinates.
   */
  async getNearbyHospitals(lat: number, lng: number, radiusKm = 25): Promise<Hospital[]> {
    // Simple bounding-box approximation (1° ≈ 111 km)
    const delta = radiusKm / 111;
    const { data, error } = await supabase
      .from('hospitals')
      .select('*')
      .eq('approval_status', 'approved')
      .gte('latitude', lat - delta)
      .lte('latitude', lat + delta)
      .gte('longitude', lng - delta)
      .lte('longitude', lng + delta);
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Hospital dashboard: get all children vaccinated at this hospital.
   */
  async getHospitalVaccinationRecords(hospitalId: string) {
    const { data, error } = await supabase
      .from('child_vaccinations')
      .select(`
        *,
        vaccine:vaccines(name, full_name),
        child:children(id, name, dob, gender)
      `)
      .eq('hospital_id', hospitalId)
      .order('administered_date', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Get appointments for a hospital.
   */
  async getHospitalAppointments(hospitalId: string, date?: string) {
    let query = supabase
      .from('appointments')
      .select(`
        *,
        child:children(id, name, dob),
        vaccine:vaccines(name, full_name)
      `)
      .eq('hospital_id', hospitalId)
      .order('scheduled_date', { ascending: true });

    if (date) query = query.eq('scheduled_date', date);

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },
};
