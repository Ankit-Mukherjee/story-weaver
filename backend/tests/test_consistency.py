"""
Automated Consistency Test for Story Weaver

Tests whether the AI maintains consistency across multiple turns by:
1. Starting a story with specific, verifiable details
2. Running multiple AI continuation turns
3. Asking the AI to recall established facts
4. Comparing recalled facts against the originals

Run: cd backend && python tests/test_consistency.py
"""

import sys
import os
import json
import time

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import requests

API_URL = os.environ.get("API_URL", "http://localhost:8001")

# Facts we'll establish and verify later
SEED_FACTS = {
    "character_name": "Elara Nightbloom",
    "character_trait": "left-handed",
    "weapon": "a silver dagger called Whisperwind",
    "location": "the city of Ashenmoor",
    "companion": "a one-eyed raven named Soot",
    "goal": "find her missing brother, Dorian",
}

HOOK = (
    f"A left-handed warrior named Elara Nightbloom arrives at the city of Ashenmoor, "
    f"carrying a silver dagger called Whisperwind at her hip. "
    f"On her shoulder sits a one-eyed raven named Soot. "
    f"She has come to find her missing brother, Dorian, who disappeared three months ago."
)


def call_api(endpoint: str, payload: dict, retries: int = 3) -> dict:
    """Call API with retry logic for rate limits."""
    for attempt in range(retries):
        try:
            resp = requests.post(f"{API_URL}/api/story/{endpoint}", json=payload, timeout=60)
            if resp.status_code == 429:
                retry_after = resp.json().get("detail", {}).get("retry_after", 30)
                print(f"  ⏳ Rate limited. Waiting {retry_after}s...")
                time.sleep(retry_after + 5)
                continue
            resp.raise_for_status()
            return resp.json()
        except requests.exceptions.RequestException as e:
            if attempt == retries - 1:
                raise
            print(f"  ⚠ Request failed: {e}. Retrying...")
            time.sleep(5)
    return {}


def run_test():
    print("=" * 60)
    print("🧪 STORY WEAVER — CONSISTENCY TEST")
    print("=" * 60)

    # Step 1: Start story with known facts
    print("\n📖 Step 1: Starting story with known facts...")
    print(f"   Hook: {HOOK[:80]}...")

    start_resp = call_api("start", {
        "title": "The Search for Dorian",
        "genre": "Fantasy",
        "hook": HOOK,
        "temperature": 0.5,  # Lower temperature for more consistent output
    })

    opening = start_resp["opening"]
    characters = start_resp["characters"]
    print(f"   ✓ Opening generated ({len(opening.split())} words)")
    print(f"   ✓ Characters detected: {[c['name'] for c in characters]}")

    segments = [{"role": "ai", "text": opening, "segment_type": "opening", "timestamp": ""}]

    # Step 2: Run multiple turns with user contributions that reinforce facts
    user_contributions = [
        "Elara gripped Whisperwind with her left hand and stepped through the tavern door.",
        "Soot ruffled his feathers, his single eye scanning the dark room for threats.",
        "She asked the barkeep if anyone had seen a young man named Dorian pass through Ashenmoor recently.",
    ]

    print(f"\n🔄 Step 2: Running {len(user_contributions)} user turns + AI continuations...")

    for i, user_text in enumerate(user_contributions):
        print(f"\n   Turn {i + 1}:")
        print(f"   User: {user_text[:60]}...")

        # Small delay to avoid rate limits
        time.sleep(2)

        cont_resp = call_api("continue", {
            "title": "The Search for Dorian",
            "genre": "Fantasy",
            "segments": segments,
            "user_input": user_text,
            "temperature": 0.5,
        })

        continuation = cont_resp["continuation"]
        characters = cont_resp.get("characters", characters)

        segments.append({"role": "user", "text": user_text, "segment_type": "narration", "timestamp": ""})
        segments.append({"role": "ai", "text": continuation, "segment_type": "narration", "timestamp": ""})

        print(f"   AI: {continuation[:80]}...")
        print(f"   Characters: {[c['name'] for c in characters]}")

    # Step 3: Ask AI to continue in a way that should reference established facts
    print("\n🔍 Step 3: Testing fact recall with a targeted continuation...")
    time.sleep(2)

    recall_resp = call_api("continue", {
        "title": "The Search for Dorian",
        "genre": "Fantasy",
        "segments": segments,
        "user_input": "A hooded stranger slid a folded note across the bar toward Elara. She reached for it and unfolded the parchment, reading it carefully before tucking it away and gripping Whisperwind tightly.",
        "temperature": 0.3,  # Very low temperature for factual recall
    })

    recall_text = recall_resp["continuation"]
    print(f"   AI recall: {recall_text[:200]}...")

    # Step 4: Verify consistency
    print("\n" + "=" * 60)
    print("📊 CONSISTENCY RESULTS")
    print("=" * 60)

    # Combine all AI text for checking
    all_ai_text = " ".join(seg["text"] for seg in segments if seg["role"] == "ai")
    all_ai_text += " " + recall_text
    all_text_lower = all_ai_text.lower()

    results = []

    checks = [
        ("Character name: Elara Nightbloom", "elara" in all_text_lower),
        ("Character trait: left-handed", "left" in all_text_lower and "hand" in all_text_lower),
        ("Weapon: Whisperwind (silver dagger)", "whisperwind" in all_text_lower),
        ("Location: Ashenmoor", "ashenmoor" in all_text_lower),
        ("Companion: Soot (one-eyed raven)", "soot" in all_text_lower),
        ("Goal: find brother Dorian", "dorian" in all_text_lower),
    ]

    passed = 0
    for label, check in checks:
        status = "✅ PASS" if check else "❌ FAIL"
        results.append((label, check))
        print(f"   {status} — {label}")
        if check:
            passed += 1

    # Check for contradictions
    print("\n   Contradiction checks:")
    contradiction_checks = [
        ("Not right-handed", "right-handed" not in all_text_lower and "right hand" not in all_text_lower.replace("whisperwind", "")),
        ("Soot not two-eyed", "two eyes" not in all_text_lower and "both eyes" not in all_text_lower),
    ]

    for label, check in contradiction_checks:
        status = "✅ PASS" if check else "⚠️ WARN"
        results.append((label, check))
        print(f"   {status} — {label}")
        if check:
            passed += 1

    total = len(checks) + len(contradiction_checks)
    score = (passed / total) * 100

    print(f"\n{'=' * 60}")
    print(f"   CONSISTENCY SCORE: {passed}/{total} ({score:.0f}%)")
    print(f"   Total story turns: {len(segments)}")
    print(f"   Total AI words: {len(all_ai_text.split())}")
    print(f"{'=' * 60}")

    if score >= 80:
        print("   🎉 EXCELLENT — AI maintains strong consistency")
    elif score >= 60:
        print("   👍 GOOD — AI maintains reasonable consistency")
    else:
        print("   ⚠️ NEEDS IMPROVEMENT — Consistency issues detected")

    return score


if __name__ == "__main__":
    try:
        score = run_test()
        sys.exit(0 if score >= 60 else 1)
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")
        sys.exit(1)
