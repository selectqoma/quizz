# Orientation Quiz — Spec Sheet

**Working name:** TBD (candidates: *Orientation*, *The Shape*, *A Portrait*)
**Current state:** Single-file React artifact (`orientation-quiz.jsx`) that runs in Claude.ai artifact environment. ~1,550 lines. Validates as JSX.
**Intended positioning:** A deep, literary orientation assessment — sold as a reference tool for students, career centers, and people in transition. Premium reference product in the personality-assessment / career-counseling space. Competes by going deeper and more literary than 16Personalities, Clifton Strengths, Enneagram Institute, etc.

---

## 1. Product vision

The assessment is the hook. The *synthesis report* is the product. Customers pay for a printable, shareable, literary reference document that names their shape with uncommon specificity — the kind of thing someone pins above their desk for a year.

**Jobs to be done:**
1. *Student:* "I don't know what to major in / what career fits me." → Report gives concrete fields, majors, internships, first-job shapes tailored to their profile.
2. *Early-career:* "I'm doing fine but something feels off." → Report names tensions, shadow failure modes, and 90-day experiments.
3. *Transition:* "I'm leaving my old life but don't know what's next." → Report gives fields worth investigating and a say-no list.
4. *Institution (B2B):* Career center wants a high-quality assessment tool as part of their offering. → License per-seat.

**Price anchors:** $29–49 per report (single-purchase). $500–2000 institutional license. Maybe $9/month ongoing access with quarterly re-synthesis.

---

## 2. Current state — what is built

### Works
- 10-section, ~70-question quiz covering values, drives, talents, skills, energy, impact, style, problem domains, legacy, open reflection
- Question types: likert-7, single-select, multi-select, rank (click-order), text, paired-opposite slider
- Progress autosaved to `window.storage` (quiz state and generated synthesis separately)
- Intake step captures name + life stage (student / early-career / mid-career / transition / other)
- Section-jump navigation
- Scoring across 12 drives, 10 talent clusters, 12 values, 18 problem domains, 8 archetypes
- Compass visualization (SVG, 2-axis: transform↔sustain × outward↔inward)
- AI-generated synthesis via Anthropic API in 2 sequential calls:
  - Call 1 → narrative (3 paragraphs), one-line, tensions (2), shadow (2)
  - Call 2 → fields (4), experiments (4), say-no (5), reading (3)
- Editorial layout: Fraunces (serif display) + Geist (sans body), warm ivory / burnt sienna palette
- Print CSS with page breaks, avoid-break on cards, A4 margins
- Cover page, section numerals (§ I–VIII), drop-cap narrative, summary card
- Regenerate / print / reset flows

### What still needs work (prioritized)
**P0 (launch blockers):**
- No payment integration — artifact is free-tier only. For monetization, needs Stripe + a deployable version outside artifact.
- No real user auth — `window.storage` is Claude-specific. Needs actual persistence (Supabase / Postgres).
- AI calls happen client-side with no API key auth outside artifact — must move to a server route.
- No input validation/sanitization on name/text fields.
- Legal disclaimer language is thin. Needs proper "not a diagnostic tool" copy reviewed.

**P1 (quality):**
- JSON parsing from API can fail — add retries with schema validation (e.g. Zod).
- Some archetype blurbs are still generic; current AI narrative partially compensates but re-writing the static `ARCHETYPES` blurbs would make the fallback (basic) mode feel less shallow.
- No spaced-repetition re-prompt ("how does this read to you a week later?").
- Compass uses only 2 dimensions; consider adding a second small viz (radar for drives).
- Print fidelity: test on actual A4 and Letter; some cards may break awkwardly.

**P2 (polish / delight):**
- Animate the compass point drifting into position on first view.
- Add a shareable social-card image (SVG → PNG) with the one-line + archetype.
- Dark-mode support (currently light-only, intentional for editorial feel).
- "Send to my email" flow for the report PDF.
- Actual font loading with `font-display: swap` to avoid FOIT.

---

## 3. Data model

