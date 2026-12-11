import { useState, useRef, useEffect } from "react";

const C = {
  sky: "#EAF6FB",
  sky2: "#DDEFF7",
  orange: "#FFD9B0",
  orangeDeep: "#D9823D",
  orangeText: "#A85E22",
  yellow: "#FFF1B0",
  yellowText: "#9C7A12",
  lemon: "#E9F0A0",
  lemonDeep: "#7A8A1E",
  blue: "#C7E4F2",
  blueDeep: "#3D7EA6",
  red: "#F7C6BE",
  redDeep: "#B5503C",
  ink: "#33404A",
  inkSoft: "#6E7F8A",
  inkFaint: "#AFC2CB",
  white: "#FFFFFF",
  good: "#5E9C6E",
  warn: "#D9823D",
  bad: "#B5503C",
};

const ROLES = ["E-commerce", "SaaS", "Retail", "Call center", "Travel & Hospitality", "Healthcare admin", "Fintech"];
const SKILLS = ["Empathy", "De-escalation", "Grammar & tone", "Policy communication", "Escalation judgement", "Troubleshooting", "Upselling"];
const MOODS = ["Angry", "Upset", "Confused", "Hopeful", "Curious", "Neutral", "Firm", "Impatient"];
const CHANNELS = ["Chat", "Email", "Phone-text"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];

const SCENARIOS = [
  {
    id: "priya-refund",
    subject: "\u201cThis is the third time I've had to email you\u201d",
    channel: "Chat",
    difficulty: "Hard",
    tagColor: C.orange,
    tagText: C.orangeText,
    customerName: "Priya",
    brief:
      "A small business owner whose packaging order arrived 4 days late after two unanswered follow-up emails, ahead of a product launch. Clipped, impatient, losing trust — not abusive.",
    goal: "Wants acknowledgment that she was let down, plus a concrete fix — not just an apology.",
    authLimit: "You may offer up to a full shipping refund and 15% off the order without approval.",
  },
  {
    id: "new-user-confused",
    subject: "New user can't find the export button",
    channel: "Email",
    difficulty: "Easy",
    tagColor: C.lemon,
    tagText: C.lemonDeep,
    customerName: "Marcus",
    brief: "A brand-new user, three days into a trial, genuinely confused rather than upset. Polite, a little embarrassed to be asking.",
    goal: "Just wants clear, patient step-by-step help without feeling talked down to.",
    authLimit: "No refund authority needed — this is a how-to request.",
  },
  {
    id: "billing-dispute",
    subject: "Charged twice for the same subscription",
    channel: "Phone-style",
    difficulty: "Medium",
    tagColor: C.blue,
    tagText: C.blueDeep,
    customerName: "Elena",
    brief: "A long-time customer who noticed a duplicate charge on her card. Firm and business-like, not hostile, but wants this handled quickly.",
    goal: "Wants the duplicate charge explained and refunded today, and reassurance it won't happen again.",
    authLimit: "You may refund any duplicate charge in full without approval.",
  },
];

const MODULES = [
  {
    id: "empathy-phrasing",
    title: "Acknowledge before you fix",
    tag: "Empathy",
    tagColor: C.blue,
    tagText: C.blueDeep,
    teaching:
      "When a customer is frustrated, offering the fix first can read as dismissive, even if the fix is generous. Naming what went wrong for them, in one sentence, before moving to resolution, tends to land as more genuinely helpful.",
    weaker: "I can refund your shipping fee and give you 15% off your order.",
    stronger:
      "Three emails with no reply and a late order is a real letdown, especially with a launch on the line. I can refund your shipping fee and take 15% off the order right now — let's get this sorted.",
    practicePrompt:
      "You are a customer named Sam whose order arrived damaged. Open with a short, mildly frustrated complaint about the damage. Wait for the agent's reply, then respond naturally in 1-2 sentences to whatever they say. Stay in character.",
  },
  {
    id: "de-escalation",
    title: "Slow the conversation down",
    tag: "De-escalation",
    tagColor: C.orange,
    tagText: C.orangeText,
    teaching:
      "Rushing to solve a heated situation can escalate it further. Reflecting back what you heard, in your own words, before proposing next steps gives the customer room to feel heard and lowers the temperature.",
    weaker: "Calm down, I'm trying to help you.",
    stronger: "I hear you — you've been waiting two weeks and no one followed up. That's on us. Let me look into this right now.",
    practicePrompt:
      "You are a customer named Jordan who is quite heated about a two-week delay with no updates. Open with an angry, short complaint. Respond in 1-2 sentences to whatever the agent says, staying in character, softening slightly only if they genuinely acknowledge you.",
  },
  {
    id: "grammar-tone",
    title: "Sound professional, not stiff",
    tag: "Grammar & vocabulary",
    tagColor: C.yellow,
    tagText: C.yellowText,
    teaching:
      "Run-on sentences and overly casual phrasing ('yeah no worries lol') undercut credibility, but overly formal language can feel cold. The sweet spot is plain, warm, and grammatically clean.",
    weaker: "ya i see whats going on there ill get that fixed for u dont worry",
    stronger: "I see what's going on — I'll get this fixed for you right away.",
    practicePrompt:
      "You are a customer named Toni asking a simple billing question, neutral tone, not upset. Open with your question. Respond briefly and naturally to whatever the agent says.",
  },
];

const DEFAULT_PROFILE = {
  name: "",
  role: null,
  skills: [],
  feedbackStyle: "encouraging",
  showMascot: true,
};

async function callClaude(system, messages) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, system, messages }),
  });
  const data = await res.json();
  const block = (data.content || []).find((b) => b.type === "text");
  return block ? block.text : "";
}
function stripFence(t) {
  return t.replace(/```json/g, "").replace(/```/g, "").trim();
}
function safeParse(t, fallback) {
  try {
    return JSON.parse(stripFence(t));
  } catch (e) {
    return fallback;
  }
}

