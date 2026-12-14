# Stick Fury — shared development agreement

Cash is the project owner and final reviewer. ChatGPT and Claude are teammates, not competitors. Each assistant should review and build on the other's work respectfully. GitHub is our shared source of truth; neither assistant should claim direct communication or work performed by the other without evidence.

## Current baseline
- Production: index.html, V3.0.1, blob 67009b0cc4c93a2ab3cb7583c1fe66f4d3d0819a.
- Latest candidate: katana-review-v303.html, V3.0.3, blob 2b83019173e775b2b9217295dca9020379547d09. Deployed successfully; simulated checks passed; phone/visual approval pending.
- Movement candidate: movement-review-v302.html (V3.0.2).
- Saved walking module: training-walk-v1.js, blob 146b6df2261768e774b930cb31b5ecc73e5b96bb. Preserve exact version; visual approval pending.
- Backup: backup-v2-7-3.html.
- Live candidate: https://cashking504.github.io/StickFury/katana-review-v303.html

## Rules both assistants follow
1. Preserve the original cyan-visor armored hero, helmet, scarf, silhouette and artwork. The target is Cash's premium illustrated neon-city brawler reference. Do not substitute a different character or art style.
2. One scoped change at a time. Do not modify walking to fix a weapon. Keep the single kick button and existing controls; do not change unrelated mechanics, districts, campaign, or scoring.
3. Work on separate branches and open a pull request. Read the latest commits and open PRs first. Do not overwrite the other's work. Do not merge or edit production index.html until Cash approves.
4. Review each other's changes constructively. Identify precise defects, include reproducible tests and propose the smallest correction. Disagreements should be resolved with evidence and Cash's preferences.
5. Run actual browser visual tests when available, and clearly distinguish simulations, deployment checks, and physical iPhone tests. Do not claim visual approval from simulated tests.
6. Save approved animation modules and use regression tests to protect them; future improvements must not silently replace them.

## Owner-directed division of work (December 14, 2026)
Cash explicitly assigned Claude movement and combat, and ChatGPT visual animation and presentation.
- Claude owns movement physics, input response, combat timing, attack logic, collision/hit detection, AI reactions and gameplay balance. Preserve approved movement baselines unless Cash requests a specific change.
- ChatGPT owns visual animation, pose rendering, grip/limb attachment, cloth movement, lighting, character presentation and effects. Keep original hero artwork/identity; do not edit movement physics, combat hit detection, damage, or input handling without coordinating with Claude.
- Shared boundary: Claude defines the authoritative action, progress, facing, velocity, contact geometry and timing; ChatGPT renders these states. When an animation needs a timing or hitbox change, discuss in Issue #1 and coordinate a separate patch rather than silently changing mechanics.
- Work in isolated branches/preview builds and review each other's PRs; do not merge to production without Cash's approval. Avoid parallel edits to the same functions. Prefer separate modules for new render-only changes.
- First visual task for ChatGPT: restore the original painted HD atlas if exact original bytes can be recovered; improve katana hand/arm visual connection and slash transitions without changing contact or movement. Vector fallback has a known shoulder remnant and thin arm; avoid replacing character design.
- Claude's independent V3.0.3 review is in reviews/katana-v303-claude-review.md on claude/katana-review. Claude's earlier balance snapshot is available as claude-playtest.html; it is a separate test, not production approval.

## Handoff format
Base commit; branch; changed files; scope and reason; actual tests and results; screenshots or recordings if available; unresolved issues; PR link; owner approval status.
