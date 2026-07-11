# MediCare AI - Smart Medication Management

MediCare AI is a modern, responsive, and AI-powered medication tracking and health monitoring web application. Designed with simple navigation and high-contrast visuals, it helps patients manage their daily medication schedules, log vital metrics, and automatically alerts caregivers in case of critical readings or missed doses.

## 🚀 Features

* **Smart Medication Reminders**: Schedule daily medications, track dosages, set specific times, and log intake status (Taken, Pending, Missed) with interactive animations.
* **Health Metrics Logging**: Monitor blood pressure, blood sugar levels, and heart rate. High vital readings trigger instant visual warnings and caregiver alert notifications.
* **AI Adherence Risk Analyzer**: Evaluates missed dose history using a GSAP-animated risk gauge to gauge patient adherence risks and recommend interventions.
* **Supabase Integration**: Uses Supabase Auth for secure user registration/login and PostgreSQL database tables for storing schedules and health vitals with row-level security.
* **Polished UX/UI**: Employs responsive Tailwind CSS styling, dark/light theme toggling, smooth page transitions via GSAP, and intuitive Lucide icons.

---

## 🛠️ Tech Stack

* **Frontend**: HTML5, Vanilla JavaScript, CSS3
* **Styling**: Tailwind CSS (via CDN)
* **Animations**: GSAP (GreenSock Animation Platform)
* **Icons**: Lucide Icons
* **Backend Database & Auth**: Supabase (PostgreSQL & Supabase Auth SDK)

---

## 📂 Project Structure

```text
├── .env                  # Supabase environment configuration (ignored by git)
├── .gitignore            # Git ignore file
├── README.md             # Project documentation (this file)
├── LICENSE               # License terms
├── index.html            # Landing / welcome page
├── login.html            # User login view
├── register.html         # User registration view
├── dashboard.html        # Smart patient dashboard
├── medications.html      # Medicine schedule management
├── health.html           # Health vitals monitoring
├── ai.html               # AI risk prediction interface
├── css/
│   └── styles.css        # Custom styles and dark-mode helpers
├── js/
│   ├── app.js            # Supabase client setup & auth guard
│   ├── auth.js           # Signup, login, & logout handlers
│   ├── medication.js     # Medication scheduling CRUD operations
│   ├── health.js         # Health metrics logging operations
│   ├── ai.js             # Risk-level evaluation logic
│   └── reminder.js       # Popup reminder scheduler
└── supabase/
    └── migrations/
        └── 20260711000000_init.sql  # Database tables & RLS policies
```

---

## ⚙️ Setup & Installation

### 1. Database Migrations (Supabase Dashboard)
1. Go to your [Supabase Dashboard](https://supabase.com/).
2. Navigate to the **SQL Editor** on the left menu.
3. Click **New Query**.
4. Open the SQL file: `supabase/migrations/20260711000000_init.sql`.
5. Copy its contents, paste them into the query editor, and click **Run**.
6. This will automatically set up the `medications` and `health_records` tables and enable Row-Level Security (RLS) policies for user data privacy.

### 2. Configure Environment variables
Create or update your `.env` file in the root of the project with your Supabase credentials:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
```

*(Note: The frontend code reads your configuration parameters dynamically from `js/app.js` using your project credentials)*

### 3. Running Locally
Simply open the `index.html` file in any modern web browser or run an HTTP server of your choice:

Using Python (Python 3.x required):
```bash
python -m http.server 8080
```

Using Node.js (via `npx`):
```bash
npx live-server
```

Open your browser at `http://localhost:8080` (or the port specified by your local server) to run the application.

---

## 🔒 Security (Row Level Security)

Row-Level Security (RLS) is enabled on all tables in the PostgreSQL database. This ensures that users can only query, insert, edit, or delete data linked specifically to their own authenticated user ID. Caregivers can view logs based on the user's configuration.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
