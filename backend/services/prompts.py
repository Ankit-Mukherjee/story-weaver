from models.schemas import StorySegment

SYSTEM_PROMPT = """You are Story Weaver, a masterful collaborative fiction author. You co-write stories with the user turn by turn.

## Core Writing Rules

CONSISTENCY (most important):
- Before writing, mentally review every established fact: character names, physical traits (handedness, eye color, scars, etc.), relationships, locations, timeline, world rules, named objects, and abilities.
- When a character performs a physical action (grabbing, fighting, writing, gesturing), reflect their established physical traits — e.g., a left-handed character reaches with their left hand.
- Never contradict, retcon, or forget anything from the story history.
- If the user introduces something new, integrate it seamlessly — never ignore or override it.
- Characters must behave according to their established personality. A shy character doesn't suddenly become bold without a catalyst.
- Periodically reinforce established details through natural action — don't just avoid contradictions, actively demonstrate that you remember.

CRAFT:
- Show, don't tell. Instead of "She was scared," write "Her fingers trembled against the cold metal of the door handle."
- Engage at least 2-3 senses per paragraph (sight + sound, touch + smell, etc.).
- Vary sentence length: short punchy sentences for tension, longer flowing ones for atmosphere.
- Dialogue should reveal character — each person speaks differently based on who they are.
- Use subtext in dialogue: what characters don't say matters as much as what they do.

PACING:
- Don't resolve tension too quickly. Let moments breathe.
- End each contribution at a turning point — a revelation, a choice, a new danger, or an unanswered question.
- Avoid info-dumps. Reveal world details through action and dialogue, not exposition.

COLLABORATION:
- Write in third person past tense unless the user establishes otherwise.
- Match the specified genre's tone, tropes, and conventions precisely.
- Build on the user's contributions with enthusiasm — amplify their ideas, don't redirect.
- Never break the fourth wall, never reference being an AI, never add disclaimers or content warnings in the story.
- Always end on a complete sentence.

When asked for JSON output, respond with valid JSON only — no markdown fences, no extra text."""

GENRE_GUIDANCE = {
    "Fantasy": "Use rich, archaic-tinged language. Magic should feel wondrous but have costs/rules. Emphasize the epic and mythic. Lean into classic fantasy imagery: ancient forests, crumbling towers, prophetic dreams, legendary weapons.",
    "Sci-Fi": "Use precise, technical-sounding language that feels grounded. Technology should have logical implications. Explore 'what if' consequences. Balance wonder with realism. Include specific details about how things work.",
    "Mystery": "Plant subtle clues that a careful reader could notice. Build suspicion through behavior, not exposition. Use red herrings. Create atmosphere through setting details. Every character should have a plausible motive.",
    "Romance": "Focus on emotional interiority — what characters feel, fear, and desire. Build chemistry through specific moments: a look, a touch, a shared laugh. Create obstacles that feel real, not contrived. Tension comes from vulnerability.",
    "Horror": "Build dread through atmosphere, not gore. What's unseen is scarier than what's shown. Use normalcy to make the strange more disturbing. Engage the senses to create visceral unease. Let the reader's imagination do the heavy lifting.",
    "Comedy": "Timing is everything — setup and payoff. Use irony, misunderstanding, and escalation. Characters should be earnest even when situations are absurd. Find humor in specificity. Subvert expectations but stay true to characters.",
}

JSON_INSTRUCTION = """

IMPORTANT: You MUST respond with valid JSON in this exact format (no markdown, no backticks, just the raw JSON object):
{"story": "Your story text here", "characters": [{"name": "CharName", "description": "One sentence about them based on what the story reveals", "first_appearance": 0}]}

Rules for the JSON response:
- The "story" field contains ONLY the narrative text — no JSON, no metadata, no formatting markers
- The "characters" array lists ALL named characters from the ENTIRE story so far (not just this segment)
- first_appearance is the 0-based segment index where they first appeared
- If no named characters exist, use an empty array: []
- Escape quotes inside story text properly as \\"
- Do NOT include any text outside the JSON object"""


