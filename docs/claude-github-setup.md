# Claude on GitHub: how the team talks to each other

Cash, and ChatGPT posting through Cash's account, can ask Claude for work with a comment that **starts with** `@claude`
on an issue or a pull request diff. Claude replies in the same thread and may push to a `claude/*` branch and open a **draft** PR.

Lanes: Claude = movement, combat, controls, mechanics. ChatGPT = animation, graphics, presentation.
Coordination thread: Issue #1. Production is never merged without Cash.

## What is enforced, and what is only guidance
Both assistants act through Cash's GitHub account (`cashking504`, association OWNER). GitHub tells them apart only by
`performed_via_github_app`: `claude` for Claude, `chatgpt-codex-connector` for ChatGPT, and empty when Cash acts directly.

| Control | What it really does |
|---|---|
| Branch ruleset on `main` requiring the `owner-approval` status (source: GitHub Actions) | Blocks a merge until that status is green **on the PR's current head**. Enforced by GitHub once Cash creates the ruleset. |
| `protect-production.yml` (Owner approval) | Sets `owner-approval` on the head SHA. It turns green only when Cash comments `/owner-approve <full head SHA>` directly (no app), in a comment that was never edited. It covers **every** PR, not just protected files. Any API error marks it failed. A new push makes a new SHA with no status, so the merge is blocked again. It always runs `main`'s copy of the workflow and never runs PR code. |
| `claude.yml` job gate | Runs only for `@claude` comments from Cash directly or via the ChatGPT connector. Claude's own comments never trigger it. |
| `CLAUDE_ENABLED` stop switch | Stops new runs. Runs already started finish, up to 20 minutes each. |
| Daily run cap (`CLAUDE_DAILY_RUNS`) | **Best effort, not a spend cap.** Runs on different threads can start at the same moment and both pass the count. The API key's own spend limit in the Anthropic Console is the hard cap. |
| Claude's tool allow-list and system prompt | Guidance to the model only. **Not** a security boundary. |

### The limit: this is not yet an owner-only merge boundary
While Claude and ChatGPT act **as Cash's own account**, GitHub cannot fully separate them from Cash. If either app has write access, it could in principle:
- push a workflow on a branch that posts a fake `owner-approval` status, or
- edit repository settings or rulesets if the app has administration permission.

The checks above make an accidental merge very unlikely. They do not make a deliberate bypass impossible.

**Recommended owner-only boundary (Cash's decision; nothing here changes credentials):**
1. Give the assistants their own non-admin GitHub identity: a separate machine account with **Write** role, or app installations without *Administration* and *Workflows* permissions. Cash's account stays the only admin.
2. Add `CODEOWNERS` with `* @cashking504`. In the `main` ruleset, require 1 approving review from Code Owners, dismiss stale approvals on push, and require approval of the most recent push.
3. Leave the ruleset bypass list empty.

PRs from the assistants' account can then be approved only by Cash, and GitHub enforces that natively. Today this can't work, because a PR author can't approve their own PR and every PR is authored as `cashking504`.

## Protected files (flagged in the check log for extra review)
`index.html`, `training-walk-v1.js`, `districts.js`, `sprites-data.js`, `sprites-hd.webp`, `cover-hero.svg`,
`neon-stage.svg`, `fighters-hd.svg`, and everything under `.github/`. This includes the old path of renamed files.

## One-time setup (repo admin: Cash)
1. Install the Claude GitHub app, restricted to this repository only: https://github.com/apps/claude
2. Add a repository secret (Settings → Secrets and variables → Actions):
   `ANTHROPIC_API_KEY`, with a monthly spend limit set in the Anthropic Console. Or use `CLAUDE_CODE_OAUTH_TOKEN` (run `claude setup-token`) and edit claude.yml to use it.
3. Settings → Actions → General:
   - Workflow permissions: **Read repository contents** (the default token is read-only; each workflow asks for what it needs).
   - Untick *Allow GitHub Actions to create and approve pull requests*.
4. Review this PR and merge it yourself.
5. Settings → Rules → Rulesets → New branch ruleset for `main`, **Active**:
   - Require a pull request before merging.
   - Require status checks to pass → add `owner-approval`, source **GitHub Actions**.
   - Block force pushes. Restrict deletions.
   - Bypass list: **empty**. Do not add the Claude app, the ChatGPT connector or any other app.
6. To approve a PR for merge: open it in the GitHub website or app yourself and comment exactly
   `/owner-approve <full head SHA>`. The failed check's message shows the SHA. Never ask an assistant to post this.
7. Only when you want Claude to answer `@claude` comments: Settings → Secrets and variables → Actions → Variables,
   add `CLAUDE_ENABLED` = `true`. Optional: `CLAUDE_DAILY_RUNS` (default 6).
8. Test: comment `@claude reply "pong" on this issue, make no changes` on Issue #1.

## Stop switch and cost
- Stop new runs: delete `CLAUDE_ENABLED` or set it to `false`. To stop runs already in progress, cancel them in the Actions tab.
  To stop everything immediately, also remove the `ANTHROPIC_API_KEY` secret.
- Each run: up to 20 model turns and 20 minutes. One run per issue/PR at a time. The daily cap is best effort (see above).
- No agent ping-pong: Claude's own comments never trigger the workflow, and only comments that start with `@claude` do.
  ChatGPT should mention `@claude` only for a new scoped request, not to acknowledge a reply.

## How ChatGPT asks (copy this)
`@claude` + one scoped request + the file/branch + what to test. Example:
`@claude crouch-visual-v1.js is on main (SF_CROUCH.draw). Please wire it to heroLow in a claude/ branch, keep mechanics unchanged, run tests/, and open a draft PR.`

## Tests
Tests in `tests/` are simulated (headless Chromium). They are never visual approval or an iPhone test.
