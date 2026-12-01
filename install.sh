#!/usr/bin/env bash
set -euo pipefail

ALL=0
if [ "${1:-}" = "--all" ]; then
  ALL=1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_SKILLS="$SCRIPT_DIR/skills"
GEMINI_SKILLS="$HOME/.gemini/config/skills"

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

# 2. Sincronizar destinos via symlink apontando para ~/.gemini/config/skills
sync_skills_link() {
  local label="$1"
  local link_path="$2"
  local target_path="$3"
  local parent_dir
  parent_dir="$(dirname "$link_path")"
  mkdir -p "$parent_dir"

  if [ -L "$link_path" ]; then
    local current_target
    current_target="$(readlink "$link_path")"
    if [ "$current_target" = "$target_path" ]; then
      echo "Symlink ($label) ja esta sincronizado: '$link_path' -> '$target_path'"
      return 0
    fi
    echo "Atualizando symlink ($label) em '$link_path' (apontava para '$current_target')..."
    rm "$link_path"
  elif [ -e "$link_path" ]; then
    local timestamp backup_path
    timestamp="$(date +%Y%m%d_%H%M%S)"
    backup_path="$parent_dir/skills.bak_$timestamp"
    mv "$link_path" "$backup_path"
    echo "Pasta fisica ($label) movida para backup: '$backup_path'"
  fi

  ln -s "$target_path" "$link_path"
  echo "Symlink ($label) criado com sucesso: '$link_path' -> '$target_path'"
}

sync_skills_link "Universal (.agents)" "$HOME/.agents/skills" "$GEMINI_SKILLS"
sync_skills_link "Claude Code" "$HOME/.claude/skills" "$GEMINI_SKILLS"
sync_skills_link "Codex" "$HOME/.codex/skills" "$GEMINI_SKILLS"

optional_targets=(
  "Cursor|$HOME/.cursor|$HOME/.cursor/skills"
  "GitHub Copilot|$HOME/.copilot|$HOME/.copilot/skills"
  "OpenCode|$HOME/.config/opencode|$HOME/.config/opencode/skills"
  "Windsurf|$HOME/.codeium/windsurf|$HOME/.codeium/windsurf/skills"
)

for entry in "${optional_targets[@]}"; do
  IFS='|' read -r label parent link_path <<< "$entry"
  if [ "$ALL" -eq 1 ] || [ -d "$parent" ]; then
    sync_skills_link "$label" "$link_path" "$GEMINI_SKILLS"
  fi
done
