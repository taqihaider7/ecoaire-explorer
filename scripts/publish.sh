#!/usr/bin/env bash
# First publication of the reviewed EcoAIRE release. Never force-push.
set -euo pipefail
cd "$(dirname "$0")/.."
owner=taqihaider7
repo=ecoaire-explorer
target="$owner/$repo"
url="https://$owner.github.io/$repo/"
remote="https://github.com/$target.git"
stop() { echo "$*" >&2; exit 1; }
for program in git gh curl; do
  command -v "$program" >/dev/null || stop "Install $program and try again."
done
[[ -s docs/index.html && -e docs/.nojekyll && -s METHODOLOGY.pdf ]] || stop "Incomplete release."
export GH_HOST=github.com
gh auth status --hostname github.com >/dev/null 2>&1 || gh auth login --hostname github.com --web --git-protocol https
[[ "$(gh api user --jq .login)" == "$owner" ]] || stop "Select the $owner account with gh auth switch and retry."
if [[ ! -e .git ]]; then
  git init -b main
fi
if ! git rev-parse --verify HEAD >/dev/null 2>&1; then
  git add .gitignore README.md METHODOLOGY.pdf package.json package-lock.json index.html tsconfig.json playwright.config.ts docs public research scripts screenshots src tests
  git -c user.name="$owner" -c user.email="$owner@users.noreply.github.com" commit -m "Publish EcoAIRE freshwater evidence explorer"
fi
[[ -z "$(git status --porcelain --untracked-files=no)" ]] || stop "Review and commit pending changes before publishing."
[[ "$(git rev-list --count HEAD)" == 1 ]] || stop "Use an extracted release for first publication."
if ! gh api "repos/$target" --silent 2>/dev/null; then
  gh repo create "$target" --public --description "Biotic resistance in freshwater fish | Interactive comparison of three studies"
fi
[[ "$(gh api "repos/$target" --jq .visibility)" == public ]] || stop "Repository is not public."
authgit() { git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"; }
refs=$(authgit ls-remote --heads "$remote")
if [[ -z "$refs" ]]; then
  authgit push "$remote" HEAD:refs/heads/main
elif [[ "$(gh api "repos/$target/git/commits/$(gh api "repos/$target/commits/main" --jq .sha)" --jq .tree.sha)" != "$(git rev-parse HEAD^{tree})" ]]; then
  stop "Existing repository has different content. Stopping without changes."
fi
if ! gh api "repos/$target/pages" --silent 2>/dev/null; then
  gh api --method POST "repos/$target/pages" --input - --silent <<'JSON'
{"source":{"branch":"main","path":"/docs"}}
JSON
fi
[[ "$(gh api "repos/$target/pages" --jq '.source.branch + .source.path')" == main/docs ]] || stop "Review the existing Pages configuration."
echo "Repository https://github.com/$target"
echo "Checking GitHub Pages for up to ten minutes..."
tempdir=$(mktemp -d)
trap 'rm -rf "$tempdir"' EXIT
for attempt in {1..60}; do
  if curl -fsL --max-time 15 "$url" -o "$tempdir/index.html" && cmp -s docs/index.html "$tempdir/index.html"; then
    ok=yes
    for asset in docs/assets/* docs/research/*; do
      curl -fsL --max-time 20 "$url${asset#docs/}" -o "$tempdir/file" && cmp -s "$asset" "$tempdir/file" || ok=no
    done
    if [[ "$ok" == yes ]]; then
      echo "Verified $url"
      exit 0
    fi
  fi
  sleep 10
done
stop "Check https://github.com/$target/settings/pages for build status. Public files could not be verified."
