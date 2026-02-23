// ──────────────────────────────────────────
// Authentication Service
// ──────────────────────────────────────────
import { UserProfile, UserRole } from '../types';
import { supabase } from './supabase';

export const authService = {
  /**
   * Sign up a new user via the `register-user` Edge Function which uses the
   * admin API to create the account with email_confirm: true — no confirmation
   * email is ever sent, so Supabase's free-tier email rate limit is never hit.
   */
  async signUp(email: string, password: string, name: string, role: UserRole, phone?: string) {
    const { data, error } = await supabase.functions.invoke('register-user', {
      body: { email, password, name, role, phone },
    });

    // data contains the parsed JSON body even on non-2xx responses.
    // Check it first so we surface the real error from the edge function,
    // not just the generic "Edge Function returned a non-2xx status code".
    if (data?.error) {
      throw new Error(data.error);
    }
    if (error) throw error;

    return data as { user_id: string };
  },

  /**
   * Sign in an existing user.
   */
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  /**
   * Sign out the current user.
   */
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  /**
   * Send a password reset email.
   */
  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'vaccinationapp://reset-password',
    });
    if (error) throw error;
  },

  /**
   * Fetch the full user profile from public.users.
   */
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return null;
    return data as UserProfile;
  },

  /**
   * Update the user profile.
   */
  async updateProfile(userId: string, updates: Partial<UserProfile>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    return data as UserProfile;
  },

  /**
   * Get the current active session.
   */
  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  /**
   * Subscribe to auth state changes.
   */
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
