#!/usr/bin/env bash
# Usage (repo root): bash ~/.claude/studyo-kit/github/install-hook.sh
# Installs .git/hooks/pre-push, makes sure _private/ + usual secret/junk patterns are in .gitignore, creates _private/referans-adlari.txt.
set -e
ROOT=$(git rev-parse --show-toplevel); cd "$ROOT"
mkdir -p _private .git/hooks
[ -f _private/referans-adlari.txt ] || printf '# One reference game / company name per line (optional "Name => Label"). Never leaves this computer.\n' > _private/referans-adlari.txt
[ -f .git/hooks/pre-push ] && cp .git/hooks/pre-push .git/hooks/pre-push.bak
cp "$(dirname "$0")/pre-push" .git/hooks/pre-push && chmod +x .git/hooks/pre-push
touch .gitignore
for p in "_private/" ".claude/" "*.keystore" "*.jks" "*.p12" "*.pem" ".env*" "google-services.json" "keystore.properties" "*service-account*.json" "*-credentials.json" "*.tmp" "*.bak"; do
	grep -qxF "$p" .gitignore || echo "$p" >> .gitignore
done
echo "pre-push installed; .gitignore checked. Edit _private/referans-adlari.txt to add reference names."
