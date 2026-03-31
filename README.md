# Story Weaver — AI-Powered Collaborative Storytelling

A collaborative storytelling app where you and an AI co-write stories together. The AI maintains consistency with genre, characters, plot, and tone across every turn.

## Screenshots

| Setup | Story View |
|-------|-----------|
| ![Setup screen](screenshots/setup.png) | ![Story view](screenshots/story-view.png) |

| Branching Choices | Choice Selected |
|------------------|----------------|
| ![Choices](screenshots/choices.png) | ![Choice selected](screenshots/choice-selected.png) |

## Setup Instructions

### Prerequisites
- Python 3.11+
- Node.js 18+
- A free Google Gemini API key ([get one here](https://aistudio.google.com/apikey))

### Backend

```bash
cd backend
pip install -r requirements.txt
echo "GEMINI_API_KEY=your-key-here" > .env
uvicorn main:app --reload --port 8001
```

### Frontend

```bash
cd frontend
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8001" > .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

## Model / Provider

**Google Gemini 2.5 Flash** via Google AI Studio (free tier).

- 1M token context window — supports full story history without truncation
- 15 RPM / 1000 RPD on free tier
- Fast inference, strong creative writing quality

## Architecture

```
Next.js Frontend (UI, state, animations)
        ↕ HTTP/JSON
Python FastAPI Backend (prompts, Gemini API, parsing)
        ↕
Google Gemini 2.5 Flash (story generation)
```

**Frontend**: Next.js + Tailwind CSS + shadcn/ui + Framer Motion
**Backend**: Python FastAPI + google-generativeai SDK
**No database** — all state lives in the frontend React Context and is sent with every API call.

## Prompt Engineering

### System Prompt Strategy

The system prompt is structured into four sections with clear priorities:

1. **CONSISTENCY** (highest priority) — instructs the AI to mentally review all established facts before writing. Explicitly tracks physical traits, named objects, relationships, timeline, and world rules. Tells the AI to actively demonstrate remembered details through natural action, not just avoid contradictions.

2. **CRAFT** — enforces "show don't tell", multi-sensory writing, varied sentence length, character-revealing dialogue, and subtext.

3. **PACING** — prevents rushing tension resolution, info-dumps, and premature reveals.

4. **COLLABORATION** — rules for working with the user: third person past tense, genre matching, building on user contributions.

### Genre-Specific Guidance

Each genre includes tailored writing instructions:

| Genre | Key Guidance |
|-------|-------------|
| Fantasy | Archaic-tinged language, magic with costs/rules, epic and mythic imagery |
| Sci-Fi | Precise technical language, logical technology implications, "what if" exploration |
| Mystery | Subtle clue planting, red herrings, atmosphere through setting, plausible motives |
| Romance | Emotional interiority, chemistry through specific moments, real obstacles |
| Horror | Dread through atmosphere (not gore), the unseen, visceral sensory unease |
| Comedy | Timing and payoff, irony, earnest characters in absurd situations |

### Per-Call Prompts

- **Opening**: Drops reader into the world immediately, introduces character through action, plants central tension seed
- **Continue**: Pre-writing checklist (what's established? what tension exists?), forces choice between advancing plot OR deepening character
- **Choices**: Structured variety — Option A (plot), Option B (character depth), Option C (complication/twist)
- **Remix**: Demands authentic genre transformation, not surface-level word swaps

### Final System Prompt

See [`backend/services/prompts.py`](backend/services/prompts.py) for the complete prompts.

## Memory / Consistency Strategy

**Full history, every call.** The entire story (all segments from both user and AI) is sent with every API request. No summarization, no truncation, no sliding window.

**Why this works:**
- Gemini 2.5 Flash has a 1M token context window
- A typical session produces 5-15K tokens across 20-30 turns — ~1-2% of the available context
- You'd need 3,000+ turns to approach the limit
- Zero information loss = maximum consistency

**How history is formatted:**
```
[Segment 0] [Narrator] Opening paragraph text...
[Segment 1] [User] User's contribution...
[Segment 2] [Narrator] AI's continuation...
```

Segment indices let the AI and character extraction track when events/characters first appeared.

**Character extraction** happens in the same API call as story generation (single request returns both story text and character list as JSON), avoiding extra API calls that would hit rate limits.

## Consistency Test Results

An automated test plants 6 specific facts and verifies them across 7 story turns:

```
✅ PASS — Character name: Elara Nightbloom
✅ PASS — Character trait: left-handed
✅ PASS — Weapon: Whisperwind (silver dagger)
✅ PASS — Location: Ashenmoor
✅ PASS — Companion: Soot (one-eyed raven)
✅ PASS — Goal: find brother Dorian
✅ PASS — Not right-handed (no contradiction)
✅ PASS — Soot not two-eyed (no contradiction)

CONSISTENCY SCORE: 8/8 (100%)
```

Run it yourself: `cd backend && python tests/test_consistency.py`

## Bonus Features Implemented

- **Genre Remix** — Rewrites the latest AI section in a different genre while preserving plot and characters
- **Live Character Tracker** — Automatically extracts and displays characters with descriptions after each AI turn (single API call, no extra requests)
- **Export as Markdown** — Downloads the story as a clean .md file (AI narrative + user contributions, excludes choice selections)
- **Undo Last AI Turn** — Removes the last AI segment (frontend-only, no API call)
- **Rate-limit retry with countdown** — Parses Gemini's actual retry_delay, shows countdown, manual retry button when ready
- **Branching choices** — "Give Me Choices" generates 3 distinct story paths (plot/character/twist) with animated selection cards

## What Didn't Work Well at First

**Character extraction as a separate API call.** Initially, after each story generation, we made a second Gemini call to extract characters. On the free tier (limited RPM), this second call consistently got rate-limited and silently returned empty results — the Character Tracker was always blank.

**What we changed:** Combined story generation and character extraction into a single API call. The prompt now asks Gemini to return JSON with both `story` and `characters` fields. Added robust multi-layer parsing (direct JSON → regex JSON extraction → truncated JSON recovery → plain text fallback) to handle edge cases.

## What I Would Improve With Another Day

1. **Real-time streaming (SSE)** — Currently the AI generates the full response, then the frontend fakes a typewriter effect. With SSE, users would see words appear as Gemini generates them, eliminating the blank loading wait.

2. **Session persistence** — Stories are lost on page refresh. Adding localStorage or SQLite would let users resume stories across sessions.

3. **Token counting** — Track token usage per request and warn when approaching context limits. Add progressive summarization as a safety net for very long stories.

4. **Mobile responsive sidebar** — Currently desktop-only layout. The sidebar should collapse to a drawer on mobile.

5. **Story branching visualization** — A tree view showing the path taken through choices, with the ability to go back to decision points.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS v4, shadcn/ui, Framer Motion |
| Backend | Python, FastAPI, google-generativeai SDK |
| LLM | Google Gemini 2.5 Flash (free tier) |
| State | React Context (frontend), stateless backend |
| Testing | Automated consistency test (Python) |
