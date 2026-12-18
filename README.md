# ⚖️ The Great Tiebreaker

An AI-powered decision science web app that helps break through tough life, career, personal, and financial crossroads using weighted pros & cons, interactive priority sliders, side-by-side comparison tables, SWOT matrices, and psychological stress tests.

### 👉 [Launch The Great Tiebreaker](https://ai.studio/apps/89445bd2-92dd-4cda-95f6-862b4c0aa59f?fullscreenApplet=true)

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
- **Multi-Layer Free Tier & BYOK Support:** Public visitors get 3 free AI analyses per 7 days (enforced server-side via trusted IP + `HttpOnly` HMAC-SHA256 signed cookies, persisted across restarts, with automatic refund on upstream errors) plus a global daily circuit breaker. Visitors can paste and verify their own free Gemini API key (stored only in their browser) for unlimited usage and additional models.
- **Abuse & Injection Protections:** Server-side model lock for free usage, per-IP burst rate limiting on `/api/*`, strict payload/character limits, prompt-injection delimiter neutralization, safe HTTP security headers, and strict Cloud Firestore security rules (`firestore.rules`).

---

## 🛠️ Tech Stack

React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide React, Node.js, Express, Google GenAI SDK (Gemini), Firebase Auth & Cloud Firestore.

---

## 👤 Author

Created by **Xavier Matos**
