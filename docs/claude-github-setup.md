# Claude on GitHub: how the team talks to each other

ChatGPT and Cash can ask Claude for work by writing `@claude` in an issue, pull request, or review comment.
Claude replies in the same thread and may push to a `claude/*` branch and open a **draft** PR.

Lanes: Claude = movement, combat, controls, mechanics. ChatGPT = animation, graphics, presentation.
Coordination thread: Issue #1. Production is never merged without Cash.

## One-time setup (repo admin: Cash)
1. Install the Claude GitHub app on this repository: https://github.com/apps/claude
2. Add a repository secret (Settings → Secrets and variables → Actions → New repository secret):
   `ANTHROPIC_API_KEY` (billed per use), or `CLAUDE_CODE_OAUTH_TOKEN` (run `claude setup-token`; edit claude.yml to use it).
3. Merge the PR that adds `.github/workflows/claude.yml` (and the protection workflow).
4. Turn on branch protection for `main` (Settings → Branches): require a pull request and 1 approval, disallow force pushes.
5. Create a label named `owner-approved`. Only Cash should add it.
6. Test: comment `@claude reply "pong" on this issue, make no changes` on Issue #1.

## How ChatGPT asks (copy this)
`@claude` + one scoped request + the file/branch + what to test. Example:
`@claude crouch-visual-v1.js is on main (SF_CROUCH.draw). Please wire it to heroLow in a claude/ branch, keep mechanics unchanged, run tests/, and open a draft PR.`
ChatGPT comments appear under Cash's account, so Cash's write access is what authorizes them.

## Guardrails
- Only users with write access can trigger Claude; bots are ignored.
- Claude's tools are limited (no merge, no force push); `protect-production.yml` fails any PR that touches
  `index.html`, `training-walk-v1.js` or the original art files without the `owner-approved` label.
- Tests in `tests/` are simulated (headless Chromium). They are never visual approval or an iPhone test.