function AshterAvatar({ thinking, size = 44, show = true }) {
  if (!show) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: C.sky2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: size * 0.4,
          color: C.inkSoft,
          flexShrink: 0,
        }}
      >
        SP
      </div>
    );
  }
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      {thinking && (
        <div
          style={{
            position: "absolute",
            inset: -4,
            borderRadius: "50%",
            background: `conic-gradient(from 0deg, ${C.orangeDeep}, ${C.yellow}, ${C.blueDeep}, ${C.orangeDeep})`,
            animation: "sp-spin 1.4s linear infinite",
          }}
        />
      )}
      <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%", display: "block", position: "relative" }}>
        <circle cx="50" cy="50" r="42" fill="#FFFFFF" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="#F3E4D0" strokeWidth="2" />
        <circle cx="28" cy="24" r="10" fill="#FFD9B0" />
        <circle cx="72" cy="24" r="10" fill="#FFD9B0" />
        <circle cx="28" cy="26" r="5" fill="#FDF6EC" />
        <circle cx="72" cy="26" r="5" fill="#FDF6EC" />
        <path d="M30 40 Q35 35 40 40" stroke="#D9823D" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M60 40 Q65 35 70 40" stroke="#D9823D" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M20 55 Q28 52 35 56" stroke="#D9823D" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M65 56 Q72 52 80 55" stroke="#D9823D" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="38" cy="52" r="4.5" fill="#3A2E22" />
        <circle cx="62" cy="52" r="4.5" fill="#3A2E22" />
        <path d="M46 62 L54 62 L50 67 Z" fill="#D9823D" />
        <path d="M50 67 Q50 72 44 73" stroke="#3A2E22" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M50 67 Q50 72 56 73" stroke="#3A2E22" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function Chip({ label, active, onClick, color, textColor }) {
  return (
    <button
      onClick={onClick}
      style={{
        border: active ? `2px solid ${textColor || C.orangeDeep}` : `2px solid transparent`,
        background: active ? color || C.orange : C.white,
        color: active ? textColor || C.orangeText : C.inkSoft,
        borderRadius: 999,
        padding: "8px 14px",
        fontSize: 13.5,
        fontWeight: 600,
        cursor: "pointer",
        margin: "0 8px 8px 0",
      }}
    >
      {label}
    </button>
  );
}

function PrimaryButton({ children, onClick, disabled, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        fontWeight: 700,
        fontSize: 14.5,
        border: "none",
        borderRadius: 999,
        padding: "12px 22px",
        cursor: disabled ? "not-allowed" : "pointer",
        background: disabled ? C.inkFaint : C.orangeDeep,
        color: "white",
        boxShadow: disabled ? "none" : `0 3px 0 ${C.orangeText}`,
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/* ---------------- Onboarding ---------------- */
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  const toggleSkill = (s) => {
    setProfile((p) => ({
      ...p,
      skills: p.skills.includes(s) ? p.skills.filter((x) => x !== s) : [...p.skills, s],
    }));
  };

  const steps = [
    // Step 0: name
    {
      title: "What should we call you?",
      body: (
        <input
          autoFocus
          value={profile.name}
          onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
          placeholder="Your name"
          style={{
            width: "100%",
            padding: "14px 16px",
            borderRadius: 12,
            border: `2px solid ${C.sky2}`,
            fontSize: 16,
            outline: "none",
            fontFamily: "inherit",
          }}
        />
      ),
      canNext: profile.name.trim().length > 0,
    },
    // Step 1: role
    {
      title: "What role are you training for?",
      body: (
        <div>
          {ROLES.map((r) => (
            <Chip key={r} label={r} active={profile.role === r} color={C.blue} textColor={C.blueDeep} onClick={() => setProfile((p) => ({ ...p, role: r }))} />
          ))}
        </div>
      ),
      canNext: !!profile.role,
    },
    // Step 2: skills multi-select
    {
      title: "Which skills do you want to focus on?",
      sub: "Pick as many as you like.",
      body: (
        <div>
          {SKILLS.map((s) => (
            <Chip key={s} label={s} active={profile.skills.includes(s)} color={C.lemon} textColor={C.lemonDeep} onClick={() => toggleSkill(s)} />
          ))}
        </div>
      ),
      canNext: profile.skills.length > 0,
    },
    // Step 3: feedback style
    {
      title: "How do you want feedback delivered?",
      body: (
        <div style={{ display: "flex", gap: 10 }}>
          {[
            { id: "encouraging", label: "Encouraging", desc: "Warm, supportive phrasing" },
            { id: "direct", label: "Direct", desc: "Blunt, straight to the point" },
          ].map((opt) => (
            <div
              key={opt.id}
              onClick={() => setProfile((p) => ({ ...p, feedbackStyle: opt.id }))}
              style={{
                flex: 1,
                cursor: "pointer",
                borderRadius: 14,
                padding: 14,
                background: profile.feedbackStyle === opt.id ? C.orange : C.white,
                border: profile.feedbackStyle === opt.id ? `2px solid ${C.orangeDeep}` : "2px solid transparent",
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{opt.label}</div>
              <div style={{ fontSize: 12.5, color: C.inkSoft }}>{opt.desc}</div>
            </div>
          ))}
        </div>
      ),
      canNext: true,
    },
    // Step 4: mascot toggle
    {
      title: "Show Ashter the coach?",
      sub: "Ashter delivers your feedback with a face and voice. Turn this off for plain-text feedback only — nothing else changes.",
      body: (
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: C.white, borderRadius: 14, padding: 16 }}>
          <AshterAvatar size={48} show={profile.showMascot} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>Ashter</div>
            <div style={{ fontSize: 12.5, color: C.inkSoft }}>{profile.showMascot ? "Visible" : "Hidden"}</div>
          </div>
          <Toggle checked={profile.showMascot} onChange={(v) => setProfile((p) => ({ ...p, showMascot: v }))} />
        </div>
      ),
      canNext: true,
    },
  ];

  const cur = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", paddingTop: 40 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
        {steps.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 5, borderRadius: 4, background: i <= step ? C.orangeDeep : C.sky2 }} />
        ))}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, marginBottom: cur.sub ? 6 : 16 }}>{cur.title}</div>
      {cur.sub && <div style={{ fontSize: 13.5, color: C.inkSoft, marginBottom: 16 }}>{cur.sub}</div>}
      <div style={{ marginBottom: 24 }}>{cur.body}</div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {step > 0 ? (
          <button onClick={() => setStep((s) => s - 1)} style={{ border: "none", background: "none", color: C.inkSoft, fontSize: 14, cursor: "pointer" }}>
            Back
          </button>
        ) : (
          <span />
        )}
        <PrimaryButton
          disabled={!cur.canNext}
          onClick={() => (isLast ? onComplete(profile) : setStep((s) => s + 1))}
        >
          {isLast ? "Enter Smart Paws" : "Continue"}
        </PrimaryButton>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 42,
        height: 24,
        borderRadius: 999,
        background: checked ? C.orangeDeep : C.inkFaint,
        cursor: "pointer",
        position: "relative",
        flexShrink: 0,
        transition: "background 0.15s",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 2,
          left: checked ? 20 : 2,
          width: 20,
          height: 20,
          borderRadius: "50%",
          background: "white",
          transition: "left 0.15s",
        }}
      />
    </div>
  );
}

