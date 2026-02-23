// ──────────────────────────────────────────
// Admin Service
// ──────────────────────────────────────────
import { UserProfile } from '../types';
import { supabase } from './supabase';

export const adminService = {
  /**
   * Get all users with optional role filter.
   */
  async getAllUsers(role?: string): Promise<UserProfile[]> {
    let query = supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    if (role) query = query.eq('role', role);
    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Suspend or reactivate a user.
   */
  async updateUserStatus(userId: string, suspended: boolean): Promise<void> {
    // In production, use Supabase Admin API or Edge Function
    const { error } = await supabase
      .from('users')
      .update({ suspended } as any)
      .eq('id', userId);
    if (error) throw error;
  },

  /**
   * Get system-wide statistics.
   */
  async getSystemStats() {
    const [usersResult, hospitalsResult, vaccinationsResult, childrenResult] = await Promise.all([
      supabase.from('users').select('role', { count: 'exact' }),
      supabase.from('hospitals').select('approval_status', { count: 'exact' }),
      supabase.from('child_vaccinations').select('status'),
      supabase.from('children').select('id', { count: 'exact' }),
    ]);

    const users = usersResult.data ?? [];
    const hospitals = hospitalsResult.data ?? [];
    const vaccinations = vaccinationsResult.data ?? [];

    const totalParents = users.filter(u => u.role === 'parent').length;
    const totalHospitals = hospitals.length;
    const approvedHospitals = hospitals.filter(h => h.approval_status === 'approved').length;
    const pendingHospitals = hospitals.filter(h => h.approval_status === 'pending').length;
    const totalVaccinations = vaccinations.length;
    const completedVaccinations = vaccinations.filter(v => v.status === 'completed').length;
    const completionRate = totalVaccinations > 0
      ? Math.round((completedVaccinations / totalVaccinations) * 100)
      : 0;

    return {
      totalUsers: users.length,
      totalParents,
      totalHospitals,
      approvedHospitals,
      pendingHospitals,
      totalChildren: childrenResult.count ?? 0,
      totalVaccinations,
      completedVaccinations,
      completionRate,
    };
  },

  /**
   * Get pending hospital registrations for approval.
   */
  async getPendingHospitals() {
    const { data, error } = await supabase
      .from('hospitals')
      .select('*, user:users(name, email, phone)')
      .eq('approval_status', 'pending')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Approve or reject a hospital registration.
   */
  async approveHospital(hospitalId: string, approved: boolean): Promise<void> {
    const { error } = await supabase
      .from('hospitals')
      .update({ approval_status: approved ? 'approved' : 'rejected' })
      .eq('id', hospitalId);
    if (error) throw error;
  },

  /**
   * Get vaccination coverage by recent months (for chart).
   */
  async getVaccinationCoverage() {
    const { data, error } = await supabase
      .from('child_vaccinations')
      .select('status, administered_date')
      .eq('status', 'completed')
      .not('administered_date', 'is', null)
      .order('administered_date', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
};
