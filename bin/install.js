#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const repoSkills = path.join(repoRoot, 'skills');

const home = os.homedir();
const geminiSkills = path.join(home, '.gemini', 'config', 'skills');
const claudeDir = path.join(home, '.claude');
const claudeSkills = path.join(claudeDir, 'skills');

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

// 2. Sincronizar ~/.claude/skills via Junction (Windows) ou Symlink (Linux/macOS)
fs.mkdirSync(claudeDir, { recursive: true });
const normalizedGemini = path.resolve(geminiSkills);

if (fs.existsSync(claudeSkills)) {
  const stat = fs.lstatSync(claudeSkills);
  if (stat.isSymbolicLink()) {
    const rawTarget = fs.readlinkSync(claudeSkills);
    const resolvedTarget = path.resolve(path.dirname(claudeSkills), rawTarget);
    if (
      process.platform === 'win32'
        ? resolvedTarget.toLowerCase() === normalizedGemini.toLowerCase()
        : resolvedTarget === normalizedGemini
    ) {
      console.log(`Link do Claude Code ja esta sincronizado: '${claudeSkills}' -> '${geminiSkills}'`);
      process.exit(0);
    }
    console.log(`Atualizando link existente em '${claudeSkills}' (apontava para '${rawTarget}')...`);
    fs.rmSync(claudeSkills, { recursive: true, force: true });
  } else {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const ts = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const backupName = `skills.bak_${ts}`;
    const backupPath = path.join(claudeDir, backupName);
    try {
      fs.renameSync(claudeSkills, backupPath);
      console.log(`Pasta fisica existente movida para backup: '${backupPath}'`);
    } catch (err) {
      console.error(
        `Nao foi possivel mover '${claudeSkills}' para '${backupName}' (pasta bloqueada pelo Claude Desktop/Code). Feche o Claude e execute novamente. Detalhe: ${err.message}`
      );
      process.exit(1);
    }
  }
}

const linkType = process.platform === 'win32' ? 'junction' : 'dir';
fs.symlinkSync(geminiSkills, claudeSkills, linkType);
console.log(`Link (${linkType}) criado com sucesso: '${claudeSkills}' -> '${geminiSkills}'`);
