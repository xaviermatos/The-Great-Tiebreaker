# ⚖️ The Great Tiebreaker

An AI-powered decision science web app that helps break through tough life, career, personal, and financial crossroads using weighted pros & cons, interactive priority sliders, side-by-side comparison tables, SWOT matrices, and psychological stress tests.

> **Live Demo:** _[Add your deployed app link here]_

---

## ✨ Features

- **Decision Formulation Studio:** Enter any dilemma (`Option A vs Option B` auto-detection supported), personal context, and priorities—or start from curated decision templates.
- **Blind-Spot & Middle-Ground Suggestions:** AI-generated evaluation factors and overlooked "third path" alternatives before you run a full verdict.
- **The Tiebreaker Verdict & Live Priority Sliders:** Clear recommendation with confidence score, tipping point, reversal triggers, 24-hour next step, and interactive weight sliders that recalculate the winner in real time.
- **Weighted Pros & Cons Ledger:** Impact-weighted (`1–5`) advantages and risks with mitigation safeguards, category filters, and the ability to add your own custom factors.
- **Side-by-Side Comparison Matrix:** 1–10 scoring across key decision criteria multiplied by your custom weights.
- **Strategic SWOT Breakdown:** Strengths, Weaknesses, Opportunities, Threats, and an action plan for each option.
- **Gut Check & Stress-Test Lab:**
  - **Freud Coin Toss** interactive gut-instinct check
  - **12-Month Pre-Mortem & Devil's Advocate** AI failure-mode simulation and survival checklist
  - **Markdown & Print Export** for sharing or archiving decisions
- **Decision Journal (Guest + Cloud Sync):**
  - Save and track past decisions locally in the browser (`localStorage`) with no sign-in required
  - Sign in with **Google** to sync decisions privately across devices in **Cloud Firestore**, with one-click **Local-to-Cloud Transfer**
- **Responsive & Foldable Ready:** Adapts cleanly across narrow cover screens, tablets, desktops, and dual-screen/foldable displays (CSS Viewport Segments & safe-area support).

---

## 🔒 Security & Public Sharing Architecture

Built for safe public portfolio deployment:

- **Server-Side API Key Isolation:** `GEMINI_API_KEY` stays strictly on the Express backend and is never bundled into client code.
- **Multi-Layer Free Tier & BYOK Support:** Public visitors get 3 free AI analyses per 7 days (enforced server-side via trusted IP + `HttpOnly` HMAC-SHA256 signed cookies, persisted across restarts, with automatic refund on upstream errors) plus a configurable global daily circuit breaker (`MAX_DAILY_FREE_REQUESTS`). Visitors can paste and verify their own free Gemini API key (stored only in their browser) for unlimited usage and additional models.
- **Abuse & Injection Protections:** Server-side model lock for free usage, per-IP burst rate limiting on `/api/*`, strict payload/character limits, prompt-injection delimiter neutralization, safe HTTP security headers, and strict Cloud Firestore security rules (`firestore.rules`).

---

## 🛠️ Tech Stack

React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide React, Node.js, Express, Google GenAI SDK (Gemini), Firebase Auth & Cloud Firestore.

---

## 🚀 Getting Started Locally

### 1. Clone & Install

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and add your server-side Gemini API key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
MAX_DAILY_FREE_REQUESTS="150"
QUOTA_COOKIE_SECRET=""
```

> **Note:** Cloud Sync uses Firebase Web configuration in `firebase-applet-config.json` and security rules in `firestore.rules`. Update `firebase-applet-config.json` with your own Firebase project config if self-hosting.

### 3. Run in Development

```bash
npm run dev
```

The app and Express API server run together on `http://localhost:3000`.

### 4. Build & Run in Production

```bash
npm run build
npm start
```

---

## 📜 Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Express + Vite middleware dev server on port `3000` |
| `npm run build` | Builds the production React bundle into `dist/` |
| `npm start` | Runs the production Express server serving `dist/` and `/api/*` |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |

---

## 👤 Author

Created by **Xavier Matos**
