// ─────────────────────────────────────────────
// Core Types for Child Vaccination Reminder App
// ─────────────────────────────────────────────

export type UserRole = 'parent' | 'hospital' | 'admin';

export type VaccineStatus = 'pending' | 'completed' | 'missed';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type NotificationType = 'reminder' | 'alert' | 'campaign' | 'emergency';

export type Gender = 'male' | 'female' | 'other';

export interface UserProfile {
  id: string;
  name: string;
  full_name?: string;   // alias used by some screens (maps to name)
  email: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  push_token?: string | null;
  created_at: string;
}

export interface Child {
  id: string;
  parent_id: string;
  name: string;
  dob: string; // ISO date string YYYY-MM-DD
  gender: Gender;
  blood_group: string | null;
  photo_url: string | null;
  created_at: string;
  // computed
  age_months?: number;
  age_years?: number;
}

export interface Vaccine {
  id: string;
  name: string;
  full_name?: string;              // full / long name
  recommended_age_weeks: number; // age in weeks
  recommended_age_label: string; // e.g. "6 weeks", "3 months"
  description: string;
  diseases_prevented: string[];
  doses_required: number;
  dose_number: number;
  category: string; // BCG, Pentavalent, etc.
  color?: string;                 // display color hex
}

export interface ChildVaccination {
  id: string;
  child_id: string;
  vaccine_id: string;
  due_date: string;
  status: VaccineStatus;
  administered_date: string | null;
  hospital_id: string | null;
  doctor_name: string | null;
  administered_by?: string | null; // alias for doctor_name used in some screens
  batch_number: string | null;
  certificate_url: string | null;
  notes: string | null;
  created_at: string;
  // joins
  vaccine?: Vaccine;
  hospital?: Hospital;
  child?: Child;
}

export interface Hospital {
  id: string;
  user_id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  contact_phone: string;
  contact_email: string;
  // convenience aliases (some screens use shorter names)
  phone?: string;
  email?: string;
  type?: string;
  website?: string | null;
  pincode?: string | null;
  registration_number?: string | null;
  description?: string | null;
  timings: string;
  hospital_type: 'government' | 'private' | 'ngo';
  available_vaccines: string[];
  approval_status: ApprovalStatus;
  rating: number | null;
  is_open_now: boolean | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  sent_at: string;
  child_id: string | null;
  vaccine_id: string | null;
}

export interface AppointmentSlot {
  id: string;
  hospital_id: string;
  child_id: string;
  vaccine_id: string;
  scheduled_date: string;
  scheduled_time: string;
  // aliases used in some screens
  appointment_date?: string;
  time_slot?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  notes: string | null;
  created_at: string;
  // joins
  child?: Child;
  vaccine?: Vaccine;
  hospital?: Hospital;
  parent?: UserProfile;
}

export interface VaccinationStats {
  total: number;
  completed: number;
  pending: number;
  missed: number;
  completionPercentage: number;
}

export interface DashboardData {
  children: Child[];
  upcomingVaccinations: ChildVaccination[];
  completedVaccinations: ChildVaccination[];
  missedVaccinations: ChildVaccination[];
  stats: VaccinationStats;
  nextVaccine: ChildVaccination | null;
  daysUntilNext: number | null;
}

export interface AuthState {
  user: UserProfile | null;
  session: any | null;
  loading: boolean;
  initialized: boolean;
}

export interface RootStackParamList {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  // Parent
  ParentTabs: undefined;
  AddChild: undefined;
  EditChild: { childId: string };
  ChildDetail: { childId: string };
  VaccinationDetail: { childVaccinationId: string };
  VaccinationHistory: { childId: string };
  AddVaccinationRecord: { childId: string; vaccineId?: string };
  NearbyHospitals: undefined;
  HospitalDetail: { hospitalId: string };
  AwarenessArticle: { articleId: string };
  Notifications: undefined;
  Profile: undefined;
  // Hospital
  HospitalTabs: undefined;
  AppointmentDetail: { appointmentId: string };
  ChildRecordDetail: { childId: string };
  AddVaccinationEntry: { childId: string };
  GenerateCertificate: { childVaccinationId: string };
  HospitalReports: undefined;
  // Admin
  AdminTabs: undefined;
  UserDetail: { userId: string };
  HospitalApproval: { hospitalId: string };
  SystemAnalytics: undefined;
  SendNotification: undefined;
}
