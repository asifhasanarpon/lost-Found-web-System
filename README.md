# FindIt Hub — Full-Stack Lost & Found Management System (v2.1)

A complete, production-ready **Lost & Found Web System** featuring:
* **Full Authentication System:** User Registration (Sign Up), Login (Sign In via Email or Phone), Session Tokens, and Password Hashing (PBKDF2).
* **Pre-configured Demo Account:** 1-Click login for Demo User.
* **Smart Community Feed:** Browse, search, filter, and view items in **Card Grid** or **Compact List** view.
* **Ownership Verification & Anti-Fraud Claims:** Submit proof of ownership, review leads, and approve resolutions.
* **Admin Dashboard:** Item moderation, status toggling, CSV spreadsheet & JSON backups.
* **Modern Aesthetic UI:** Glassmorphism, dark/light mode, mobile responsive, Plus Jakarta Sans typography.
* **Node.js + Express Backend:** Resilient atomic storage, automatic port re-binding, serverless-ready for Vercel.

---

## Demo Account (Instant 1-Click Access)

| Role | Identifier (Email / Phone) | Password |
|---|---|---|
| **Demo User** | `user@campus.edu` or `+8801964581171` | `password123` |

*Users can also register any new personal account with their own name, email, Bangladeshi mobile number, and password!*

---

## Developer & Creator Information

* **Developer:** **MD. Asif Hasan Arpon** (Lead Full-Stack Developer)
* **Phone / Contact:** `+8801518971934`
* **WhatsApp:** `01618971934` ([https://wa.me/8801618971934](https://wa.me/8801618971934))
* **Email:** `asifhasanarpon21@gmail.com`
* **Facebook:** [https://www.facebook.com/asif.hasan.arpon.2024](https://www.facebook.com/asif.hasan.arpon.2024)
* **Instagram:** [https://www.instagram.com/_404vibes_faa/](https://www.instagram.com/_404vibes_faa/)
* **LinkedIn:** [https://www.linkedin.com/in/asif-hasan-arpon-91002a306/](https://www.linkedin.com/in/asif-hasan-arpon-91002a306/)
* **Location:** Dhaka, Bangladesh

---

## Folder Structure

```text
lost-Found-web-System/
├── api/
│   └── index.js                 # Vercel Serverless API Entrypoint
├── public/                      # Frontend Application
│   ├── css/
│   │   └── styles.css           # Custom Modern Styling & Glassmorphism
│   ├── js/
│   │   └── app.js               # Frontend Logic, Auth & Offline Resilience
│   └── index.html               # Main Portal UI (Feed, Claims, Admin, Auth)
├── server/                      # Backend Node.js / Express Server
│   ├── controllers/
│   │   ├── authController.js    # Register, Login, Me, Demo & Logout Handlers
│   │   └── itemController.js    # CRUD, Stats & Claim Verification Logic
│   ├── data/
│   │   ├── dbHelper.js          # Atomic DB Reader/Writer & Resilience Layer
│   │   ├── db.json              # Local Database Persistence
│   │   └── seedData.js          # Initial Seed Items & Demo Users
│   ├── routes/
│   │   ├── authRoutes.js        # Auth REST Endpoints (/api/auth/*)
│   │   └── apiRoutes.js         # REST API Endpoints (/api/items, /api/stats)
│   └── server.js                # Express App Server with Auto Port Binding
├── .env.example                 # Environment Variables Template
├── .gitignore
├── package.json                 # Dependencies & Run Scripts
├── vercel.json                  # Vercel Full-Stack Routing Config
└── README.md
```

---

## Local Execution in VS Code

1. Open this folder in **Visual Studio Code**.
2. Open the Terminal (`Ctrl + ~`) and install dependencies:
   ```bash
   npm install
   ```
3. Start the Full-Stack Server:
   ```bash
   npm start
   ```
4. Open **`http://localhost:5000`** in your browser.

---

## Authentication API Endpoints

* `POST /api/auth/register` — Create new user account (name, email, phone, password).
* `POST /api/auth/login` — Sign in with email or phone and password.
* `GET  /api/auth/me` — Verify active bearer token session.
* `POST /api/auth/logout` — Invalidate session token.
* `POST /api/auth/demo/:role` — Fast 1-click demo login (`user`).

---

## How to Push to GitHub & Deploy on Vercel

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Complete Full-Stack Lost and Found Web System with Auth & Modern UI"
   git branch -M main
   git remote add origin https://github.com/<your-username>/lost-Found-web-System.git
   git push -u origin main --force
   ```

2. **Deploy on Vercel:**
   - Go to [https://vercel.com](https://vercel.com) and click **Add New -> Project**.
   - Import your **`lost-Found-web-System`** repository.
   - Click **Deploy** (No extra configuration needed — `vercel.json` is pre-configured).
