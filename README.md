# 💉 Child Vaccination Reminder App

A full-stack mobile application for tracking and managing childhood vaccinations, built with **Expo (React Native + TypeScript)** and **Supabase**.

Supports 3 user roles: **Parent/Caregiver**, **Hospital Management**, and **Admin**, covering the India National Immunization Programme (NIP) schedule of 25 vaccines.

---

## 📱 Features

| Role | Key Features |
|------|-------------|
| **Parent** | Dashboard · Multi-child management · Vaccination schedule (filter by status) · Vaccination records · Nearby hospitals map · Awareness articles · Push notifications |
| **Hospital** | Dashboard · Vaccination entry · Appointment management · Certificate generation · Reports & analytics |
| **Admin** | User management · Hospital approval/rejection · System analytics · Mass notification control |

---

## 🛠 Tech Stack

- **Expo SDK 54** (TypeScript, EAS Build)
- **React Navigation** v6 — Stack + Bottom Tabs
- **Supabase** — Auth, PostgreSQL, Storage, Edge Functions
- **Zustand** — Global state management
- **react-native-maps** — Google Maps integration
- **react-native-chart-kit** — Charts & analytics
- **expo-notifications** — Push reminders
- **expo-location**, **expo-image-picker**, **expo-file-system**, **expo-sharing**

---

## 🚀 Setup Guide

### 1. Prerequisites

```bash
node >= 18
npm >= 9
Expo CLI: npm install -g expo-cli
```

### 2. Clone & Install Dependencies

```bash
cd vaccination
npm install

# Install the date picker (requires Expo managed install)
npx expo install @react-native-community/datetimepicker
```

### 3. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Note your **Project URL** and **anon/public key** from Settings → API

### 4. Run the Database Migration

In the Supabase Dashboard → SQL Editor, paste and run the contents of:

```
supabase/migrations/001_initial_schema.sql
```

This creates all 8 tables, RLS policies, the vaccination schedule RPC, and seeds 25 NIP vaccines.

### 5. Create Storage Buckets

In Supabase Dashboard → Storage, create these public buckets:

- `children-photos`
- `vaccination-certificates`
- `hospital-documents`

### 6. Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 7. Google Maps API Key

1. Enable **Maps SDK for Android** and **Maps SDK for iOS** in [Google Cloud Console](https://console.cloud.google.com)
2. Replace `YOUR_GOOGLE_MAPS_ANDROID_API_KEY` in `app.json`
3. For iOS, add your key to `app.json` under `expo.ios.config.googleMapsApiKey`

### 8. Run the App

```bash
# Start Expo dev server
npx expo start

# Or run directly on Android
npx expo run:android

# Or iOS (macOS only)
npx expo run:ios
```

---

## ☁️ Supabase Edge Functions

Located in `supabase/functions/`:

| Function | Purpose |
|----------|---------|
| `send-notification` | Sends batch Expo push notifications |
| `send-sms` | Sends SMS via Twilio |
| `scheduled-reminders` | Daily cron — marks missed vaccines & sends reminders |

### Deploy Edge Functions

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Deploy all functions
supabase functions deploy send-notification
supabase functions deploy send-sms
supabase functions deploy scheduled-reminders
```

### Configure Function Secrets

```bash
supabase secrets set TWILIO_ACCOUNT_SID=ACxxxxxx
supabase secrets set TWILIO_AUTH_TOKEN=your-auth-token
supabase secrets set TWILIO_FROM_NUMBER=+1xxxxxxxxxx
```

### Schedule Daily Reminders (pg_cron)

In Supabase SQL Editor:

```sql
select cron.schedule(
  'daily-vaccination-reminders',
  '0 8 * * *',   -- 8 AM UTC daily
  $$
    select net.http_post(
      url := 'https://your-project-ref.supabase.co/functions/v1/scheduled-reminders',
      headers := '{"Authorization": "Bearer YOUR_SERVICE_ROLE_KEY"}'::jsonb
    );
  $$
);
```

---

## 📁 Project Structure

```
vaccination/
├── App.tsx                          # Root entry point
├── app.json                         # Expo config (plugins, permissions)
├── .env                             # Supabase keys (git-ignored)
├── src/
│   ├── types/index.ts               # All TypeScript interfaces
│   ├── theme/index.ts               # Colors, Typography, Spacing
│   ├── constants/index.ts           # 25 NIP vaccines, awareness articles
│   ├── services/                    # Supabase API layer (6 services)
│   ├── stores/                      # Zustand stores (auth, children, notifications)
│   ├── utils/index.ts               # Date, status, formatting helpers
│   ├── components/common/           # 10 shared UI components
│   ├── navigation/                  # 5 navigators (App, Auth, Parent, Hospital, Admin)
│   └── screens/
│       ├── auth/                    # Onboarding, Login, Register, ForgotPassword
│       ├── parent/                  # 14 parent screens
│       ├── hospital/                # 9 hospital screens
│       └── admin/                   # 7 admin screens
└── supabase/
    ├── migrations/001_initial_schema.sql
    └── functions/
        ├── send-notification/
        ├── send-sms/
        └── scheduled-reminders/
```

---

## 🔐 User Roles & Permissions

| Action | Parent | Hospital | Admin |
|--------|--------|----------|-------|
| Manage own children | ✅ | ❌ | ❌ |
| View vaccination schedule | ✅ | ✅ | ✅ |
| Record vaccination | ❌ | ✅ | ❌ |
| Approve hospitals | ❌ | ❌ | ✅ |
| View all users | ❌ | ❌ | ✅ |
| Send mass notifications | ❌ | ❌ | ✅ |

---

## 🌐 India NIP Vaccine Schedule (25 Vaccines)

BCG · OPV 0 · Hepatitis B (Birth) · OPV 1/2/3 · Pentavalent 1/2/3 · Rotavirus 1/2/3 · PCV 1/2/Booster · IPV · MR 1/2 · JE 1/2 · Vitamin A · DPT Booster 1/2 · Td 10yr · Td 16yr

---

## 📄 License

MIT
