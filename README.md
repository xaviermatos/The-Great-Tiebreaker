<div align="center">

# ⚖️ The Great Tiebreaker

### AI-Powered Decision Science & Structured Trade-Off Studio

[![Launch Live App](https://img.shields.io/badge/Launch_Live_App-2563EB?style=for-the-badge)](https://ai.studio/apps/89445bd2-92dd-4cda-95f6-862b4c0aa59f?fullscreenApplet=true)

![React 19](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=flat-square&logo=googlegemini&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-DD2C00?style=flat-square&logo=firebase&logoColor=white)

*When logic stalls and minds divide, weigh the evidence clearly and make your call with confidence.*

**[Open The Great Tiebreaker Online →](https://ai.studio/apps/89445bd2-92dd-4cda-95f6-862b4c0aa59f?fullscreenApplet=true)**

</div>

---

## 📖 Overview

Important life, career, financial, and personal choices rarely have a single obvious answer—and standard pros-and-cons lists often fail because they treat minor conveniences the same as major risks. **The Great Tiebreaker** turns messy dilemmas into clear, structured comparisons so you can see what truly tips the scale.

Enter your question, candidate choices, personal circumstances, and priorities, and the app generates a multi-angle decision breakdown: an executive verdict with live priority sliders, impact-weighted pros and cons with risk mitigations, a side-by-side scoring matrix, a SWOT breakdown, and psychological stress tests. Whether you are comparing job offers, weighing a major purchase, or choosing a strategic direction, every factor stays transparent and adjustable to what matters most to you.

---

## 🚀 Try It Online

Launch the live app directly in your browser: **[https://ai.studio/apps/89445bd2-92dd-4cda-95f6-862b4c0aa59f?fullscreenApplet=true](https://ai.studio/apps/89445bd2-92dd-4cda-95f6-862b4c0aa59f?fullscreenApplet=true)**

- **Instant Guest Mode:** Start right away with no account required—type your own dilemma, load a sample decision template, or take the built-in 1-minute interactive walkthrough. Guest decisions save automatically in your browser.
- **Public Free Tier:** Visitors receive **3 free AI analyses every 7 days** out of the box.
- **Bring Your Own Free Gemini Key (Optional):** Add and verify your own free Gemini API key in **AI Key & Settings** (stored locally in your browser) to unlock unlimited tiebreaks and additional Gemini models.
- **Optional Google Sign-In & Cloud Sync:** Sign in with Google to save, update, and manage your decision journal privately across devices in Cloud Firestore—including a one-click banner to transfer any locally saved decisions into your cloud account.

---

## ✨ Key Features

### ⚖️ Decision Formulation & Blind-Spot Discovery
- **Smart Dilemma Studio:** Enter up to 5 candidate choices along with personal context and priorities—or type `"Option A vs Option B"` to auto-detect and fill your choices.
- **Sample Decision Precedents:** Explore curated career, financial, and lifestyle decision templates to test the full workflow in one click.
- **Blind-Spot & Middle-Ground Suggestions:** Generate overlooked evaluation factors and creative "third path" compromise options before running a full verdict.

### 🏆 Multi-Framework Analysis & Live Recalculation
- **The Tiebreaker Verdict & Priority Sliders:** Highlights the recommended path, confidence level, crucial tipping point, reversal triggers, "What If?" stress-test scenarios, and a concrete 24-hour next step—with interactive priority sliders (`1x–5x`) that recalculate the winner live.
- **Weighted Pros & Cons Ledger:** Impact-weighted (`1–5`) advantages and risks paired with mitigation safeguards, category filters, net score tallies, and custom user-added factors.
- **Side-by-Side Comparison Matrix:** Scores every choice from `1–10` across key decision factors, multiplied by your priority weights, with clear row winners and weighted totals.
- **Strategic SWOT Breakdown:** Maps internal Strengths & Weaknesses alongside external Opportunities & Threats with a tailored action plan per option.

### 🧪 Gut Check, Stress Tests & Exports
- **Intuitive Gut Check & Freud Coin Toss:** Pairs a targeted reflection prompt with an interactive coin-flip exercise to surface your gut instinct.
- **12-Month Pre-Mortem & Devil's Advocate:** Simulates how the winning choice could fail a year from now, flags cognitive biases, and produces a concrete survival checklist.
- **Dossier Export:** Copy your full analysis as clean Markdown or print a formatted decision dossier to review with partners or mentors.

### 📚 Decision Journal & Adaptive Layout
- **Local & Cloud Decision Journal:** Search and filter past decisions (`In Deliberation` vs. `Adjudicated`), record your final chosen path and personal notes, and transfer guest records to Cloud Firestore upon Google Sign-In.
- **Responsive & Foldable-Ready UI:** Adapts cleanly across narrow cover screens, tablets, desktops, and dual-screen foldable displays with safe-area padding and hinge-aware split layouts.

---

## 🔒 Security & Public Sharing Architecture

| Safeguard | How It Works |
| --- | --- |
| **Server-Side API Key Isolation** | The app's Gemini API key stays strictly on the Express backend and is never bundled into frontend code. Key verification requires a visitor-supplied key and never falls back to the server key. |
| **Multi-Layer Free Quota & Circuit Breaker** | Free visitor usage (3 uses / 7 days) is enforced on the server using both trusted client IP and an `HttpOnly`, HMAC-SHA256-signed cookie, backed by a daily global request cap and automatic quota refund if an upstream AI call fails. |
| **Free-Tier Model Lock & Rate Limiting** | Requests using the shared public server key are locked server-side to the lightweight `gemini-3.1-flash-lite` model; higher-tier models unlock only with a visitor's own key. All `/api/*` routes enforce per-IP burst rate limiting and strict JSON payload caps. |
| **Input Validation & Prompt Protection** | All text fields enforce strict type and length limits on both client and server, strip control characters, and isolate untrusted user inputs from system instructions. Error responses are sanitized so internal details are never exposed. |
| **Hardened Cloud Firestore & Auth Rules** | Default-deny security rules require verified Google sign-in, strict document ID and field allowlists, size bounds, and server timestamps so every signed-in user can only access their own private decisions, while owner analytics stay locked down without exposing personal emails in the repository. |
| **Safe Browser Headers & Repo Hygiene** | Sets safe HTTP security headers (`nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`) compatible with embeds and Google Sign-In popups, and keeps environment files and local quota state excluded from version control. |

---

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide React |
| **Backend** | Node.js, Express |
| **AI Engine** | Google GenAI SDK (Gemini) |
| **Auth & Database** | Firebase Authentication (Google Sign-In), Cloud Firestore |

---

## 👤 Author

Created by **Xavier Matos**