```ts
// Answers (keyed by question id)
type Answers = {
  _name?: string;
  _stage?: 'student' | 'early-career' | 'mid-career' | 'transition' | 'other';
  // Quiz answers:
  v_rank?: string[];          // ordered list of value ids (priority 1 first)
  v1?: 1|2|3|4|5|6|7;         // likert
  // ... (see Q array in source for all ~70)
};

// Computed scores
type Scores = {
  drives: Record<DriveId, number>;     // 12 keys
  talents: Record<TalentId, number>;   // 10 keys
  values: Record<ValueId, number>;     // 12 keys
  problems: Record<ProblemId, number>; // 18 keys
  verbs: Record<VerbId, boolean>;      // which action verbs they picked
};

// Archetype
type Archetype = {
  id: string; name: string; tag: string;
  drives: DriveId[]; talents: TalentId[]; values: ValueId[];
  blurb: string; roles: string[];
};

// AI synthesis (stored under storage key 'orientation-synthesis-v2')
type Synthesis = {
  narrative: string;          // 3 paragraphs, \n\n separated
  one_line: string;           // max 22 words
  tensions: { title: string; body: string }[];   // 2 items
  shadow: { title: string; body: string }[];     // 2 items
  fields: { title: string; body: string }[];     // 4 items
  experiments: { title: string; body: string; horizon: '30 days'|'60 days'|'90 days' }[]; // 4 items
  say_no: string[];           // 4–5 short sentences
  reading: string[];          // 3 items "Title — Author (reason)"
};
```

### Scoring dimensions

- **Drives (12):** create, solve, heal, protect, teach, lead, build, explore, connect, challenge, tell, tend
- **Talents (10):** analytical, verbal, social, physical, creative, strategic, practical, relational, aesthetic, composed
- **Values (12):** truth, beauty, justice, freedom, connection, growth, service, excellence, harmony, impact, wisdom, courage
- **Problem domains (18):** health, mental, edu, climate, poverty, justice, tech, science, culture, democracy, work, children, elderly, community, animals, war, migration, spirit
- **Archetypes (8):** Builder, Healer, Teacher, Advocate, Investigator, Connector, Artist, Steward

### Scoring logic
See `score()` and `matchArchetypes()` in source.
- Likert questions: contribute `(value − 4)` to their tagged dimension (so −3 to +3).
- Rank questions: contribute `(rankSize − rankIndex) × weight` where rank 1 gets the largest boost.
- Multi-select verbs: each picked verb adds +2 to corresponding drive.
- Archetype scoring: weighted sum of drives (×1.2) + talents (×1.0) + values (×0.6). Top archetype = primary, second = secondary.

### Open-text keys fed into AI synthesis
`t_effortless, s4, s5, e_flow, p1, p2, l1, l2, l3, l6, r1, r2, r3, r4, r5` — see `buildProfilePayload()` for labels.

---

## 4. AI integration

### Current approach
Two sequential calls to `POST https://api.anthropic.com/v1/messages` with `claude-sonnet-4-20250514`, `max_tokens: 1024` each. In the artifact environment, no API key is needed (handled by Anthropic runtime). **Outside artifact, needs auth.**

### Prompt architecture

**Call 1 — Prose (`generateProse`):**
- Input: full profile payload including open responses
- Output: `{ narrative, one_line, tensions, shadow }`
- Voice instruction: *"literary, honest, mature — like a wise mentor writing a long letter. Specific, not generic. Reference their actual words. No platitudes."*

**Call 2 — Plan (`generatePlan`):**
- Input: same payload + stage-specific note
- Output: `{ fields, experiments, say_no, reading }`
- Stage note adapts recommendations: student → majors/internships; early-career → first jobs; mid-career → lateral moves; transition → bridge roles.

### Prompt engineering lessons learned (embedded in code)
- Instruct "Return ONLY a JSON object, no markdown fences, no preamble" — still strip fences defensively
- Put schema example inline with max-word counts per field
- Use "No em-dashes" instruction (LLMs over-use them, kills literary voice)
- Demand references to the user's actual words ≥2 times in narrative
- Tight word budgets keep it within max_tokens

### To improve
- **Schema validation** (Zod) on the parsed JSON — retry once if invalid
- **Streaming** for the prose call (user sees it appear, feels magical)
- **Model routing:** Sonnet for prose (quality matters), Haiku for the plan (structured output, cheaper)
- **Temperature tuning:** narrative likely benefits from 0.8–1.0, structured output from 0.4
- **Few-shot examples:** one golden example of ideal output for each call type would raise quality significantly
- **A/B testable prompt versions** stored in config
- **Fallback templates** when API fails (basic archetype description, not just an error)

### Cost estimate (Anthropic API, at late-2025 pricing)
- Sonnet 4: ~$3 per 1M input, ~$15 per 1M output
- Per report: ~4k input tokens + ~2k output tokens total (both calls)
- ≈ $0.045 per report in raw API cost
- Healthy margin at $29–49 price point

---

## 5. Visual system

### Typography
- **Display:** Fraunces (variable serif, opsz 9–144, SOFT axis)
- **Body:** Geist (modern neutral sans)
- Both loaded via Google Fonts CDN

