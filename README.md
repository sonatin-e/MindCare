# MindCare — Student Emotional Well-Being & Stress Support

**MindCare** is a full-stack web application aligned with **UN Sustainable Development Goal 3 (Good Health and Well-Being)**, built to help college students monitor daily emotional well-being, manage academic stress, practice mindfulness, and access mental wellness resources.

## Application Structure

```text
/
├── server.ts                          # Express server + Vite middleware & API routes
├── server/
│   ├── gemini.ts                      # Server-side @google/genai wellness chat & safety guardrails
│   └── moodStore.ts                   # File-backed mood persistence (data/mood-entries.json)
├── src/
│   ├── App.tsx                        # Main workspace shell, sidebar navigation, mobile drawer
│   ├── index.css                      # Tailwind CSS v4 styles, typography, reduced-motion rules
│   ├── types/
│   │   └── wellness.ts                # Shared TypeScript interfaces
│   ├── services/
│   │   ├── moodRepository.ts          # Repository abstraction + Express API implementation
│   │   └── firebaseAdapter.example.ts # Ready-to-enable Firebase Auth & Firestore adapter template
│   └── components/
│       ├── DashboardView.tsx          # Welcome banner, wellness metrics, stress chart, recent entries
│       ├── MoodTrackerView.tsx        # Mood selector, 1–10 stress scale, tags, journal & history
│       ├── AiChatbotView.tsx          # Gemini AI wellness companion with crisis detection & disclaimers
│       ├── MindfulnessView.tsx        # Guided breathing exercises, meditation timer, grounding tools
│       └── ResourceCenterView.tsx     # Educational articles, professional support, emergency contacts
├── .env.example                       # Environment variable template
├── index.html                         # Entry HTML with Google Fonts & metadata
└── package.json                       # Scripts & dependencies
```

## Required & Optional Environment Variables

Copy `.env.example` to `.env` when running outside AI Studio:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Yes** (for AI Chatbot) | Google Gemini API key kept strictly on the Express backend (`process.env.GEMINI_API_KEY`). |
| `APP_URL` | Optional | Public URL where the app is hosted (defaults to `http://localhost:3000`). |
| `PORT` | Optional | Server port (defaults to `3000`). |
| `VITE_FIREBASE_*` | Optional | Client Firebase config variables if enabling the optional Firestore + Auth adapter. |

## Running the Project

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Set `GEMINI_API_KEY` in `.env` (or via **Settings > Secrets** in AI Studio).
3. **Start development server (Express + Vite on port 3000):**
   ```bash
   npm run dev
   ```
4. **Build and run for production:**
   ```bash
   npm run build
   npm start
   ```

## Deploying to GitHub Pages

1. Push this repository to GitHub (make sure your default branch is `main`).
2. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included `.github/workflows/deploy-pages.yml` workflow builds the Vite static bundle (`dist/`) with relative asset paths (`base: './'`) and deploys it automatically.

> **Important Note for GitHub Pages:** GitHub Pages only serves static HTML/CSS/JS—it cannot run the Node.js/Express server (`server.ts`) or keep `GEMINI_API_KEY` secret. On GitHub Pages alone, Dashboard, Mood Tracker (using browser `localStorage`), Mindfulness, and Resource Center all work automatically. To enable the **AI Wellness Companion** on a GitHub Pages site, deploy `server.ts` to a Node.js host (such as Render, Railway, or Cloud Run) with `GEMINI_API_KEY` set, and add `VITE_API_BASE_URL` as a GitHub Repository Variable under **Settings → Secrets and variables → Actions → Variables**.

## Extending with Firebase Authentication & Firestore

Mood persistence in `src/services/moodRepository.ts` is built behind a `MoodRepository` interface (`listEntries`, `createEntry`, `deleteEntry`). To switch from the local Express store to Firebase Auth + Cloud Firestore:

1. Install the Firebase SDK: `npm install firebase`.
2. Provision a Firebase project with **Firestore** and **Google Authentication**.
3. Set the `VITE_FIREBASE_*` variables in `.env`.
4. Wire `src/services/firebaseAdapter.example.ts` into `src/services/moodRepository.ts` and deploy user-scoped Firestore security rules (`request.auth.uid == userId`).
