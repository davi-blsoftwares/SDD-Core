#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_SKILLS="$SCRIPT_DIR/skills"
GEMINI_SKILLS="$HOME/.gemini/config/skills"
CLAUDE_DIR="$HOME/.claude"
CLAUDE_SKILLS="$CLAUDE_DIR/skills"

# 1. Instalar/atualizar skills SDD em ~/.gemini/config/skills
mkdir -p "$GEMINI_SKILLS"

# Remove eventuais skills legadas sdd-core-*
find "$GEMINI_SKILLS" -maxdepth 1 -type d -name "sdd-core-*" -exec rm -rf {} +

installed=()
for dir in "$REPO_SKILLS"/sdd-*; do
  [ -d "$dir" ] || continue
  name="$(basename "$dir")"
  target="$GEMINI_SKILLS/$name"
  rm -rf "$target"
  cp -R "$dir" "$target"
  installed+=("$name")
done

echo "Skills SDD instaladas em '$GEMINI_SKILLS': ${installed[*]}"

# 2. Sincronizar ~/.claude/skills via symlink apontando para ~/.gemini/config/skills
mkdir -p "$CLAUDE_DIR"

if [ -L "$CLAUDE_SKILLS" ]; then
  current_target="$(readlink "$CLAUDE_SKILLS")"
  if [ "$current_target" = "$GEMINI_SKILLS" ]; then
    echo "Symlink do Claude Code ja esta sincronizado: '$CLAUDE_SKILLS' -> '$GEMINI_SKILLS'"
    exit 0
  fi
  echo "Atualizando symlink existente em '$CLAUDE_SKILLS' (apontava para '$current_target')..."
  rm "$CLAUDE_SKILLS"
elif [ -e "$CLAUDE_SKILLS" ]; then
  timestamp="$(date +%Y%m%d_%H%M%S)"
  backup_path="$CLAUDE_DIR/skills.bak_$timestamp"
  mv "$CLAUDE_SKILLS" "$backup_path"
  echo "Pasta fisica existente movida para backup: '$backup_path'"
fi

ln -s "$GEMINI_SKILLS" "$CLAUDE_SKILLS"
echo "Symlink criado com sucesso: '$CLAUDE_SKILLS' -> '$GEMINI_SKILLS'"