### Color palette
```
--paper:   #F4EFE3  (warm ivory background)
--ink:     #1C1817  (warm near-black)
--accent:  #B04A22  (burnt sienna)
--muted:   #6B625A  (warm grey)
--border:  #D8CFBD  (soft tan)
--card-bg: #FBF8F1  (lighter paper)
```
Print version shifts accent to `#7A2F10` for ink-safe printing.

### Type scale
- Display hero: clamp(3rem, 8vw, 6rem)
- Section titles: text-4xl / text-5xl
- Body serif: text-lg (1.125rem)
- Body sans: text-base
- Captions: text-xs with tracking-widest uppercase for section numerals

### Motion
- Fade-in on screen change
- Pulse animation on generating screen
- No scroll-triggered or parallax effects (intentional restraint)

### Layout principles
- Max content width: 2xl (672px) for reading, 3xl (768px) for dashboard-like pages
- Cover page: centered, min-h-screen, compass hero
- Section numerals (§ I–VIII) in Fraunces italic, accent color
- Drop-cap first letter on narrative paragraph
- Card pattern: `oq-card` class, soft tan border, paper-white fill
- Shadow cards get a 3px left accent border
- `oq-paper-edge` pattern for quote blockquotes (colored left edge)

---

## 6. Component architecture

```
orientation-quiz.jsx
├── DATA
│   ├── SECTIONS (10 sections)
│   ├── Q (~70 question objects)
│   ├── DRIVE_MAP, TALENT_MAP (likert question → dimension mapping)
│   ├── DRIVE_LABELS, TALENT_LABELS, VALUE_LABELS, PROBLEM_LABELS
│   └── ARCHETYPES (8 archetype definitions)
├── SCORING
│   ├── score(answers) → Scores
│   ├── topN(obj, n)
│   └── matchArchetypes(scores) → Archetype[]
├── VISUALS
│   ├── Compass — SVG, takes (x, y) in [-1, 1]
│   ├── computeCompass(scores, answers) → { x, y }
│   └── quadrantWords(x, y) → string
├── AI
│   ├── buildProfilePayload(answers, scores, archetypes)
│   ├── callClaude(prompt, max_tokens)
│   ├── generateProse(payload)
│   └── generatePlan(payload)
├── UI COMPONENTS
│   ├── Intro — landing screen with begin/continue
│   ├── Intake — name + stage capture
│   ├── SectionIntro — between-section divider
│   ├── LikertQ, SingleQ, MultiQ, RankQ, TextQ, PairedQ
│   ├── QuestionView — polymorphic dispatcher
│   ├── GeneratingScreen — loading states
│   ├── ErrorScreen — API failure fallback
│   └── Results — the full report
└── OrientationQuiz (default export)
    ├── state: screen, currentIdx, answers, seenSections
    ├── persists to window.storage
    └── routes between screens
```

### For a real deployment, split this into:
```
src/
├── data/
│   ├── questions.ts
│   ├── scoring.ts
│   ├── archetypes.ts
│   └── labels.ts
├── components/
│   ├── quiz/
│   │   ├── QuestionView.tsx
│   │   ├── Likert.tsx, Single.tsx, Multi.tsx, Rank.tsx, Text.tsx, Paired.tsx
│   │   └── SectionNav.tsx
│   ├── results/
│   │   ├── Compass.tsx
│   │   ├── Cover.tsx
│   │   ├── Narrative.tsx
│   │   ├── Anatomy.tsx  (bars, values, domains)
│   │   ├── Tensions.tsx
│   │   ├── Fields.tsx
│   │   ├── Experiments.tsx
│   │   ├── Edges.tsx    (say-no + reading)
│   │   ├── OwnWords.tsx
│   │   └── Summary.tsx
│   └── states/
│       ├── Intro.tsx, Intake.tsx, Generating.tsx, Error.tsx
├── lib/
│   ├── storage.ts (IndexedDB / Supabase wrapper)
│   ├── synthesis.ts (prompts + API calls)
│   └── pdf.ts (server-side PDF generation)
├── api/
│   ├── /synthesize (server route calling Anthropic with auth)
│   ├── /pay (Stripe)
│   └── /report/[id] (retrieve saved reports)
└── app/
    ├── page.tsx (marketing)
    ├── quiz/page.tsx (the assessment)
    └── report/[id]/page.tsx (shareable result)
```

---

## 7. Roadmap to v1 launch

### Sprint 1 — Port out of artifact (2 weeks)
- Set up Next.js 15 / Astro project
- Extract data, scoring, components into modular files with TypeScript
- Replace `window.storage` with IndexedDB for local + Supabase for synced
- Set up Anthropic API route server-side with key from env
- Ship the free quiz (no payment)

