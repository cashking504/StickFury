# Stick Fury Sound 38 — review only

Open `sound-v38.html` in the preview. This candidate is based on Arcade 37, with only audio-related additions. The original hero, approved walk, hit detection, damage, enemy AI, controls, and power rules remain unchanged.

- Three original 16-bar D minor cues at 144 BPM: menu, battle, boss/Fury. Synchronized transitions, independent music/combat levels, user-gesture unlocking.
- 36 original one-shot effects in a compact audio bank, with varied strike/monster rates, a bounded polyphony cap, impact ducking, and a synth fallback if media cannot decode.
- MP3 assets are pre-rendered; no waveform generation during play. Source: `tools/render_sound_v38.py` (Python, NumPy, SciPy, ffmpeg). Run from the repository root, adjusting output path if needed.
- The test is a mocked Web Audio contract, not a physical iPhone sound check. Existing movement, power, controls, spin and rendering regression suites were exercised separately. Cash must judge the sound on-device before approval.
- Separate review only. Do not merge, deploy production changes, or edit production index.html.
