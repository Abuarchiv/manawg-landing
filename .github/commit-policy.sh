#!/usr/bin/env bash
# Fails when a commit author, committer or linked account, a commit message, the branch name or the
# pull request title or body matches the COMMIT_POLICY_PATTERN repository variable.
# Environment: PATTERN, PR, COMMITS, BRANCH, TITLE, BODY, GITHUB_REPOSITORY, GH_TOKEN.
set -euo pipefail

if [ -z "${PATTERN:-}" ]; then
  echo '::error::The COMMIT_POLICY_PATTERN repository variable is not set.'
  exit 1
fi
# The commits endpoint lists at most 250 commits.
if [ "${COMMITS:-0}" -gt 250 ]; then
  echo "::error::The pull request has $COMMITS commits, more than the 250 this check can read. Split it."
  exit 1
fi

commits=$(gh api --paginate "repos/$GITHUB_REPOSITORY/pulls/$PR/commits" --jq '.[] |
  "login: \(.author.login // "")", "login: \(.committer.login // "")",
  "\(.commit.author.name) <\(.commit.author.email)>",
  "\(.commit.committer.name) <\(.commit.committer.email)>",
  .commit.message')

if printf 'branch: %s\n%s\n%s\n%s\n' "$BRANCH" "$TITLE" "$BODY" "$commits" | grep -Ei -- "$PATTERN"; then
  echo '::error::A commit author, commit message, the branch name or the pull request text matches the commit policy.'
  exit 1
fi
