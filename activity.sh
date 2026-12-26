#!/bin/bash
# Writes activity.json on the branch "activity": the days of the last year with a GitHub contribution, and how many.
# The page reads it from there, so new numbers need no build and no commit on main. A GitHub Action runs this each day.
set -euo pipefail
: "${REPO:=pasaweez/portfolio}" "${LOGIN:=pasaweez}"
days=$(gh api graphql -F login="$LOGIN" -f query='query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}' \
  --jq '[.data.user.contributionsCollection.contributionCalendar.weeks[].contributionDays[] | select(.contributionCount > 0) | {(.date): .contributionCount}] | add // {}')
[[ $days == '{"'* ]] || { echo "GitHub gave no days. The old file stays"; exit 1; }
if ! gh api "repos/$REPO/git/ref/heads/activity" --silent 2>/dev/null; then # the first time: a branch with only this file
  tree=$(gh api "repos/$REPO/git/trees" -f 'tree[][path]=activity.json' -f 'tree[][mode]=100644' -f 'tree[][type]=blob' -f "tree[][content]=$days" --jq .sha)
  commit=$(gh api "repos/$REPO/git/commits" -f message="chore: activity" -f tree="$tree" --jq .sha)
  gh api "repos/$REPO/git/refs" -f ref=refs/heads/activity -f sha="$commit" --silent
  echo "made the branch"; exit
fi
file="repos/$REPO/contents/activity.json"
[[ $(gh api "$file?ref=activity" --jq '.content | gsub("\n"; "") | @base64d') != "$days" ]] || { echo "nothing new"; exit; }
gh api -X PUT "$file" -f branch=activity -f message="chore: activity" -f sha="$(gh api "$file?ref=activity" --jq .sha)" -f content="$(printf %s "$days" | base64 | tr -d '\n')" --silent
echo "wrote $(jq length <<<"$days") days"
