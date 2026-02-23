// ──────────────────────────────────────────
// Auth Store (Zustand)
// ──────────────────────────────────────────
import { create } from 'zustand';
import { authService } from '../services/authService';
import { UserProfile, UserRole } from '../types';

interface AuthStore {
  user: UserProfile | null;
  session: any | null;
  loading: boolean;
  initialized: boolean;
  // Actions
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  signUp: (email: string, password: string, name: string, role: UserRole, phone?: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  setUser: (user: UserProfile | null) => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  session: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    set({ loading: true });
    try {
      const session = await authService.getSession();
      if (session?.user) {
        const profile = await authService.getProfile(session.user.id);
        set({ user: profile, session, initialized: true });
      } else {
        set({ initialized: true });
      }
    } catch (err) {
      console.error('Auth init error:', err);
      set({ initialized: true });
    } finally {
      set({ loading: false });
    }

    // Listen to auth changes
    authService.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const profile = await authService.getProfile(session.user.id);
        set({ user: profile, session });
      } else if (event === 'SIGNED_OUT') {
        set({ user: null, session: null });
      } else if (event === 'TOKEN_REFRESHED') {
        set({ session });
      }
    });
  },

  signIn: async (email, password) => {
    set({ loading: true });
    try {
      const { session, user } = await authService.signIn(email, password);
      const profile = await authService.getProfile(user!.id);
      if (!profile) throw new Error('User profile not found');
      set({ user: profile, session });
      return profile;
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (email, password, name, role, phone) => {
    set({ loading: true });
    try {
      // register-user edge function creates the account with email_confirm: true
      // (no confirmation email sent), then we sign in immediately.
      await authService.signUp(email, password, name, role, phone);
      const { session, user } = await authService.signIn(email, password);
      const profile = await authService.getProfile(user!.id);
      set({ user: profile, session });
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await authService.signOut();
      set({ user: null, session: null });
    } finally {
      set({ loading: false });
    }
  },

  resetPassword: async (email: string) => {
    await authService.resetPassword(email);
  },

  updateProfile: async (updates: Partial<UserProfile>) => {
    const { user } = get();
    if (!user) return;
    const updated = await authService.updateProfile(user.id, updates);
    set({ user: updated });
  },

  setUser: (user) => set({ user }),
}));