/* ---------------- Nav ---------------- */
function TopBar({ profile, page, setPage, onOpenSettings }) {
  const tabs = [
    { id: "home", label: "Home" },
    { id: "learn", label: "Learn" },
    { id: "practice", label: "Practice" },
    { id: "history", label: "History" },
  ];
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <AshterAvatar show={profile.showMascot} />
          <div style={{ fontSize: 20, fontWeight: 700 }}>Smart Paws</div>
        </div>
        <button
          onClick={onOpenSettings}
          style={{
            border: "none",
            background: C.white,
            borderRadius: 999,
            width: 36,
            height: 36,
            cursor: "pointer",
            fontSize: 15,
            color: C.inkSoft,
          }}
          title="Settings"
        >
          ⚙
        </button>
      </div>
      <div style={{ display: "flex", gap: 8, background: C.white, borderRadius: 14, padding: 5 }}>
        {tabs.map((t) => (
          <div
            key={t.id}
            onClick={() => setPage(t.id)}
            style={{
              flex: 1,
              textAlign: "center",
              padding: "9px 0",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 14,
              background: page === t.id ? C.orangeDeep : "transparent",
              color: page === t.id ? "white" : C.inkSoft,
              transition: "background 0.15s",
            }}
          >
            {t.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Settings modal ---------------- */
function Settings({ profile, setProfile, onClose }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(58,46,34,0.35)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: C.sky,
          borderRadius: "20px 20px 0 0",
          padding: 20,
          width: "100%",
          maxWidth: 640,
          maxHeight: "80vh",
          overflowY: "auto",
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Settings</div>

        <div style={{ fontSize: 12.5, color: C.inkSoft, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.04em" }}>Role</div>
        <div style={{ marginBottom: 10 }}>
          {ROLES.map((r) => (
            <Chip key={r} label={r} active={profile.role === r} color={C.blue} textColor={C.blueDeep} onClick={() => setProfile((p) => ({ ...p, role: r }))} />
          ))}
        </div>

        <div style={{ fontSize: 12.5, color: C.inkSoft, marginBottom: 8, marginTop: 14, textTransform: "uppercase", letterSpacing: "0.04em" }}>Skill focus</div>
        <div style={{ marginBottom: 10 }}>
          {SKILLS.map((s) => (
            <Chip
              key={s}
              label={s}
              active={profile.skills.includes(s)}
              color={C.lemon}
              textColor={C.lemonDeep}
              onClick={() =>
                setProfile((p) => ({
                  ...p,
                  skills: p.skills.includes(s) ? p.skills.filter((x) => x !== s) : [...p.skills, s],
                }))
              }
            />
          ))}
        </div>

        <div style={{ fontSize: 12.5, color: C.inkSoft, marginBottom: 8, marginTop: 14, textTransform: "uppercase", letterSpacing: "0.04em" }}>Feedback style</div>
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          {["encouraging", "direct"].map((opt) => (
            <div
              key={opt}
              onClick={() => setProfile((p) => ({ ...p, feedbackStyle: opt }))}
              style={{
                flex: 1,
                cursor: "pointer",
                borderRadius: 12,
                padding: 12,
                textAlign: "center",
                fontWeight: 600,
                fontSize: 13.5,
                textTransform: "capitalize",
                background: profile.feedbackStyle === opt ? C.orange : C.white,
                border: profile.feedbackStyle === opt ? `2px solid ${C.orangeDeep}` : "2px solid transparent",
              }}
            >
              {opt}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.white, borderRadius: 12, padding: 14, marginBottom: 18 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Show coach character</div>
            <div style={{ fontSize: 12, color: C.inkSoft }}>Turn off for plain-text feedback only</div>
          </div>
          <Toggle checked={profile.showMascot} onChange={(v) => setProfile((p) => ({ ...p, showMascot: v }))} />
        </div>

        <PrimaryButton onClick={onClose} style={{ width: "100%" }}>
          Done
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ---------------- Home ---------------- */
function Home({ profile, stats, history, onGoPractice, onGoLearn }) {
  const box = { background: C.white, borderRadius: 14, padding: 12 };
  return (
    <div>
      <div style={{ background: C.orange, borderRadius: 18, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 17, fontWeight: 700, color: C.orangeText }}>Welcome back, {profile.name}</div>
        <div style={{ fontSize: 13, color: C.orangeText, opacity: 0.85 }}>Training for: {profile.role}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 18 }}>
        <div style={box}>
          <div style={{ fontSize: 11.5, color: C.inkSoft, marginBottom: 3 }}>Sessions</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{stats.sessions}</div>
        </div>
        <div style={box}>
          <div style={{ fontSize: 11.5, color: C.inkSoft, marginBottom: 3 }}>Avg score</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{stats.avg ? stats.avg + "%" : "—"}</div>
        </div>
        <div style={box}>
          <div style={{ fontSize: 11.5, color: C.inkSoft, marginBottom: 3 }}>Focus</div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{profile.skills[0] || "—"}</div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, background: C.white, borderRadius: 16, padding: "12px 14px", marginBottom: 16 }}>
        <AshterAvatar size={38} show={profile.showMascot} />
        <div style={{ fontSize: 13.5, color: C.inkSoft, lineHeight: 1.4 }}>{trendRemark(history)}</div>
      </div>

      <TrendPanel history={history} />

      <div
        onClick={onGoPractice}
        style={{ background: C.blue, borderRadius: 16, padding: 16, marginBottom: 12, cursor: "pointer" }}
      >
        <div style={{ fontWeight: 700, color: C.blueDeep, marginBottom: 4 }}>Jump into Practice →</div>
        <div style={{ fontSize: 13, color: C.blueDeep, opacity: 0.85 }}>Simulate a live customer conversation</div>
      </div>
      <div
        onClick={onGoLearn}
        style={{ background: C.lemon, borderRadius: 16, padding: 16, cursor: "pointer" }}
      >
        <div style={{ fontWeight: 700, color: C.lemonDeep, marginBottom: 4 }}>Visit Learn →</div>
        <div style={{ fontSize: 13, color: C.lemonDeep, opacity: 0.85 }}>Short lessons before you practice</div>
      </div>
    </div>
  );
}

/* ---------------- Learn ---------------- */
function LearnList({ onOpen }) {
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: C.inkSoft, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.04em" }}>
        Training modules
      </div>
      {MODULES.map((m) => (
        <div key={m.id} onClick={() => onOpen(m)} style={{ background: C.white, borderRadius: 16, padding: 14, marginBottom: 10, cursor: "pointer" }}>
          <span style={{ display: "inline-block", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 999, marginBottom: 8, background: m.tagColor, color: m.tagText }}>
            {m.tag}
          </span>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{m.title}</div>
        </div>
      ))}
    </div>
  );
}

function LessonDetail({ module, onBack, onPractice }) {
  return (
    <div>
      <div onClick={onBack} style={{ fontSize: 13, color: C.inkSoft, cursor: "pointer", marginBottom: 14 }}>
        ← Back to Learn
      </div>
      <span style={{ display: "inline-block", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 999, marginBottom: 10, background: module.tagColor, color: module.tagText }}>
        {module.tag}
      </span>
      <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{module.title}</div>
      <div style={{ background: C.white, borderRadius: 16, padding: 16, marginBottom: 14, fontSize: 14, lineHeight: 1.5 }}>{module.teaching}</div>

      <div style={{ background: "#FBE9E5", borderRadius: 14, padding: 14, marginBottom: 10 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: C.bad, marginBottom: 5 }}>SAY THIS INSTEAD OF →</div>
        <div style={{ fontSize: 14, color: C.ink }}>"{module.weaker}"</div>
      </div>
      <div style={{ background: "#E4F0E1", borderRadius: 14, padding: 14, marginBottom: 18 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: C.good, marginBottom: 5 }}>→ TRY THIS</div>
        <div style={{ fontSize: 14, color: C.ink }}>"{module.stronger}"</div>
      </div>

      <PrimaryButton onClick={() => onPractice(module)} style={{ width: "100%" }}>
        Try a mini practice
      </PrimaryButton>
    </div>
  );
}

/* ---------------- Practice ---------------- */
const BRANCH_CASES = [
  { id: 1, complaint: "My dashboard keeps showing a server error every time I try to load reports.", correctRoute: "technical", correctSub: "server" },
  { id: 2, complaint: "The export button just doesn't do anything when I click it — no error, nothing.", correctRoute: "technical", correctSub: "bug" },
  { id: 3, complaint: "I was charged twice this month for the same plan.", correctRoute: "billing", correctSub: "refund" },
  { id: 4, complaint: "I need to update the email on my account — it's still showing my old one.", correctRoute: "billing", correctSub: "update" },
  { id: 5, complaint: "Do you have an app for tablets? I couldn't find it anywhere in your docs.", correctRoute: "general", correctSub: "find" },
  { id: 6, complaint: "I have a detailed question about your data retention policy for compliance purposes.", correctRoute: "general", correctSub: "escalate" },
];

const ROUTES = [
  { id: "technical", label: "Technical Issue", color: C.blue, textColor: C.blueDeep, subs: [
    { id: "server", label: "Server Error" },
    { id: "bug", label: "Software Bug" },
  ]},
  { id: "billing", label: "Account & Billing", color: C.yellow, textColor: C.yellowText, subs: [
    { id: "update", label: "Update Account" },
    { id: "refund", label: "Apply Refund" },
  ]},
  { id: "general", label: "General Inquiry", color: C.orange, textColor: C.orangeText, subs: [
    { id: "find", label: "Find Answer" },
    { id: "escalate", label: "Escalate to Specialist" },
  ]},
];

function PracticeHome({ mode, setMode, onStart, onGameFinish }) {
  const tabs = [
    { id: "library", label: "Library" },
    { id: "custom", label: "Build your own" },
    { id: "branch", label: "CRM routing game" },
  ];
  return (
    <div>
      <div style={{ display: "flex", gap: 6, background: C.white, borderRadius: 12, padding: 4, marginBottom: 16 }}>
        {tabs.map((t) => (
          <div
            key={t.id}
            onClick={() => setMode(t.id)}
            style={{
              flex: 1,
              textAlign: "center",
              padding: "8px 4px",
              borderRadius: 9,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 12.5,
              background: mode === t.id ? C.orangeDeep : "transparent",
              color: mode === t.id ? "white" : C.inkSoft,
            }}
          >
            {t.label}
          </div>
        ))}
      </div>
      {mode === "library" && <ScenarioLibrary onStart={onStart} />}
      {mode === "custom" && <CustomScenarioBuilder onStart={onStart} />}
      {mode === "branch" && <BranchGame onFinish={onGameFinish} />}
    </div>
  );
}

function ScenarioLibrary({ onStart }) {
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: C.inkSoft, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.04em" }}>
        Scenario library
      </div>
      {SCENARIOS.map((s) => (
        <div key={s.id} style={{ background: C.white, borderRadius: 16, padding: 14, marginBottom: 10 }}>
          <span style={{ display: "inline-block", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 999, marginBottom: 8, background: s.tagColor, color: s.tagText }}>
            {s.channel} · {s.difficulty}
          </span>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{s.subject}</div>
          <div style={{ fontSize: 12.5, color: C.inkSoft, marginBottom: 10 }}>{s.brief}</div>
          <PrimaryButton onClick={() => onStart(s)} style={{ width: "100%" }}>
            Start session
          </PrimaryButton>
        </div>
      ))}
    </div>
  );
}

function difficultyTag(diff) {
  if (diff === "Easy") return { color: C.lemon, textColor: C.lemonDeep };
  if (diff === "Hard") return { color: C.orange, textColor: C.orangeText };
  return { color: C.blue, textColor: C.blueDeep };
}

function CustomScenarioBuilder({ onStart }) {
  const [subject, setSubject] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [goal, setGoal] = useState("");
  const [mood, setMood] = useState(null);
  const [channel, setChannel] = useState(null);
  const [difficulty, setDifficulty] = useState(null);
  const [skill, setSkill] = useState(null);

  const canStart = subject.trim() && customerName.trim() && goal.trim() && mood && channel && difficulty && skill;

  const field = { width: "100%", padding: "11px 14px", borderRadius: 12, border: `2px solid ${C.sky2}`, fontSize: 14, outline: "none", fontFamily: "inherit", marginBottom: 14 };
  const label = { fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.03em" };

  function start() {
    const tag = difficultyTag(difficulty);
    onStart({
      id: "custom-" + Date.now(),
      subject: subject.trim(),
      channel,
      difficulty,
      tagColor: tag.color,
      tagText: tag.textColor,
      customerName: customerName.trim(),
      brief: `A customer who is feeling ${mood.toLowerCase()}. Skill focus: ${skill}.`,
      goal: goal.trim(),
      authLimit: "Use your judgement on any offer or resolution within normal policy.",
    });
  }

  return (
    <div>
      <div style={label}>What's the issue?</div>
      <input style={field} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Order arrived damaged" />

      <div style={label}>Customer name</div>
      <input style={field} value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="e.g. Alex" />

      <div style={label}>Hidden goal — what they really want</div>
      <input style={field} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. A replacement shipped today, not just a refund" />

      <div style={label}>Mood</div>
      <div style={{ marginBottom: 4 }}>
        {MOODS.map((m) => (
          <Chip key={m} label={m} active={mood === m} color={C.red} textColor={C.redDeep} onClick={() => setMood(m)} />
        ))}
      </div>

      <div style={{ ...label, marginTop: 10 }}>Channel</div>
      <div style={{ marginBottom: 4 }}>
        {CHANNELS.map((ch) => (
          <Chip key={ch} label={ch} active={channel === ch} color={C.blue} textColor={C.blueDeep} onClick={() => setChannel(ch)} />
        ))}
      </div>

      <div style={{ ...label, marginTop: 10 }}>Difficulty</div>
      <div style={{ marginBottom: 4 }}>
        {DIFFICULTIES.map((d) => (
          <Chip key={d} label={d} active={difficulty === d} color={C.yellow} textColor={C.yellowText} onClick={() => setDifficulty(d)} />
        ))}
      </div>

      <div style={{ ...label, marginTop: 10 }}>Skill focus</div>
      <div style={{ marginBottom: 18 }}>
        {SKILLS.map((s) => (
          <Chip key={s} label={s} active={skill === s} color={C.lemon} textColor={C.lemonDeep} onClick={() => setSkill(s)} />
        ))}
      </div>

      <PrimaryButton disabled={!canStart} onClick={start} style={{ width: "100%" }}>
        Start custom session
      </PrimaryButton>
    </div>
  );
}

function BranchGame({ onFinish }) {
  const [phase, setPhase] = useState("intro"); // intro | route | sub | done
  const [current, setCurrent] = useState(null);
  const [chosenRoute, setChosenRoute] = useState(null);
  const [chosenSub, setChosenSub] = useState(null);

  function startGame() {
    const c = BRANCH_CASES[Math.floor(Math.random() * BRANCH_CASES.length)];
    setCurrent(c);
    setChosenRoute(null);
    setChosenSub(null);
    setPhase("route");
  }

  function pickRoute(routeId) {
    setChosenRoute(routeId);
    setPhase("sub");
  }

  function pickSub(subId) {
    setChosenSub(subId);
    const routeCorrect = chosenRoute === current.correctRoute;
    const subCorrect = subId === current.correctSub;
    let perf = 45;
    if (routeCorrect && subCorrect) perf = 95;
    else if (routeCorrect && !subCorrect) perf = 72;
    else perf = 45;

    const data = {
      scores: {
        accuracy: perf,
        completeness: Math.max(perf - 5, 30),
        empathy: Math.max(perf - 10, 30),
        tone: Math.max(perf - 8, 30),
        grammar: 90,
        resolution: perf,
        policy_compliance: perf,
        next_steps: Math.max(perf - 5, 30),
      },
      report: {
        issue_type: routeCorrect && subCorrect ? "Correctly routed and resolved" : routeCorrect ? "Correct route, wrong sub-action" : "Misrouted ticket",
        root_cause: routeCorrect ? "Diagnosis logic was on the right track" : "Complaint details were misread when choosing a route",
        failure_mode: subCorrect ? "None — path matched the ideal resolution" : "Chose a sub-action that doesn't fully address the root issue",
        severity: perf >= 90 ? "Low" : perf >= 70 ? "Medium" : "High",
        recommendation: routeCorrect
          ? subCorrect
            ? "Keep applying this diagnostic pattern — it matched the correct fix."
            : "Route selection was right; slow down before picking the specific action."
          : "Re-read the complaint for keywords pointing to the right department before routing.",
        example_rewrite: null,
      },
      checklist: {
        professional_english: true,
        clear_communication: routeCorrect,
        empathetic_support: perf >= 70,
        grammar_and_vocabulary: true,
        sound_reasoning: subCorrect,
      },
      coach_note:
        perf >= 90
          ? "Clean routing and the right fix on the first try — that's exactly the instinct real CRM triage needs."
          : perf >= 70
          ? "Right department, but the specific action wasn't quite the best fit — worth a second look next time."
          : "This one got misrouted — re-reading the complaint for the real keyword usually points the way.",
    };
    onFinish(data);
  }

  if (phase === "intro") {
    return (
      <div style={{ background: C.white, borderRadius: 18, padding: 20, textAlign: "center" }}>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>CRM Routing Challenge</div>
        <div style={{ fontSize: 13.5, color: C.inkSoft, marginBottom: 18, lineHeight: 1.5 }}>
          A ticket comes in. Read it, choose the right route, then the right sub-action — just like triaging in a real CRM.
        </div>
        <PrimaryButton onClick={startGame} style={{ width: "100%" }}>
          Start ticket
        </PrimaryButton>
      </div>
    );
  }

  return (
    <div>
      <div style={{ background: C.white, borderRadius: 16, padding: 16, marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.inkSoft, marginBottom: 6, textTransform: "uppercase" }}>Problem reported</div>
        <div style={{ fontSize: 14.5, lineHeight: 1.45 }}>{current.complaint}</div>
      </div>

      {phase === "route" && (
        <>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 10, textTransform: "uppercase" }}>Choose a route</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ROUTES.map((r) => (
              <div
                key={r.id}
                onClick={() => pickRoute(r.id)}
                style={{ background: r.color, color: r.textColor, borderRadius: 14, padding: "14px 16px", fontWeight: 700, cursor: "pointer", textAlign: "center" }}
              >
                {r.label}
              </div>
            ))}
          </div>
        </>
      )}

      {phase === "sub" && (
        <>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 10, textTransform: "uppercase" }}>Diagnose type</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ROUTES.find((r) => r.id === chosenRoute).subs.map((s) => (
              <div
                key={s.id}
                onClick={() => pickSub(s.id)}
                style={{ background: C.white, border: `2px solid ${C.sky2}`, borderRadius: 14, padding: "14px 16px", fontWeight: 700, cursor: "pointer", textAlign: "center" }}
              >
                {s.label}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- Simulation ---------------- */
function buildCustomerSystem(scenario, customPrompt) {
  if (customPrompt) {
    return `${customPrompt} Respond with ONLY a raw JSON object, no markdown fences: {"customer_reply": "your in-character reply, 1-3 sentences"}.`;
  }
  return `You are roleplaying as a customer named ${scenario.customerName} in a customer support training simulation. Persona: ${scenario.brief} Hidden goal: ${scenario.goal} Stay fully in character, never break character, never mention being an AI or training. After the agent replies, ALSO privately judge whether their message was weak in tone, empathy, clarity, or grammar. Respond with ONLY a raw JSON object, no markdown fences, in this exact shape:
{
  "customer_reply": "your in-character reply as the customer, 1-3 sentences",
  "correction": { "flag": true or false, "issue": "very short label like 'Missed acknowledgment' or null", "original": "the exact weak phrase from the agent's message, or null", "suggestion": "a better phrasing of that phrase, or null" }
}
Only set flag true if there's a genuinely clear, specific improvement — don't flag every message.`;
}

const SCORING_SYSTEM = `You are a strict but fair customer support QA reviewer. You will be given a full transcript between an AGENT (trainee) and a CUSTOMER (AI-simulated). Score the AGENT only. Respond with ONLY a raw JSON object (no markdown fences):
{
  "scores": { "accuracy": 0-100, "completeness": 0-100, "empathy": 0-100, "tone": 0-100, "grammar": 0-100, "resolution": 0-100, "policy_compliance": 0-100, "next_steps": 0-100 },
  "report": { "issue_type": "string", "root_cause": "string", "failure_mode": "string", "severity": "Low|Medium|High", "recommendation": "string", "example_rewrite": { "original": "an actual weak line the agent wrote, or null", "better": "a rewritten version of that exact line, or null" } },
  "checklist": { "professional_english": true/false, "clear_communication": true/false, "empathetic_support": true/false, "grammar_and_vocabulary": true/false, "sound_reasoning": true/false },
  "coach_note": "one short sentence from the coach referencing something specific from the transcript"
}`;

function Simulation({ scenario, customPrompt, feedbackStyle, showMascot, onFinish, onExit }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(240);
  const [correction, setCorrection] = useState(null);
  const chatEndRef = useRef(null);
  const startedRef = useRef(false);
  const customerName = scenario ? scenario.customerName : "the customer";

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    open();
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking, correction]);

  const system = buildCustomerSystem(scenario || {}, customPrompt);

  async function open() {
    setThinking(true);
    setStatus("Ashter is setting the scene…");
    try {
      const raw = await callClaude(system, [{ role: "user", content: "Start the conversation as the customer, opening with your message. Respond in the required JSON shape." }]);
      const parsed = safeParse(raw, { customer_reply: raw });
      setMessages([{ role: "customer", text: parsed.customer_reply }]);
    } catch (e) {
      setError("Couldn't reach the simulation. Try again.");
    }
    setThinking(false);
    setStatus("");
  }

  async function sendReply() {
    const text = input.trim();
    if (!text || thinking) return;
    const newMsgs = [...messages, { role: "agent", text }];
    setMessages(newMsgs);
    setInput("");
    setCorrection(null);
    setThinking(true);
    setStatus("Ashter is reviewing…");
    setError("");
    try {
      const history = newMsgs.map((m) => ({ role: m.role === "agent" ? "user" : "assistant", content: m.text }));
      const raw = await callClaude(system, history);
      const parsed = safeParse(raw, { customer_reply: raw, correction: { flag: false } });
      setMessages((prev) => [...prev, { role: "customer", text: parsed.customer_reply }]);
      if (parsed.correction && parsed.correction.flag) {
        setCorrection(parsed.correction);
      }
    } catch (e) {
      setError("Something went wrong generating the reply. Try sending again.");
    }
    setThinking(false);
    setStatus("");
  }

  async function endSession() {
    if (messages.length === 0) return;
    setThinking(true);
    setStatus("Ashter is scoring the session…");
    setError("");
    try {
      const transcript = messages.map((m) => `${m.role === "agent" ? "AGENT" : "CUSTOMER"}: ${m.text}`).join("\n");
      const tone = feedbackStyle === "direct" ? "Deliver the coach_note in a direct, blunt tone." : "Deliver the coach_note in a warm, encouraging tone.";
      const raw = await callClaude(SCORING_SYSTEM + " " + tone, [{ role: "user", content: `Transcript:\n\n${transcript}\n\nScore the AGENT now.` }]);
      const parsed = safeParse(raw, null);
      if (!parsed) throw new Error("parse failed");
      onFinish(parsed, messages);
    } catch (e) {
      setError("Couldn't generate the QA report. Try ending the session again.");
      setThinking(false);
      setStatus("");
    }
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const low = seconds < 60;

  return (
    <div>
      <div onClick={onExit} style={{ fontSize: 13, color: C.inkSoft, cursor: "pointer", marginBottom: 12 }}>
        ← Exit session
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: C.white, borderRadius: 18, padding: "12px 14px", marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{scenario ? scenario.subject : "Mini practice"}</div>
          <div style={{ fontSize: 12, color: C.inkSoft }}>Chat with {customerName}{scenario ? " · " + scenario.authLimit : ""}</div>
        </div>
        <div style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 700, padding: "5px 10px", borderRadius: 999, background: low ? C.orange : C.blue, color: low ? C.bad : C.blueDeep }}>
          {mm}:{ss}
        </div>
      </div>

      {error && <div style={{ background: "#FBE9E5", color: C.bad, borderRadius: 12, padding: "12px 14px", fontSize: 13.5, marginBottom: 12 }}>{error}</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, minHeight: 180, marginBottom: 12 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              maxWidth: "82%",
              alignSelf: m.role === "agent" ? "flex-end" : "flex-start",
              padding: "10px 14px",
              borderRadius: 16,
              fontSize: 14.5,
              lineHeight: 1.45,
              background: m.role === "agent" ? C.orangeDeep : C.white,
              color: m.role === "agent" ? "white" : C.ink,
            }}
          >
            <div style={{ fontSize: 11, color: m.role === "agent" ? "rgba(255,255,255,0.75)" : C.inkSoft, marginBottom: 4 }}>
              {m.role === "agent" ? "You" : customerName}
            </div>
            {m.text}
          </div>
        ))}

        {correction && (
          <div style={{ alignSelf: "flex-start", maxWidth: "88%", background: C.yellow, borderRadius: 14, padding: "10px 14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <AshterAvatar size={20} show={showMascot} />
              <span style={{ fontSize: 12, fontWeight: 700, color: C.yellowText }}>{correction.issue}</span>
            </div>
            {correction.original && (
              <div style={{ fontSize: 13, color: C.ink, marginBottom: 4 }}>
                Instead of: <span style={{ fontStyle: "italic" }}>"{correction.original}"</span>
              </div>
            )}
            {correction.suggestion && (
              <div style={{ fontSize: 13.5, fontWeight: 600, color: C.ink }}>Say this instead: "{correction.suggestion}"</div>
            )}
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.inkSoft, padding: "4px 2px 10px", minHeight: 20 }}>
        {thinking ? (
          <>
            <AshterAvatar thinking size={22} show={showMascot} />
            <span>{status}</span>
          </>
        ) : messages.length > 0 ? (
          <span style={{ color: C.lemonDeep, fontWeight: 700 }}>Your turn</span>
        ) : null}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
        <textarea
          style={{ flex: 1, border: `2px solid ${C.sky2}`, background: C.white, borderRadius: 12, padding: "12px 14px", fontSize: 14.5, resize: "none", minHeight: 46, maxHeight: 120, outline: "none", fontFamily: "inherit" }}
          placeholder="Type your response as the agent…"
          value={input}
          disabled={thinking}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendReply();
            }
          }}
        />
        <PrimaryButton disabled={thinking || !input.trim()} onClick={sendReply}>
          Send
        </PrimaryButton>
      </div>

      <div onClick={endSession} style={{ display: "block", textAlign: "center", fontSize: 13, color: C.inkSoft, marginTop: 14, cursor: "pointer", textDecoration: "underline" }}>
        End session &amp; get QA report
      </div>
    </div>
  );
}

