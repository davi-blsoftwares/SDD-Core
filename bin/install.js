#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const repoSkills = path.join(repoRoot, 'skills');

const installAll = process.argv.includes('--all');
const home = os.homedir();
const geminiSkills = path.join(home, '.gemini', 'config', 'skills');

// 1. Instalar/atualizar skills SDD em ~/.gemini/config/skills
fs.mkdirSync(geminiSkills, { recursive: true });

for (const entry of fs.readdirSync(geminiSkills, { withFileTypes: true })) {
  if (entry.isDirectory() && entry.name.startsWith('sdd-core-')) {
    fs.rmSync(path.join(geminiSkills, entry.name), { recursive: true, force: true });
  }
}

const installed = [];
for (const entry of fs.readdirSync(repoSkills, { withFileTypes: true })) {
  if (entry.isDirectory() && entry.name.startsWith('sdd-')) {
    const src = path.join(repoSkills, entry.name);
    const dest = path.join(geminiSkills, entry.name);
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(src, dest, { recursive: true });
    installed.push(entry.name);
  }
}

console.log(`Skills SDD instaladas em '${geminiSkills}': ${installed.join(', ')}`);

// 2. Sincronizar destinos via Junction (Windows) ou Symlink (Linux/macOS)
function syncSkillsLink(label, linkPath, targetPath) {
  const parentDir = path.dirname(linkPath);
  fs.mkdirSync(parentDir, { recursive: true });
  const normalizedTarget = path.resolve(targetPath);

  if (fs.existsSync(linkPath)) {
    const stat = fs.lstatSync(linkPath);
    if (stat.isSymbolicLink()) {
      const rawTarget = fs.readlinkSync(linkPath);
      const resolvedTarget = path.resolve(parentDir, rawTarget);
      const same =
        process.platform === 'win32'
          ? resolvedTarget.toLowerCase() === normalizedTarget.toLowerCase()
          : resolvedTarget === normalizedTarget;

      if (same) {
        console.log(`Link (${label}) ja esta sincronizado: '${linkPath}' -> '${targetPath}'`);
        return true;
      }
      console.log(`Atualizando link (${label}) em '${linkPath}' (apontava para '${rawTarget}')...`);
      fs.rmSync(linkPath, { recursive: true, force: true });
    } else {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const ts = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const backupName = `skills.bak_${ts}`;
      const backupPath = path.join(parentDir, backupName);
      try {
        fs.renameSync(linkPath, backupPath);
        console.log(`Pasta fisica (${label}) movida para backup: '${backupPath}'`);
      } catch (err) {
        console.error(
          `Nao foi possivel mover '${linkPath}' (${label}) para '${backupName}' (pasta bloqueada por processo ativo). Feche o ${label} e execute novamente. Detalhe: ${err.message}`
        );
        return false;
      }
    }
  }

  const linkType = process.platform === 'win32' ? 'junction' : 'dir';
  fs.symlinkSync(targetPath, linkPath, linkType);
  console.log(`Link (${label}, ${linkType}) criado com sucesso: '${linkPath}' -> '${targetPath}'`);
  return true;
}

const alwaysTargets = [
  { label: 'Universal (.agents)', path: path.join(home, '.agents', 'skills') },
  { label: 'Claude Code', path: path.join(home, '.claude', 'skills') },
  { label: 'Codex', path: path.join(home, '.codex', 'skills') }
];

const optionalTargets = [
  { label: 'Cursor', parent: path.join(home, '.cursor'), path: path.join(home, '.cursor', 'skills') },
  { label: 'GitHub Copilot', parent: path.join(home, '.copilot'), path: path.join(home, '.copilot', 'skills') },
  { label: 'OpenCode', parent: path.join(home, '.config', 'opencode'), path: path.join(home, '.config', 'opencode', 'skills') },
  { label: 'Windsurf', parent: path.join(home, '.codeium', 'windsurf'), path: path.join(home, '.codeium', 'windsurf', 'skills') }
];

let hasError = false;
for (const t of alwaysTargets) {
  if (!syncSkillsLink(t.label, t.path, geminiSkills)) {
    hasError = true;
  }
}

for (const t of optionalTargets) {
  if (installAll || fs.existsSync(t.parent)) {
    if (!syncSkillsLink(t.label, t.path, geminiSkills)) {
      hasError = true;
    }
  }
}

if (hasError) {
  process.exit(1);
}
