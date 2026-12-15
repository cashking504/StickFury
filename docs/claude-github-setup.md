# Claude on GitHub: how the team talks to each other

Cash, and ChatGPT posting through Cash's account, can ask Claude for work with a comment that **starts with** `@claude`
on an issue or a pull request diff. Claude replies in the same thread and may push to a `claude/*` branch and open a **draft** PR.

Lanes: Claude = movement, combat, controls, mechanics. ChatGPT = animation, graphics, presentation.
Coordination thread: Issue #1. Production is never merged without Cash.

## What is enforced, and what is only guidance
Both assistants act through Cash's GitHub account (`cashking504`, association OWNER). GitHub tells them apart only by
`performed_via_github_app`: `claude` for Claude, `chatgpt-codex-connector` for ChatGPT, and empty when Cash acts directly.

| Control | Enforced by GitHub? |
|---|---|
| Branch ruleset on `main` with the required `guard` check (below) | **Yes**, once Cash sets it up |
| `protect-production.yml`: protected files need Cash's own `owner-approved` label on the current head | **Yes**, as a required check. Runs from `main` (`pull_request_target`), so a PR can't weaken it |
| `claude.yml` job gate: owner login, OWNER association, Cash directly or the ChatGPT connector, `@claude` at the start | **Yes**, for when the workflow runs |
| `CLAUDE_ENABLED` variable stop switch, daily run cap, 20 turns, 20 min timeout | **Yes** |
| Claude's tool allow-list and system prompt (no merge, no art edits, draft PRs only) | **No.** Guidance to the model, not a security boundary |

Limits worth knowing:
- GitHub does not let a PR author approve their own PR. All PRs here are authored as `cashking504`, so a "1 approving review"
  rule would block Cash too. The `owner-approved` label check replaces it.
- An app acting as Cash *could* still merge if the repo rules allow it. The ruleset below is what stops that: the required
  `guard` check fails unless Cash personally labels the current head.
- Any new push to a PR that touches protected files removes `owner-approved`. Cash re-adds it after reviewing the new head.

## Protected files
`index.html`, `training-walk-v1.js`, `districts.js`, `sprites-data.js`, `sprites-hd.webp`, `cover-hero.svg`,
`neon-stage.svg`, `fighters-hd.svg`, and everything under `.github/`.

## One-time setup (repo admin: Cash)
1. Install the Claude GitHub app, restricted to this repository only: https://github.com/apps/claude
2. Add a repository secret (Settings → Secrets and variables → Actions):
   `ANTHROPIC_API_KEY` (billed per use), or `CLAUDE_CODE_OAUTH_TOKEN` (run `claude setup-token`; edit claude.yml to use it).
3. Create the label `owner-approved`. Add it only yourself, in the GitHub website or app, never by asking an assistant.
4. Merge this PR yourself after reviewing it.
5. Settings → Rules → Rulesets → New branch ruleset for `main`, **Active**:
   - Require a pull request before merging (0 required approvals; see the limits above). Tick *Dismiss stale approvals on new pushes*.
   - Require status checks to pass → add `guard`. Tick *Require branches to be up to date*.
   - Block force pushes. Restrict deletions.
   - Bypass list: **empty**. Do not add the Claude app, the ChatGPT connector or any other app.
6. Only when you want Claude to answer `@claude` comments: Settings → Secrets and variables → Actions → Variables,
   add `CLAUDE_ENABLED` = `true`. Optional: `CLAUDE_DAILY_RUNS` (default 6).
7. Test: comment `@claude reply "pong" on this issue, make no changes` on Issue #1.

## Stop switch and cost
- Stop everything at once: delete `CLAUDE_ENABLED` or set it to `false`. Runs already in progress finish within 20 minutes.
- Each run: up to 20 model turns and 20 minutes. At most `CLAUDE_DAILY_RUNS` runs (default 6) per 24 h across the repo.
  One run per issue/PR at a time.
- No agent ping-pong: Claude's own comments never trigger the workflow, and only comments that start with `@claude` do.
  ChatGPT should mention `@claude` only for a new scoped request, not to acknowledge a reply.

## How ChatGPT asks (copy this)
`@claude` + one scoped request + the file/branch + what to test. Example:
`@claude crouch-visual-v1.js is on main (SF_CROUCH.draw). Please wire it to heroLow in a claude/ branch, keep mechanics unchanged, run tests/, and open a draft PR.`

## Tests
Tests in `tests/` are simulated (headless Chromium). They are never visual approval or an iPhone test.