function scoreColor(v) {
  if (v >= 80) return C.good;
  if (v >= 60) return C.warn;
  return C.bad;
}

function Report({ data, showMascot, onRestart }) {
  const s = data.scores;
  const r = data.report;
  const c = data.checklist;
  const metrics = [
    ["Accuracy", s.accuracy], ["Completeness", s.completeness],
    ["Empathy", s.empathy], ["Tone", s.tone],
    ["Grammar", s.grammar], ["Resolution", s.resolution],
    ["Policy compliance", s.policy_compliance], ["Next steps", s.next_steps],
  ];
  const checks = [
    ["Professional English", c.professional_english],
    ["Clear communication", c.clear_communication],
    ["Empathetic support", c.empathetic_support],
    ["Grammar and vocabulary", c.grammar_and_vocabulary],
    ["Sound reasoning", c.sound_reasoning],
  ];
  const sectionLabel = { fontSize: 13, fontWeight: 600, color: C.inkSoft, margin: "22px 0 10px", textTransform: "uppercase", letterSpacing: "0.04em" };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: C.white, borderRadius: 18, padding: "12px 14px", marginBottom: 18 }}>
        <AshterAvatar size={40} show={showMascot} />
        <div style={{ fontSize: 13.5, color: C.inkSoft, lineHeight: 1.4 }}>{data.coach_note}</div>
      </div>

      <div style={sectionLabel}>Score card</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
        {metrics.map(([label, val]) => (
          <div key={label} style={{ background: C.white, borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontSize: 12, color: C.inkSoft, marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{val}%</div>
            <div style={{ height: 5, background: C.sky2, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${val}%`, background: scoreColor(val), borderRadius: 4 }}></div>
            </div>
          </div>
        ))}
      </div>

      {r.example_rewrite && r.example_rewrite.original && (
        <>
          <div style={sectionLabel}>Say this instead</div>
          <div style={{ background: "#FBE9E5", borderRadius: 14, padding: 14, marginBottom: 8 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: C.bad, marginBottom: 5 }}>YOU WROTE</div>
            <div style={{ fontSize: 14 }}>"{r.example_rewrite.original}"</div>
          </div>
          <div style={{ background: "#E4F0E1", borderRadius: 14, padding: 14 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: C.good, marginBottom: 5 }}>TRY</div>
            <div style={{ fontSize: 14 }}>"{r.example_rewrite.better}"</div>
          </div>
        </>
      )}

      <div style={sectionLabel}>QA report</div>
      <table style={{ width: "100%", background: C.white, borderRadius: 18, overflow: "hidden", fontSize: 13.5, borderCollapse: "collapse" }}>
        <tbody>
          {[
            ["Issue type", r.issue_type],
            ["Root cause", r.root_cause],
            ["Failure mode", r.failure_mode],
            ["Severity", r.severity],
            ["Recommendation", r.recommendation],
            ["Status", "Open"],
          ].map(([k, v]) => (
            <tr key={k}>
              <td style={{ padding: "10px 14px", borderBottom: `1px solid ${C.sky2}`, color: C.inkSoft, width: "40%" }}>{k}</td>
              <td style={{ padding: "10px 14px", borderBottom: `1px solid ${C.sky2}` }}>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={sectionLabel}>Self-check</div>
      <div style={{ background: C.white, borderRadius: 18, padding: 16 }}>
        {checks.map(([label, ok]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, padding: "6px 0" }}>
            <span style={{ color: ok ? C.good : C.bad }}>{ok ? "✓" : "✕"}</span>
            {label}
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 22 }}>
        <button onClick={onRestart} style={{ fontWeight: 700, fontSize: 14, border: "none", borderRadius: 999, padding: "11px 20px", cursor: "pointer", background: C.sky2, color: C.ink }}>
          Back to Home
        </button>
      </div>
    </div>
  );
}

function trendRemark(history) {
  if (history.length === 0) return "Complete a session and I'll start tracking your trends here.";
  if (history.length === 1) return "First session logged — a few more and I'll start spotting patterns for you.";
  const metrics = ["accuracy", "completeness", "empathy", "tone", "grammar", "resolution", "policy_compliance", "next_steps"];
  const last = history[history.length - 1].scores;
  const prevAvgByMetric = {};
  metrics.forEach((m) => {
    const prevVals = history.slice(0, -1).map((h) => h.scores[m]);
    prevAvgByMetric[m] = prevVals.reduce((a, b) => a + b, 0) / prevVals.length;
  });
  let biggestDrop = null;
  let biggestGain = null;
  metrics.forEach((m) => {
    const delta = last[m] - prevAvgByMetric[m];
    if (biggestDrop === null || delta < biggestDrop.delta) biggestDrop = { metric: m, delta };
    if (biggestGain === null || delta > biggestGain.delta) biggestGain = { metric: m, delta };
  });
  const label = (m) => m.replace(/_/g, " ");
  if (biggestGain.delta >= 8) {
    return `${label(biggestGain.metric)} is climbing — up ${Math.round(biggestGain.delta)} points versus your earlier average. Keep doing what you're doing there.`;
  }
  if (biggestDrop.delta <= -8) {
    return `${label(biggestDrop.metric)} dipped this session — down ${Math.round(Math.abs(biggestDrop.delta))} points from your average. Worth a look next time.`;
  }
  return "Scores are holding steady across the board — consistent, no major swings either way.";
}

function TrendPanel({ history }) {
  const metrics = ["accuracy", "completeness", "empathy", "tone", "grammar", "resolution", "policy_compliance", "next_steps"];
  if (history.length === 0) return null;
  const last = history[history.length - 1].scores;
  const first = history[0].scores;
  return (
    <div style={{ background: C.white, borderRadius: 16, padding: 14, marginBottom: 16 }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.03em" }}>
        Score trends
      </div>
      {metrics.map((m) => {
        const delta = history.length > 1 ? last[m] - first[m] : 0;
        const arrow = delta > 2 ? "▲" : delta < -2 ? "▼" : "•";
        const arrowColor = delta > 2 ? C.good : delta < -2 ? C.bad : C.inkFaint;
        return (
          <div key={m} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", fontSize: 13.5 }}>
            <span style={{ textTransform: "capitalize" }}>{m.replace(/_/g, " ")}</span>
            <span>
              <span style={{ fontWeight: 700, marginRight: 6 }}>{last[m]}%</span>
              <span style={{ color: arrowColor, fontWeight: 700 }}>{arrow}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function History({ history, showMascot, onOpen }) {
  if (history.length === 0) {
    return (
      <div style={{ background: C.white, borderRadius: 18, padding: 20, textAlign: "center", color: C.inkSoft, fontSize: 14 }}>
        No sessions yet — finish a practice session or game to see it show up here for replay.
      </div>
    );
  }
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: C.inkSoft, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.04em" }}>
        Replay &amp; reflect
      </div>
      {[...history].reverse().map((h) => {
        const avg = Math.round(Object.values(h.scores).reduce((a, b) => a + b, 0) / Object.values(h.scores).length);
        return (
          <div key={h.id} onClick={() => onOpen(h)} style={{ background: C.white, borderRadius: 14, padding: 14, marginBottom: 10, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{h.label}</div>
              <div style={{ fontSize: 12, color: C.inkSoft }}>{h.date}</div>
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, color: avg >= 80 ? C.good : avg >= 60 ? C.warn : C.bad }}>{avg}%</div>
          </div>
        );
      })}
    </div>
  );
}

function HistoryDetail({ entry, showMascot, onBack }) {
  return (
    <div>
      <div onClick={onBack} style={{ fontSize: 13, color: C.inkSoft, cursor: "pointer", marginBottom: 14 }}>
        ← Back to history
      </div>
      {entry.transcript && entry.transcript.length > 0 && (
        <div style={{ background: C.white, borderRadius: 16, padding: 14, marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.inkSoft, marginBottom: 8, textTransform: "uppercase" }}>Transcript</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 220, overflowY: "auto" }}>
            {entry.transcript.map((m, i) => (
              <div key={i} style={{ fontSize: 13, lineHeight: 1.4 }}>
                <strong>{m.role === "agent" ? "You" : "Customer"}:</strong> {m.text}
              </div>
            ))}
          </div>
        </div>
      )}
      <Report data={entry} showMascot={showMascot} onRestart={onBack} />
    </div>
  );
}

/* ---------------- App ---------------- */
export default function SmartPaws() {
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [onboarded, setOnboarded] = useState(false);
  const [page, setPage] = useState("home");
  const [showSettings, setShowSettings] = useState(false);
  const [activeModule, setActiveModule] = useState(null);
  const [simConfig, setSimConfig] = useState(null); // { scenario } or { customPrompt }
  const [reportData, setReportData] = useState(null);
  const [stats, setStats] = useState({ sessions: 0, avg: null });
  const [history, setHistory] = useState([]);
  const [historyDetail, setHistoryDetail] = useState(null);
  const [practiceMode, setPracticeMode] = useState("library");

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("smartpaws-profile", false);
        if (res && res.value) {
          setProfile(JSON.parse(res.value));
          setOnboarded(true);
        }
      } catch (e) {
        // no saved profile
      }
      try {
        const resH = await window.storage.get("smartpaws-history", false);
        if (resH && resH.value) {
          const h = JSON.parse(resH.value);
          setHistory(h);
          if (h.length > 0) {
            const avgAll = Math.round(
              h.reduce((sum, e) => sum + Object.values(e.scores).reduce((a, b) => a + b, 0) / Object.values(e.scores).length, 0) / h.length
            );
            setStats({ sessions: h.length, avg: avgAll });
          }
        }
      } catch (e) {
        // no saved history
      }
      setLoaded(true);
    })();
  }, []);

  async function saveProfile(p) {
    setProfile(p);
    try {
      await window.storage.set("smartpaws-profile", JSON.stringify(p), false);
    } catch (e) {}
  }

  function finishOnboarding(p) {
    saveProfile(p);
    setOnboarded(true);
  }

  function updateProfile(updater) {
    setProfile((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      window.storage.set("smartpaws-profile", JSON.stringify(next), false).catch(() => {});
      return next;
    });
  }

  function labelForCurrentSession() {
    if (simConfig && simConfig.scenario) return simConfig.scenario.subject;
    if (simConfig && simConfig.customPrompt) return "Learn mini practice";
    return "CRM routing challenge";
  }

  function onFinishSession(data, transcript) {
    setReportData(data);
    const entry = {
      id: "s-" + Date.now(),
      label: labelForCurrentSession(),
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }),
      scores: data.scores,
      report: data.report,
      checklist: data.checklist,
      coach_note: data.coach_note,
      transcript: transcript || [],
    };
    setHistory((prev) => {
      const next = [...prev, entry];
      window.storage.set("smartpaws-history", JSON.stringify(next), false).catch(() => {});
      const avgAll = Math.round(
        next.reduce((sum, e) => sum + Object.values(e.scores).reduce((a, b) => a + b, 0) / Object.values(e.scores).length, 0) / next.length
      );
      setStats({ sessions: next.length, avg: avgAll });
      return next;
    });
    setSimConfig(null);
    setActiveModule(null);
    setPage("report");
  }

  if (!loaded) {
    return (
      <div style={{ minHeight: "100vh", background: C.sky, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <AshterAvatar thinking size={56} />
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: `linear-gradient(160deg, ${C.sky} 0%, ${C.sky2} 55%, ${C.orange} 140%)`, color: C.ink, minHeight: "100vh", padding: "20px 18px 60px" }}>
      <style>{`@keyframes sp-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        {!onboarded ? (
          <Onboarding onComplete={finishOnboarding} />
        ) : (
          <>
            <TopBar
              profile={profile}
              page={page}
              setPage={(p) => {
                setPage(p);
                setActiveModule(null);
                setSimConfig(null);
                setHistoryDetail(null);
              }}
              onOpenSettings={() => setShowSettings(true)}
            />

            {page === "home" && (
              <Home profile={profile} stats={stats} history={history} onGoPractice={() => setPage("practice")} onGoLearn={() => setPage("learn")} />
            )}

            {page === "learn" && !activeModule && <LearnList onOpen={(m) => setActiveModule(m)} />}
            {page === "learn" && activeModule && (
              <LessonDetail
                module={activeModule}
                onBack={() => setActiveModule(null)}
                onPractice={(m) => {
                  setSimConfig({ customPrompt: m.practicePrompt });
                  setPage("sim");
                }}
              />
            )}

            {page === "practice" && !simConfig && (
              <PracticeHome mode={practiceMode} setMode={setPracticeMode} onStart={(s) => setSimConfig({ scenario: s })} onGameFinish={onFinishSession} />
            )}

            {page === "sim" && simConfig && (
              <Simulation
                scenario={simConfig.scenario || null}
                customPrompt={simConfig.customPrompt || null}
                feedbackStyle={profile.feedbackStyle}
                showMascot={profile.showMascot}
                onFinish={onFinishSession}
                onExit={() => {
                  setSimConfig(null);
                  setPage(simConfig.scenario ? "practice" : "learn");
                }}
              />
            )}

            {page === "history" && !historyDetail && <History history={history} showMascot={profile.showMascot} onOpen={(h) => setHistoryDetail(h)} />}
            {page === "history" && historyDetail && (
              <HistoryDetail entry={historyDetail} showMascot={profile.showMascot} onBack={() => setHistoryDetail(null)} />
            )}

            {page === "report" && reportData && (
              <Report data={reportData} showMascot={profile.showMascot} onRestart={() => { setPage("home"); setReportData(null); }} />
            )}

            {showSettings && <Settings profile={profile} setProfile={updateProfile} onClose={() => setShowSettings(false)} />}
          </>
        )}
      </div>
    </div>
  );
}
