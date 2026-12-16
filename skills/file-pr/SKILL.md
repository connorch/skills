---
name: file-pr
description: File a concise pull request. Use when the user asks to file, open, or create a PR.
---

# File PR

Before filing, check whether a PR for this branch already exists. Review the
diff locally against the base branch (usually `origin/main`) to make sure its
contents match the goal.

PR titles usually become commit messages, so follow the repository's title
conventions. Look at recently merged PRs and Git history for examples. Prefer a
concise, human-readable title that explains why the change matters:

BAD

> ❌ perf(server): negotiate permessage-deflate on the websocket

GOOD

> ✅ perf(server): cut websocket frame size by 70%+ with gzipping

Open the description with a simple explanation of the problem based on the
user's original prompt, then briefly explain the solution. Do not lead with an
implementation inventory:

BAD

> ❌ Removed implicit workspace carry-over from every "new thread" entry point (cmd+n / cmd+shift+o, sidebar v1/v2 buttons, command palette). New threads inherit only the project from context; branch, worktree, and env mode always come from the configured defaults. Deleted buildContextualThreadOptions, startNewThreadInProjectFromContext, and the v1 sidebar's seed-context machinery.

GOOD

> ✅ My "new worktree" default was ignored when starting new threads on existing worktrees. Super unintuitive. Now your preferences always apply.

Include evidence in the PR description. For visible changes, capture a
screenshot of the result. When a comparison helps, label **Before** and
**After** screenshots of the same view on the base and PR branches. For
nonvisual changes, give a concrete result you observed, such as a failing
test that now passes or a sample of the changed command output.

Check the title, description, quotes, and attachments for secrets and private
details before uploading or submitting anything.

Embed images inline as GitHub attachments. Never use an external image host.
For each image, match the path in the body (e.g. `![After](./after.png)`)
with `--attach ./after.png` on `gh pr create` or `gh pr edit`. If the flag is
unavailable, drop the images into GitHub's PR editor and wait for the uploads.
Verify the images render in the saved description. If GitHub uploads are
unavailable, include observed text evidence and report the limitation to the user.

End the description with the public model name and harness that made the
changes, for example `Created with <model> in <harness>.` Include subagent
models that wrote part of the change. Use the model name the harness reports.
If model identity is unavailable, name the harness without guessing a model.

Open a real PR rather than a draft so review bots run. If `gh pr create` fails
because the GraphQL rate limit is used up, open it through REST with
`gh api repos/<owner>/<repo>/pulls -f title=... -f head=... -f base=... -F body=@<file>`. If the user also asked
to babysit it, continue with the $babysit-pr skill.

Do not post a follow-up PR comment unless it serves the user's request. When a
comment is needed, use the $leaving-pr-comments skill.
