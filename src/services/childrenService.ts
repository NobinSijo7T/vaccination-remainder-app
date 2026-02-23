// ──────────────────────────────────────────
// Children Service
// ──────────────────────────────────────────
import { differenceInMonths, differenceInYears } from 'date-fns';
import { Child } from '../types';
import { supabase } from './supabase';

export const childrenService = {
  /**
   * Fetch all children for the logged-in parent.
   */
  async getChildren(parentId: string): Promise<Child[]> {
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('parent_id', parentId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(enrichChild);
  },

  /**
   * Get a single child by ID.
   */
  async getChild(childId: string): Promise<Child | null> {
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('id', childId)
      .single();
    if (error) return null;
    return enrichChild(data);
  },

  /**
   * Add a new child and generate their vaccination schedule.
   */
  async addChild(child: Omit<Child, 'id' | 'created_at'>): Promise<Child> {
    const { data, error } = await supabase
      .from('children')
      .insert(child)
      .select()
      .single();
    if (error) throw error;

    // Auto-generate vaccination schedule via DB function
    await supabase.rpc('generate_vaccination_schedule', {
      p_child_id: data.id,
      p_dob: data.dob,
    });

    return enrichChild(data);
  },

  /**
   * Update child details.
   */
  async updateChild(childId: string, updates: Partial<Child>): Promise<Child> {
    const { data, error } = await supabase
      .from('children')
      .update(updates)
      .eq('id', childId)
      .select()
      .single();
    if (error) throw error;
    return enrichChild(data);
  },

  /**
   * Delete a child record (cascades vaccination records).
   */
  async deleteChild(childId: string): Promise<void> {
    const { error } = await supabase.from('children').delete().eq('id', childId);
    if (error) throw error;
  },

  /**
   * Upload child photo to Supabase Storage.
   */
  async uploadPhoto(childId: string, uri: string): Promise<string> {
    const fileName = `children/${childId}_${Date.now()}.jpg`;
    const response = await fetch(uri);
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();

    const { error } = await supabase.storage.from('avatars').upload(fileName, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    });
    if (error) throw error;

    const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
    return data.publicUrl;
  },
};

/**
 * Enrich child object with computed age fields.
 */
function enrichChild(child: any): Child {
  const dob = new Date(child.dob);
  const now = new Date();
  return {
    ...child,
    age_years: differenceInYears(now, dob),
    age_months: differenceInMonths(now, dob),
  };
}
