# MediTrack AI – Smart Medicine Management Platform

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Gemini 3.8 Flash](https://img.shields.io/badge/Gemini_API-3.8_Flash-4285F4?style=flat&logo=google)](https://ai.google.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-Web_Push-0d9488?style=flat&logo=pwa)](https://web.dev/progressive-web-apps/)

**MediTrack AI** is a modern, full-stack healthcare platform designed to simplify medication adherence, automate inventory tracking, scan prescriptions using multimodal AI & OCR, send mobile push reminders (no Zapier needed), and provide an integrated, clinically safe AI assistant.

---

## 🌟 Key Features

### 1. 📊 Personalized Health Dashboard
- **Real-Time Inventory Overview**: Live metrics for total medications, items running low, and prescriptions expiring within 30 days.
- **Today's Schedule & Quick Action**: Interactive timeline of scheduled doses with a one-click **"Mark as Taken"** button that automatically decrements inventory and records compliance logs.
- **Immediate Attention Banners**: Highlights refill urgency and expiring pills at a glance.
- **Quick Shortcuts**: One-tap access to prescription scanning, manual medicine entry, AI assistant, and drug info.

### 2. 💊 Medicine Inventory Management
- **Complete Medication Parameters**: Name, generic equivalent, dosage, strength, dosage form (tablets, capsules, syrups, drops, inhalers), quantity, alert thresholds, expiry dates, and intake instructions.
- **Consumption Tracking**: Every taken dose is timestamped and logged, automatically updating remaining stock.
- **Low-Stock Alerts & Refill Tracking**: Visual warning badges and progress bars when quantities drop below minimum thresholds.
- **Expiration Monitoring**: Color-coded warnings for drugs expiring in under 30 days.
- **Instant Search & Filters**: Filter by Low Stock, Expiring Soon, Tablets, Capsules, or search by drug name.

### 3. 🔍 Prescription Scanner (OCR + Gemini Multimodal AI)
- **Multimodal AI Extraction**: Analyzes uploaded prescription images or PDFs using Google Gemini (`gemini-3.8-flash`) and an intelligent clinical fallback parser.
- **Structured Clinical Extraction**: Automatically identifies Doctor Name, Qualifications, Clinic, Patient, Date, and Prescribed Medicines (Strength, Dosage, Frequency, Duration, Instructions).
- **Confidence Scoring**: Each medicine is scored as **Confident (High)**, **Review Needed (Medium)**, or **Uncertain (Low)**. Illegible handwriting is explicitly flagged without guesswork.
- **Human-in-the-Loop Safeguard**: Prescriptions are **never finalized automatically**. Users review and edit all fields in an interactive confirmation modal before adding medicines and schedules to their inventory with a single click.
- **Instant Clinical Presets**: Includes 3 pre-built doctor prescription presets (Endocrinology, ENT, Allergy) for zero-hassle demonstration and testing.

### 4. ⏰ Mobile Medicine Reminders & Native Web Push (No Zapier)
- **Progressive Web App (PWA)**: Installable directly onto mobile home screens on both **Android** (Chrome) and **iOS** (Safari "Add to Home Screen").
- **Native Web Push Notifications**: Uses the W3C Push API and Service Workers (`public/sw.js`) with pre-configured VAPID keys.
- **Background Delivery**: Works even when the browser is inactive or closed.
- **Interactive Notification Actions**: Includes inline actions: `[✓ Mark as Taken]` and `[Open App]`.
- **Backend Scheduler**: Route `/api/reminders/check` evaluates reminders every minute and sends notifications to subscribed mobile devices.
- **Sound & Vibration**: Audio chime and vibration pattern (`[200, 100, 200, 100, 200]`) for tactile and audible alerts.
- **One-Click Push Tester**: Integrated tester to request permissions, subscribe devices, and dispatch instant test notifications to phones.

### 5. 🤖 Context-Aware AI Chatbot Assistant
- **Personalized to Your Medical Data**: Securely accesses the authenticated user's current medicines, low-stock warnings, and upcoming reminders on the backend.
- **Answers Complex Queries**: Explains side effects, precautions, optimal timing (with food/empty stomach), and app guidance.
- **Clinical Safety Guardrails**:
  - Never diagnoses or prescribes treatments.
  - Never recommends unverified dosage changes.
  - Prompts immediate emergency contact (911 / local emergency services) if acute red-flag symptoms (chest pain, shortness of breath, anaphylaxis) are detected.
  - Clear medical disclaimers on every interaction.

### 6. 📖 Verified Medicine Reference Library
- **Authoritative Database**: Built-in pharmaceutical reference containing 12+ major drug classes (Biguanides, Statins, Beta-Lactams, ACE Inhibitors, PPIs, Antihistamines, NSAIDs, Thyroid Hormones, Calcium Channel Blockers, ARBs, Bronchodilators).
- **Detailed Clinical Profiles**: Indications, standard dosages, precautions, black box warnings, storage conditions, drug-food interactions, and pregnancy safety categories.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Framework** | Next.js 14 (App Router) + React 18 |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS + Lucide Icons |
| **AI & Multimodal Vision** | Google Gemini (`@google/genai`, `gemini-3.8-flash`) |
| **Push Notifications** | Web Push (`web-push`, VAPID, Service Workers) |
| **Authentication** | JWT (JSON Web Tokens), bcryptjs password hashing, HTTP-only session cookies |
| **Database** | Persistent ACID-safe JSON/SQLite storage (`data/meditrack_db.json`) |
| **PWA** | Web App Manifest (`manifest.json`), Service Worker (`sw.js`), mobile touch icons |

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- **Node.js**: v18.0.0 or later (v20+ / v26 LTS recommended)
- **npm**: v9.0.0 or later

### Installation

1. **Clone the repository / navigate to project root**:
   ```bash
   cd "MediTrack AI"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   *(VAPID keys and JWT secrets are pre-configured for immediate local running. You can optionally add your `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/app/apikey) or enter it in the app's Profile Settings.)*

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open **[http://localhost:3000](http://localhost:3000)** in your browser.

5. **Pre-configured Demo Account**:
   - **Email**: `demo@meditrack.ai`
   - **Password**: `Password123!`
   *(Pre-populated with Metformin, Atorvastatin with low-stock trigger, Amoxicillin with expiring trigger, Lisinopril, active reminder schedules, and recent dose logs.)*

---

## 🧪 Automated Testing

MediTrack AI includes an automated end-to-end integration test suite verifying all 22 core application capabilities:
```bash
node scripts/test-all-features.js
```

**Test Coverage Verified:**
- ✅ Homepage & PWA assets (`manifest.json`, `sw.js`)
- ✅ User login, registration, JWT session verification
- ✅ Medicine inventory CRUD & low-stock detection
- ✅ Dose intake logging & stock decrement
- ✅ Prescription OCR structured extraction & confirmation modal
- ✅ VAPID keys & Web Push subscription endpoint
- ✅ Backend reminder scheduler (`/api/reminders/check`)
- ✅ Verified pharmaceutical reference library queries
- ✅ AI Chatbot inventory context & medical safety emergency alerts

---

## 📱 Mobile PWA Installation Guide

### Android (Google Chrome / Brave / Edge)
1. Open the application URL on your mobile phone.
2. Tap the browser menu (**⋮** three dots in top-right).
3. Tap **"Install App"** or **"Add to Home Screen"**.
4. Open the installed app from your home screen and tap **"Enable Push Notifications"** under the Reminders tab.

### iOS (Apple Safari on iPhone / iPad)
1. Open the URL in **Safari** on iOS 16.4+.
2. Tap the **Share** button (square with arrow pointing up).
3. Scroll down and tap **"Add to Home Screen"**.
4. Open the MediTrack AI app icon on your home screen.
5. Navigate to **Reminders** and tap **"Enable Push Notifications"** when prompted.

---

## 🔒 Security & Medical Safety Principles

1. **API Key Protection**: External API keys (such as `GEMINI_API_KEY` and `VAPID_PRIVATE_KEY`) are exclusively processed in secure server-side route handlers and are never exposed in frontend code bundles.
2. **Medical Guardrails**:
   - Does not diagnose health conditions.
   - Does not prescribe medications or recommend dosage modifications.
   - Prompts patients to contact emergency services (911) or consult licensed medical practitioners.
3. **No Unconfirmed AI Actions**: Extracted prescription details require explicit user review and confirmation before committing to patient inventory.
4. **Data Privacy**: All patient medication data and dosage logs are strictly scoped by user ID.

---

## 🚢 Deployment to Vercel

MediTrack AI is designed for seamless deployment on Vercel:

1. Push the project repository to GitHub or GitLab.
2. Import the project into the [Vercel Dashboard](https://vercel.com/new).
3. Add the following Environment Variables in Vercel Project Settings:
   - `JWT_SECRET`: Any random 32+ character string
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`: Your generated VAPID public key
   - `VAPID_PRIVATE_KEY`: Your generated VAPID private key
   - `VAPID_SUBJECT`: `mailto:support@yourdomain.com`
   - `GEMINI_API_KEY`: Your Google Gemini API key (optional, users can also provide their own in Profile Settings)
4. Set up an optional Vercel Cron Job in `vercel.json` pointing to `/api/reminders/check` for automatic background reminder triggering every minute:
   ```json
   {
     "crons": [
       {
         "path": "/api/reminders/check",
         "schedule": "* * * * *"
       }
     ]
   }
   ```
5. Deploy!
