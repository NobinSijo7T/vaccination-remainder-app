// ──────────────────────────────────────────
// Children Store (Zustand)
// ──────────────────────────────────────────
import { create } from 'zustand';
import { childrenService } from '../services/childrenService';
import { vaccinationService } from '../services/vaccinationService';
import { Child, ChildVaccination, VaccinationStats } from '../types';

interface ChildrenStore {
  children: Child[];
  selectedChild: Child | null;
  vaccinations: Record<string, ChildVaccination[]>;
  stats: Record<string, VaccinationStats>;
  loading: boolean;
  error: string | null;
  // Actions
  fetchChildren: (parentId: string) => Promise<void>;
  addChild: (child: Omit<Child, 'id' | 'created_at'>) => Promise<Child>;
  updateChild: (childId: string, updates: Partial<Child>) => Promise<void>;
  deleteChild: (childId: string) => Promise<void>;
  selectChild: (child: Child | null) => void;
  fetchVaccinations: (childId: string) => Promise<void>;
  markVaccinationCompleted: (
    vaccinationId: string,
    details: Parameters<typeof vaccinationService.markCompleted>[1]
  ) => Promise<void>;
  fetchStats: (childId: string) => Promise<void>;
  reset: () => void;
}

export const useChildrenStore = create<ChildrenStore>((set, get) => ({
  children: [],
  selectedChild: null,
  vaccinations: {},
  stats: {},
  loading: false,
  error: null,

  fetchChildren: async (parentId) => {
    set({ loading: true, error: null });
    try {
      const children = await childrenService.getChildren(parentId);
      set({ children });
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  addChild: async (child) => {
    set({ loading: true, error: null });
    try {
      const newChild = await childrenService.addChild(child);
      set(state => ({ children: [newChild, ...state.children] }));
      return newChild;
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  updateChild: async (childId, updates) => {
    set({ loading: true, error: null });
    try {
      const updated = await childrenService.updateChild(childId, updates);
      set(state => ({
        children: state.children.map(c => c.id === childId ? updated : c),
        selectedChild: state.selectedChild?.id === childId ? updated : state.selectedChild,
      }));
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  deleteChild: async (childId) => {
    set({ loading: true });
    try {
      await childrenService.deleteChild(childId);
      set(state => ({ children: state.children.filter(c => c.id !== childId) }));
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  selectChild: (child) => set({ selectedChild: child }),

  fetchVaccinations: async (childId) => {
    set({ loading: true });
    try {
      const vaccinations = await vaccinationService.getChildVaccinations(childId);
      set(state => ({ vaccinations: { ...state.vaccinations, [childId]: vaccinations } }));
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ loading: false });
    }
  },

  markVaccinationCompleted: async (vaccinationId, details) => {
    set({ loading: true });
    try {
      const updated = await vaccinationService.markCompleted(vaccinationId, details);
      // Update the vaccination in the store
      set(state => {
        const newVaccinations = { ...state.vaccinations };
        for (const childId in newVaccinations) {
          newVaccinations[childId] = newVaccinations[childId].map(v =>
            v.id === vaccinationId ? { ...v, ...updated } : v
          );
        }
        return { vaccinations: newVaccinations };
      });
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  fetchStats: async (childId) => {
    try {
      const stats = await vaccinationService.getVaccinationStats(childId);
      set(state => ({ stats: { ...state.stats, [childId]: stats } }));
    } catch (err: any) {
      console.error(err);
    }
  },

  reset: () => set({ children: [], selectedChild: null, vaccinations: {}, stats: {} }),
}));
