# Claw Point
# Claw Point 🦀

Claw Point is a customer-support training simulator. Trainees pick a support role (e-commerce, SaaS, retail, call
center, travel & hospitality, healthcare admin, or fintech) and a skill focus (empathy, de-escalation, grammar &
tone, policy communication, escalation judgement, troubleshooting, upselling), then practice against an AI-played
customer and get scored on the transcript.
**Customer-support training simulator, with Ashter the mascot as your coach.**

Mascot: **Ashter**, a 2D coach character who narrates feedback and remarks on score trends.

🔗 **Live app:** [claw-point.netlify.app](https://claw-point.netlify.app)

## Features
Claw Point lets support agents practice real customer conversations before they handle real customers. You pick a
support role and a skill to work on, then chat with an AI-played customer who has a mood, a channel, and a hidden
goal. When the session ends, Ashter scores how you did, says what went well, and suggests what to improve.

- **Practice** — a scenario library, a custom scenario builder (issue, customer name, hidden goal, mood, channel,
  difficulty, skill focus), and a branching CRM routing game with a written response and escalation-judgement step.
- **Learning Path** — a six-stage guided module (understand the complaint → open the ticket → handle the situation →
  escalate → resolve → close), ending in a certificate of completion once every stage is done.
- **Score trends & history** — a home dashboard tracking score trends over time, coach remarks from Ashter, and a
  replay/reflect view of every past session's transcript and QA report.
- Programmed customer names: Jude, Claire, Winnie, Davina, Judith, Emmanuella, Godseal — plus a custom name option.
---

## Tech Stack
## ✨ Features

TanStack Start (React 19 + TanStack Router) on Vite, deployed to Netlify. AI role-play and scoring run through
Anthropic Claude via Netlify AI Gateway from TanStack server functions. Profile, session history, and learning-path
progress persist in Netlify Blobs, keyed by a per-browser ID.
### 🎭 Role & skill personalization
Pick the support role you're training for:
**E-commerce · SaaS · Retail · Call center · Travel & Hospitality · Healthcare admin · Fintech**

Then pick a skill to focus on:
**Empathy · De-escalation · Grammar & tone · Policy communication · Escalation judgement · Troubleshooting · Upselling**

### 💬 Practice
- **Scenario library:** ready-made customer situations, played by the customers Jude, Claire, Winnie, Davina,
  Judith, Emmanuella and Godseal.
- **Custom scenario builder:** set up your own scenario:
  - **Subject:** what the issue is
  - **Customer name:** one from the list above, or a custom name
  - **Hidden goal:** what the customer actually wants
  - **Mood:** Angry, Upset, Confused, Hopeful, Curious, Neutral, Firm or Impatient
  - **Channel:** Chat, Email or Phone-text
  - **Difficulty:** Easy, Medium or Hard
  - **Skill focus**
- **CRM branching game:** an interactive ticket workflow that works like a real CRM system. Each case has five
  steps:
  1. Route the ticket to the right department
  2. Diagnose the sub-issue
  3. Write your reply to the customer
  4. Decide whether to escalate
  5. Write a closing note

### 🧭 Learning Path
A six-stage training module that follows a ticket from start to finish:

| Stage | Focus |
|-------|-------|
| 1 · Understand | Understand the customer's complaint |
| 2 · Open the ticket | Open the ticket correctly |
| 3 · Handle the situation | Handle the situation |
| 4 · Escalation | Judge when to escalate |
| 5 · Resolve | Resolve the issue |
| 6 · Close the ticket | Close the ticket |

Finish every stage to earn a 🎓 **Certificate of Completion** showing you're ready for real-world support work.

### 📊 QA scoring & feedback
After each simulation you get a QA report that scores you on:
accuracy, completeness, empathy, tone, grammar, resolution, policy compliance, and next steps.

The report also includes a root-cause analysis, a recommendation, an example rewrite of a weak reply, a
professional-communication checklist, and a personal note from Ashter.

### 📈 Score trends, replay & reflect
- The home dashboard shows how many sessions you've done, your average score, and a chart of your score trend,
  with remarks and recommendations from Ashter.
- **Replay & Reflect:** go back to any past session to reread the transcript and its QA report.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | [TanStack Start](https://tanstack.com/start) (React 19 + TanStack Router) |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 + an inline pastel gradient theme |
| Charts | Chart.js + react-chartjs-2 |
| AI | Anthropic Claude via [Netlify AI Gateway](https://docs.netlify.com/build/ai-gateway/overview/) |
| Persistence | [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/) |
| Language | TypeScript (strict) |
| Hosting | [Netlify](https://www.netlify.com) |

All AI calls run in server functions, so no API keys ever reach the browser. Each trainee's profile, session
history, and learning-path progress are saved in Netlify Blobs under an anonymous ID stored in the browser.
There are no accounts or logins.

---

## 📁 Project Structure

```
src/
├── claw-point/            # The application
│   ├── App.tsx            # Top-level state, page routing, persistence
│   ├── theme.ts           # Pastel palette + roles, skills, moods, channels, customer names
│   ├── data.ts            # Scenario library, learning modules, learning path, CRM cases
│   ├── types.ts           # Shared types
│   ├── components.tsx     # Ashter avatar and shared UI pieces
│   ├── onboarding.tsx     # Onboarding, top navigation, settings
│   ├── home.tsx           # Dashboard, score trends, learn pages
│   ├── practice.tsx       # Scenario library, custom builder, CRM branching game
│   ├── simulation.tsx     # Live chat with the AI customer
│   ├── learningpath.tsx   # Six-stage path + certificate
│   └── report.tsx         # QA report and session history
├── server/
│   ├── ai.functions.ts      # AI customer replies + session scoring
│   └── storage.functions.ts # Load/save user data in Netlify Blobs
└── routes/                  # TanStack Router routes
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- [Netlify CLI](https://docs.netlify.com/cli/get-started/) (`npm install -g netlify-cli`)

## Running locally
### Run locally

```bash
git clone https://github.com/Bigsis-labs/Claw_Point.git
cd Claw_Point
npm install
npm run dev
netlify link    # connect to your Netlify project
netlify dev     # starts the app with AI Gateway + Blobs emulation
```

The dev server runs on port 3000. For full Netlify feature emulation (AI Gateway, Blobs), use the Netlify CLI instead:
You can also run `npm run dev` to start the plain Vite dev server on port 3000. AI conversations and saved progress
need the Netlify environment, so use `netlify dev` to try the full app.

### Build

```bash
netlify dev
npm run build
```

### Deploy
The project is configured for Netlify in `netlify.toml`. When you connect the repository to a Netlify project, every
push to `main` deploys automatically. AI Gateway and Blobs need no extra setup or API keys.

---

## 🎨 Design

Claw Point uses an analogous pastel gradient of **orange, yellow, lemon, blue and red** on a **very light sky-blue
base**, and the same palette runs through every page. Ashter, a friendly 2D mascot, coaches you throughout the app.

---

## 📄 License
Licensed under the [GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE)