### Sprint 2 — Report generation + PDF (2 weeks)
- Add schema validation (Zod) on synthesis output
- Implement server-side PDF rendering (Puppeteer / React-PDF / Playwright)
- Email delivery of PDF (Resend / Postmark)
- Shareable read-only report URLs (optional password-protect)

### Sprint 3 — Monetization (2 weeks)
- Stripe checkout for one-off $29–49 purchases
- Gating: free quiz → preview of archetype → paywall → full report
- "Preview" should be genuinely useful, not a tease (give the archetype + one-line free; paywall the narrative, tensions, shadow, fields, experiments, say-no)
- Basic account system (magic-link auth via Supabase)

### Sprint 4 — Institutional features (3 weeks)
- Admin console for career-center licensing
- Bulk seat management
- Custom branding per institution
- Aggregate analytics (what archetypes show up in this cohort? no PII)

### Sprint 5 — Polish + launch (1 week)
- Marketing site with sample report
- Legal review of disclaimer language
- Payment flows tested
- Initial users recruited (Product Hunt launch, or institutional first)

---

## 8. Monetization hooks (where paywalls go)

**Preview → Purchase funnel:**

1. **Free:** Full quiz, intake, section progress, and after completion:
   - Archetype name + tag
   - One-line (if generated — maybe gate this behind purchase too)
   - Basic scoring bars
   - First of the tension/shadow (as a teaser)
   - CTA: "Unlock your full 8-page synthesis — $29"

2. **Paid ($29):** Everything else — narrative, full tensions, shadow, fields, experiments, say-no, reading, own-words return, summary card, PDF download, lifetime access via email.

3. **Premium ($49):**
   - Same as paid, plus:
   - 3-month "return to it" email nudge with re-synthesis option
   - A second variant "shadow report" (darker, sharper)
   - Share-card image for social

4. **Institutional ($500–2000/yr):**
   - Bulk seats, custom branding, admin dashboard, aggregate insights

### Legal & ethical guardrails
- Explicit disclaimer: **"This is a reflection tool, not a diagnostic or clinical assessment. Not a substitute for professional career counseling or mental health care."**
- Do NOT claim scientific validation unless you run actual validation studies (Cronbach's alpha, test-retest reliability, etc.)
- Don't market to under-16s without parental consent flow
- Store only what's needed. Let users delete their data.
- Be honest in marketing: "literary" and "insightful" ≠ "scientifically measured"

---

## 9. Technical recommendations

- **Framework:** Next.js 15 App Router (server actions for API calls, easy Vercel deploy) or Astro (if mostly static with islands).
- **Styling:** Tailwind v4, keep the CSS variable-driven palette.
- **Database:** Supabase (Postgres + auth + row-level security) for simplicity.
- **Payments:** Stripe Checkout (don't build your own).
- **Email:** Resend.
- **PDF:** Puppeteer on a serverless function (reuse the existing React components with `@media print`).
- **Hosting:** Vercel.
- **Analytics:** PostHog or Plausible (privacy-friendly; this is an introspective tool, respect that).
- **Monitoring:** Sentry for errors, especially around AI call failures.

### Anthropic SDK
Use `@anthropic-ai/sdk` server-side with API key from env. Don't expose key to client. Server route:

```ts
// app/api/synthesize/route.ts
import Anthropic from '@anthropic-ai/sdk';
const client = new Anthropic();

export async function POST(req: Request) {
  const { payload, phase } = await req.json();
  // auth check here — user has paid?
  const prompt = phase === 'prose' ? buildProsePrompt(payload) : buildPlanPrompt(payload);
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });
  return Response.json({ content: msg.content });
}
```

---

## 10. Files in this handoff

- `orientation-quiz.jsx` — the full working React artifact (1,550 lines). JSX-valid, runs in Claude.ai artifact environment.
- `spec-sheet.md` — this document.

The artifact is a faithful working prototype of the product. Every feature described here is implemented in it in some form. Use it as the north star for behavior and voice; rewrite the architecture for production. Don't port the file verbatim — it's intentionally monolithic for portability to the artifact runtime.

---

## Notes to the developer

- The voice of this product is its moat. Protect the writing. Any AI prompt change needs to preserve the "mature mentor, literary, specific" register. Don't let it drift toward generic coach-speak.
- The static archetype blurbs were written with care. Rewrite them if you want, but don't let them become boring.
- The quiz length (~70 questions) is a feature, not a bug. Short quizzes produce shallow results. The commitment the user makes to the quiz is part of what earns them the report.
- Before launching, take the quiz yourself. Print the report. Read it on paper. If it doesn't feel like a real reference document, fix it.
- First institutional customer is worth more than 100 individual customers. Go find a small college or career center willing to pilot.