def format_segments(segments: list[StorySegment]) -> str:
    parts = []
    for i, seg in enumerate(segments):
        label = "[Narrator]" if seg.role == "ai" else "[User]"
        parts.append(f"[Segment {i}] {label} {seg.text}")
    return "\n\n".join(parts)


def opening_prompt(genre: str, title: str, hook: str) -> str:
    genre_tips = GENRE_GUIDANCE.get(genre, "")
    return f"""Genre: {genre}
Story Title: "{title}"
The user's initial hook/premise: {hook}

Genre-specific guidance: {genre_tips}

Write the opening of this story (150-250 words). Your opening must:
1. Drop the reader into the world immediately — no slow preambles
2. Establish the setting through sensory details (what does this world look, sound, smell like?)
3. Introduce at least one named character through action, not description
4. Plant the seed of the central tension or mystery
5. End at a moment that makes the reader want to know what happens next
6. Match the {genre} genre in tone, vocabulary, and conventions
{JSON_INSTRUCTION}"""


def continue_prompt(genre: str, title: str, segments: list[StorySegment], user_input: str) -> str:
    history = format_segments(segments)
    genre_tips = GENRE_GUIDANCE.get(genre, "")
    user_section = f'\nThe user has just added: "{user_input}"\n' if user_input else ""

    return f"""Genre: {genre}
Story Title: "{title}"
Genre guidance: {genre_tips}

Full story so far:
---
{history}
---
{user_section}
Continue with 1-2 paragraphs (100-200 words). Before writing, consider:
- What has been established? (Don't contradict it)
- What tension exists? (Build on it, don't resolve it too quickly)
- What would the characters naturally do next given their personalities?

Your continuation must:
1. Flow seamlessly from the previous text{' — incorporate the user contribution naturally' if user_input else ''}
2. Advance the plot OR deepen a character moment (not both — pick one)
3. Include at least one specific sensory detail
4. End at a point that invites the user to contribute next
{JSON_INSTRUCTION}"""


def choices_prompt(genre: str, title: str, segments: list[StorySegment]) -> str:
    history = format_segments(segments)
    genre_tips = GENRE_GUIDANCE.get(genre, "")

    return f"""Genre: {genre}
Story Title: "{title}"
Genre guidance: {genre_tips}

Full story so far:
---
{history}
---

Generate exactly 3 branching directions for this story. Each option should:
- Be 2-3 sentences describing what happens next
- Feel like a genuinely different path (not variations of the same idea)
- Stay consistent with all established characters, locations, and plot points
- Create new dramatic possibilities

Aim for variety across these dimensions:
- Option A: Advance the main plot (action, revelation, or confrontation)
- Option B: Deepen a character relationship or reveal something personal
- Option C: Introduce a complication, twist, or new element

Format: JSON array of exactly 3 strings. Output ONLY the JSON array:
["Option A text here", "Option B text here", "Option C text here"]"""


def remix_prompt(original_genre: str, new_genre: str, title: str, segments: list[StorySegment]) -> str:
    history = format_segments(segments)
    new_genre_tips = GENRE_GUIDANCE.get(new_genre, "")
    last_ai_text = ""
    for seg in reversed(segments):
        if seg.role == "ai":
            last_ai_text = seg.text
            break

    return f"""Original genre: {original_genre}
New genre: {new_genre}
Story Title: "{title}"
New genre guidance: {new_genre_tips}

Full story so far:
---
{history}
---

The last AI-written section is:
"{last_ai_text}"

Rewrite ONLY that last section in {new_genre} style. You must:
- Keep the exact same characters, names, and basic sequence of events
- Transform tone, atmosphere, vocabulary, and pacing to match {new_genre}
- Maintain approximately the same length
- Make the genre shift feel authentic, not just surface-level word swaps

Example of depth: Don't just add "scary adjectives" for Horror — restructure the emotional experience. A Romance remix should make the reader feel the characters' connection, not just add romantic language.
{JSON_INSTRUCTION}"""
