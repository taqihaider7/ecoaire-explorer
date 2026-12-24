#!/usr/bin/env bash
# Release an existing Pages project from a checkout or an extracted archive.
# The default action is local only. Never change the caller's Git index.
set -euo pipefail
cd "$(dirname "$0")/.."
stop() { echo "$*" >&2; exit 1; }
mode=${1:---check}
[[ $# -le 1 && ( "$mode" == --check || "$mode" == --deploy ) ]] || stop "Use --check or --deploy."
target=taqihaider7/ecoaire-explorer
remote="https://github.com/$target.git"
site="https://taqihaider7.github.io/ecoaire-explorer/"
base=d5b39b14b0ee2c307910bbeb150e0585f3ee2be2
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
temp=$(cd "$temp" && pwd)
release="$temp/release"
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE GIT_COMMON_DIR
node scripts/release.mjs stage "$release" >"$temp/manifest"
cd "$release"
git init -q -b main
git config core.autocrlf false
git --literal-pathspecs add --force --pathspec-from-file="$temp/manifest"
git ls-files >"$temp/staged"
diff -u "$temp/manifest" "$temp/staged" || stop "The staged files do not match the release list."
cat "$temp/staged"
tree=$(git write-tree)
echo "Reviewed file set staged in a temporary directory. Tree $tree"
node scripts/release.mjs check
if [[ "$mode" == --check ]]; then
  echo "Local check only. No GitHub changes."
  exit 0
fi

export GH_HOST=github.com
gh auth status --hostname github.com >/dev/null 2>&1 || stop "Sign in with gh auth login --hostname github.com and run again."
[[ "$(gh api "repos/$target" --jq '.visibility == "public" and .permissions.push')" == true ]] || stop "Check the target repository and write access."
[[ "$(gh api "repos/$target/pages" --jq '.source.branch + .source.path')" == main/docs ]] || stop "Review Pages configuration. Expected main and /docs."
authgit() { git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"; }
authgit fetch --quiet --depth=1 --no-tags "$remote" refs/heads/main
head=$(git rev-parse FETCH_HEAD)
if [[ "$(git rev-parse FETCH_HEAD^{tree})" == "$tree" ]]; then
  echo "The same tree is already on main. Verifying the deployment."
  commit=$head
elif [[ "$head" == "$base" ]]; then
  echo "Updating $target from reviewed commit $head"
  git diff --stat "$head" "$tree"
  login=$(gh api user --jq '.login')
  userid=$(gh api user --jq '.id')
  commit=$(git -c user.name="$login" -c user.email="$userid+$login@users.noreply.github.com" \
    commit-tree "$tree" -p "$head" -m 'Correct scientific traceability and secure the EcoAIRE Pages release')
else
  stop "Remote main changed to $head. Review those changes before releasing."
fi

# Rebuild in isolation and refuse to ship stale or locally modified assets.
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run check:release
git diff --exit-code --quiet || stop "The clean build differs from the staged release."
node_modules/.bin/playwright install chromium
ECOAIRE_CHECK_PREVIEW=1 npm run test:browser -- --workers=2
if [[ "$commit" != "$head" ]]; then
  authgit push "$remote" "$commit:refs/heads/main"
fi
echo "Remote release commit $commit"
node scripts/verify-site.mjs --wait
ECOAIRE_CHECK_PREVIEW=0 BASE_URL="$site" npm run test:browser -- --workers=2
[[ "$(gh api "repos/$target/commits/main" --jq .sha)" == "$commit" ]] || stop "Remote main changed during verification."
echo "Verified $site at $commit"
