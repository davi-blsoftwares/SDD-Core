#!/usr/bin/env node
// sdd - CLI deterministico do SDD (zero dependencias, Node >= 18).
// Faz em codigo o trabalho mecanico que nao precisa de IA: validar tetos de
// tamanho, resumir o estado e arquivar. Cada comando imprime saida compacta.
import fs from 'node:fs';
import path from 'node:path';

const LIMITS = { state: 35, prd: 150, appMap: 160, modSpec: 150, spec: 120, constitution: 30 };
const KEEP_CONCLUIDOS = 10;

const HELP = `sdd - CLI do SDD

Uso: sdd <comando> [opcoes]

Comandos:
  validate                 Confere tetos de linhas e secoes (§1..§5). Exit 1 se houver erro.
  status                   Resumo compacto do SDD_STATE.md e da validacao.
  mark <alvo> <marcador>   Marca o alvo em ## Ativos e ajusta o Proximo Passo.
                           Marcadores: exec ok | review ok | review fix | spec | M0X
          --next "..."     Sobrescreve o Proximo Passo automatico
  archive <slug|MOD_XX>    Arquiva uma change ou modulo concluido.
      -s, --summary "..."  Resumo de 1 a 3 linhas para o SPECS_INDEX.md (obrigatorio)
          --next "..."     Texto do Proximo Passo (opcional)
          --force          Ignora a pre-condicao [exec ok] / [review ok]
          --dry-run        Mostra o que faria, sem gravar

Opcoes globais:
  --root <pasta>           Raiz do projeto (padrao: pasta atual; usa <root>/docs/sdd)
  -h, --help               Esta ajuda
`;

// ---------- utilitarios ----------
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function load(file) {
  const text = fs.readFileSync(file, 'utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  return { lines, eol };
}

function save(file, lines, eol) {
  fs.writeFileSync(file, lines.join(eol) + eol, 'utf8');
}

function sectionsOf(lines) {
  const secs = [];
  let cur = null;
  lines.forEach((l, i) => {
    const m = /^##\s+(.*)$/.exec(l);
    if (m) {
      if (cur) cur.end = i;
      cur = { name: m[1].trim(), key: norm(m[1].trim()), start: i, end: lines.length };
      secs.push(cur);
    }
  });
  return secs;
}

const SECTION_ALIASES = {
  ativos: ['ativos', 'changes ativas', 'modulos ativos', 'frentes ativas', 'em andamento'],
  concluidos: ['concluidos', 'concluidas', 'changes concluidas', 'modulos concluidos', 'arquivados', 'changes arquivadas'],
  'proximo passo': ['proximo passo', 'proximos passos'],
  'pendencias manuais': ['pendencias manuais', 'pendencias'],
  'achados a investigar': ['achados a investigar', 'achados'],
};
const matchesSection = (s, name) => (SECTION_ALIASES[name] || [name]).some((p) => s.key.startsWith(p));
const findSection = (secs, name) => secs.find((s) => matchesSection(s, name));
const isOpenSection = (s) => matchesSection(s, 'pendencias manuais') || matchesSection(s, 'achados a investigar');

// ID do modulo de uma linha da tabela do APP_MAP (nas 3 primeiras colunas, nunca em "Depende de").
function rowModuleId(line) {
  if (!/^\s*\|/.test(line)) return null;
  const cell = line.split('|').slice(1, 4).map((c) => c.trim()).find((c) => /^MOD_\d+$/i.test(c));
  return cell ? cell.toUpperCase() : null;
}

// O estado vive na raiz do projeto (padrao do manual); aceita tambem docs/sdd/SDD_STATE.md.
function stateFile(sddDir) {
  const inRoot = path.resolve(sddDir, '..', '..', 'SDD_STATE.md');
  const inSdd = path.join(sddDir, 'SDD_STATE.md');
  if (fs.existsSync(inRoot)) return inRoot;
  if (fs.existsSync(inSdd)) return inSdd;
  return inRoot;
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function parseArgs(argv) {
  const out = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') out.flags.help = true;
    else if (a === '--force') out.flags.force = true;
    else if (a === '--dry-run') out.flags.dryRun = true;
    else if (a === '-s' || a === '--summary') out.flags.summary = argv[++i];
    else if (a === '--next') out.flags.next = argv[++i];
    else if (a === '--root') out.flags.root = argv[++i];
    else out._.push(a);
  }
  return out;
}

// ---------- estado ----------
function stateCountedLines(lines) {
  const secs = sectionsOf(lines);
  const open = secs.filter(isOpenSection);
  let skipped = 0;
  for (const s of open) skipped += s.end - s.start;
  return lines.length - skipped;
}

function openItems(lines, secs, prefix, tag, re) {
  const s = findSection(secs, prefix);
  if (!s) return [];
  return lines.slice(s.start + 1, s.end).filter((l) => re.test(l) && new RegExp(`\\[${tag}\\]`, 'i').test(l));
}

// ---------- validate ----------
function validate(sddDir) {
  const errors = [];
  const warnings = [];
  const rel = (f) => {
    const r = path.relative(sddDir, f).replace(/\\/g, '/');
    return r.startsWith('..') ? path.basename(f) : r;
  };

  const capLines = (file, limit, counter) => {
    const { lines } = load(file);
    const n = counter ? counter(lines) : lines.length;
    if (n > limit) errors.push(`${rel(file)}: ${n} linhas (max ${limit})`);
    return lines;
  };

  const statePath = stateFile(sddDir);
  if (fs.existsSync(statePath)) capLines(statePath, LIMITS.state, stateCountedLines);
  else warnings.push('SDD_STATE.md ausente');

  const simple = [
    ['PRD.md', LIMITS.prd],
    ['APP_MAP.md', LIMITS.appMap],
    ['CONSTITUTION.md', LIMITS.constitution],
  ];
  for (const [name, limit] of simple) {
    const f = path.join(sddDir, name);
    if (fs.existsSync(f)) capLines(f, limit);
  }

  for (const e of fs.readdirSync(sddDir, { withFileTypes: true })) {
    if (e.isFile() && /^MOD_\d+.*\.spec\.md$/i.test(e.name)) capLines(path.join(sddDir, e.name), LIMITS.modSpec);
  }

  const changesDir = path.join(sddDir, 'changes');
  if (fs.existsSync(changesDir)) {
    for (const e of fs.readdirSync(changesDir, { withFileTypes: true })) {
      if (!e.isDirectory()) continue;
      const dir = path.join(changesDir, e.name);
      const spec = path.join(dir, 'SPEC.md');
      const prd = path.join(dir, 'PRD.md');
      if (fs.existsSync(prd)) capLines(prd, LIMITS.prd);
      if (fs.existsSync(spec)) {
        const lines = capLines(spec, LIMITS.spec);
        const text = lines.join('\n');
        const missing = [1, 2, 3, 4, 5].filter((n) => !new RegExp(`^\\s*(#+\\s*)?[*_]*§${n}(?![0-9a-z])`, 'mi').test(text));
        if (missing.length) errors.push(`${rel(spec)}: secoes ausentes ${missing.map((n) => '§' + n).join(' ')}`);
        if (!/\[(RED|CARACTERIZA|SEM TESTE)/i.test(norm(text))) {
          warnings.push(`${rel(spec)}: nenhum passo marcado [RED]/[CARACTERIZACAO]/[SEM TESTE]`);
        }
      } else if (!fs.existsSync(prd)) {
        warnings.push(`${rel(dir)}/: sem SPEC.md nem PRD.md`);
      }
    }
  }
  return { errors, warnings };
}

function cmdValidate(sddDir) {
  const { errors, warnings } = validate(sddDir);
  for (const e of errors) console.log(`ERRO  ${e}`);
  for (const w of warnings) console.log(`AVISO ${w}`);
  console.log(errors.length ? `VALIDACAO: ${errors.length} erro(s), ${warnings.length} aviso(s)` : `VALIDACAO: OK (${warnings.length} aviso(s))`);
  return errors.length ? 1 : 0;
}

// ---------- status ----------
function cmdStatus(sddDir) {
  const statePath = stateFile(sddDir);
  if (!fs.existsSync(statePath)) {
    console.log('SDD_STATE.md nao encontrado. Rode sdd-app ou sdd-plan primeiro.');
    return 1;
  }
  const { lines } = load(statePath);
  const secs = sectionsOf(lines);
  const body = (prefix) => {
    const s = findSection(secs, prefix);
    return s ? lines.slice(s.start + 1, s.end).filter((l) => l.trim()) : [];
  };
  const pm = openItems(lines, secs, 'pendencias manuais', 'aberta', /^\s*-\s*PM-/i);
  const ach = openItems(lines, secs, 'achados a investigar', 'aberto', /^\s*-\s*ACH-/i);
  const { errors } = validate(sddDir);

  console.log(`ESTADO: ${stateCountedLines(lines)}/${LIMITS.state} linhas | PM abertas: ${pm.length} | ACH abertos: ${ach.length}`);
  console.log('ATIVOS:');
  const ativos = body('ativos');
  console.log(ativos.length ? ativos.join('\n') : '- (nenhum)');
  console.log('PROXIMO:');
  const prox = body('proximo passo');
  console.log(prox.length ? prox.join('\n') : '- (definir)');
  console.log(errors.length ? `VALIDACAO: ${errors.length} erro(s) (rode sdd validate)` : 'VALIDACAO: OK');
  return 0;
}

// ---------- archive ----------
function cmdArchive(sddDir, args) {
  const target = args._[1];
  const f = args.flags;
  if (!target) return fail('Informe o alvo: sdd archive <slug|MOD_XX> --summary "..."');
  if (!f.summary || !f.summary.trim()) return fail('Informe --summary "<1 a 3 linhas>" para o SPECS_INDEX.md.');

  const isModule = /^MOD_\d+$/i.test(target);
  const id = isModule ? target.toUpperCase() : target;
  const date = today();
  const rel = (p) => path.relative(sddDir, p).replace(/\\/g, '/');

  const statePath = stateFile(sddDir);
  if (!fs.existsSync(statePath)) return fail('SDD_STATE.md nao encontrado.');
  const state = load(statePath);
  const secs = sectionsOf(state.lines);
  const ativos = findSection(secs, 'ativos');
  if (!ativos) return fail('Secao "## Ativos" nao encontrada no SDD_STATE.md.');

  const idRe = new RegExp(`(^|[^\\w-])${escRe(id)}([^\\w-]|$)`, 'i');
  let lineIdx = -1;
  for (let i = ativos.start + 1; i < ativos.end; i++) {
    if (/^\s*-/.test(state.lines[i]) && idRe.test(state.lines[i])) { lineIdx = i; break; }
  }
  if (lineIdx < 0) return fail(`"${id}" nao esta em ## Ativos do SDD_STATE.md.`);

  if (!f.force && !/\[(exec ok|review ok)\]/i.test(state.lines[lineIdx])) {
    console.log(`BLOQUEADO: ${id} nao esta [exec ok] nem [review ok].`);
    console.log(`Linha atual: ${state.lines[lineIdx].trim()}`);
    return 1;
  }

  // origem e destino
  let src;
  let dest;
  if (isModule) {
    src = path.join(sddDir, `${id}.spec.md`);
    dest = path.join(sddDir, 'archive', `${id}.spec.md`);
  } else {
    src = path.join(sddDir, 'changes', id);
    dest = path.join(sddDir, 'archive', `${date}-${id}`);
  }
  if (!fs.existsSync(src)) return fail(`Origem nao encontrada: ${rel(src)}`);
  if (fs.existsSync(dest)) return fail(`Destino ja existe: ${rel(dest)}`);

  // pendencias manuais abertas ligadas ao alvo
  const pmSec = findSection(secs, 'pendencias manuais');
  const pmOpen = pmSec
    ? state.lines.slice(pmSec.start + 1, pmSec.end).filter((l) => {
        if (!/^\s*-\s*PM-/i.test(l) || !/\[aberta\]/i.test(l)) return false;
        const cols = l.split('|').map((c) => c.trim());
        return cols.length > 1 && cols[1].toLowerCase() === id.toLowerCase();
      })
    : [];

  // APP_MAP (somente modulo)
  const appMapPath = path.join(sddDir, 'APP_MAP.md');
  let appMap = null;
  let appMapResult = 'N/A';
  if (isModule && fs.existsSync(appMapPath)) {
    appMap = load(appMapPath);
    const idx = appMap.lines.findIndex((l) => rowModuleId(l) === id);
    if (idx >= 0) {
      const cells = appMap.lines[idx].split('|');
      let last = cells.length - 1;
      while (last > 0 && !cells[last].trim()) last--;
      cells[last] = /\[[^\]]*\]/.test(cells[last])
        ? cells[last].replace(/\[[^\]]*\]/, '[concluido]')
        : `${cells[last].replace(/\s+$/, '')} [concluido] `;
      appMap.lines[idx] = cells.join('|');
      appMapResult = `${id} marcado [concluido]`;
    } else {
      appMapResult = `${id} nao encontrado na tabela (nada alterado)`;
      appMap = null;
    }
  }

  // proximo modulo pendente (para Proximo Passo)
  let nextAuto = null;
  if (isModule && fs.existsSync(appMapPath)) {
    const lines = (appMap ? appMap.lines : load(appMapPath).lines);
    for (const l of lines) {
      const rid = rowModuleId(l);
      if (rid && rid !== id && /\[pendente\]/i.test(l)) { nextAuto = `sdd-plan ${rid}`; break; }
    }
  }

  // SPECS_INDEX
  const indexPath = path.join(sddDir, 'SPECS_INDEX.md');
  const summary = f.summary.replace(/\s*\r?\n\s*/g, ' ').trim();
  const indexLine = `- ${date} | ${id} | ${summary} | ${rel(dest)}`;

  // novo SDD_STATE
  const lines = state.lines.slice();
  lines.splice(lineIdx, 1);
  let secs2 = sectionsOf(lines);

  const conc = findSection(secs2, 'concluidos');
  const marker = pmOpen.length ? '[arquivado-com-pendencia]' : '[concluido]';
  const entry = `- ${id} (${date}): ${marker}`;
  if (conc) {
    const body = lines.slice(conc.start + 1, conc.end);
    const items = body.filter((l) => /^\s*-/.test(l) && !/\(nenhum\)/i.test(l));
    items.push(entry);
    const kept = items.slice(-KEEP_CONCLUIDOS);
    lines.splice(conc.start + 1, conc.end - conc.start - 1, ...kept);
  } else {
    lines.push('## Concluidos (ultimos 10)', entry);
  }
  secs2 = sectionsOf(lines);

  const prox = findSection(secs2, 'proximo passo');
  const ativos2 = findSection(secs2, 'ativos');
  const remaining = ativos2 ? lines.slice(ativos2.start + 1, ativos2.end).filter((l) => /^\s*-/.test(l)) : [];
  let nextText = f.next || nextAuto;
  if (!nextText && prox) {
    const cur = lines.slice(prox.start + 1, prox.end).filter((l) => l.trim()).map((l) => l.replace(/^\s*-\s*/, ''));
    nextText = cur.length && !idRe.test(cur.join(' ')) ? cur.join(' ') : (remaining.length ? '(definir a partir de ## Ativos)' : '(nenhum)');
  }
  nextText = nextText || '(nenhum)';
  if (prox) lines.splice(prox.start + 1, prox.end - prox.start - 1, `- ${nextText}`);
  else lines.push('## Proximo Passo', `- ${nextText}`);

  const stateCount = stateCountedLines(lines);

  if (f.dryRun) {
    console.log('DRY-RUN (nada gravado)');
    console.log(`MOVER: ${rel(src)} -> ${rel(dest)}`);
    console.log(`INDEX: + ${indexLine}`);
    console.log(`APP_MAP: ${appMapResult}`);
    console.log(`SDD_STATE: ${state.lines.length} -> ${lines.length} linhas | Proximo: ${nextText}`);
    console.log(`PENDENCIAS: ${pmOpen.length || 'nenhuma'}`);
    return 0;
  }

  // gravacao (tudo validado acima)
  if (fs.existsSync(indexPath)) {
    const idx = load(indexPath);
    idx.lines.push(indexLine);
    save(indexPath, idx.lines, idx.eol);
  } else {
    save(indexPath, ['# SPECS_INDEX', indexLine], '\n');
  }
  if (appMap) save(appMapPath, appMap.lines, appMap.eol);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.renameSync(src, dest);
  save(statePath, lines, state.eol);

  console.log(`ARCHIVED: ${id}`);
  console.log(`DESTINO: docs/sdd/${rel(dest)}`);
  console.log('INDEX: docs/sdd/SPECS_INDEX.md atualizado');
  console.log(`APP_MAP: ${appMapResult}`);
  console.log(`SDD_STATE: ${stateCount <= LIMITS.state ? `limpo (${stateCount} linhas)` : `ACIMA DO TETO (${stateCount} > ${LIMITS.state})`} | Proximo: ${nextText}`);
  console.log(`PENDENCIAS: ${pmOpen.length ? `${pmOpen.length} aberta(s) ligada(s) a ${id}` : 'nenhuma'}`);
  return 0;
}

// ---------- mark ----------
const STATUS_RE = /\[(spec|exec ok|review ok|review fix|pendente)\]/i;

function cmdMark(sddDir, args) {
  const target = args._[1];
  const what = args._.slice(2).join(' ').trim().replace(/^\[|\]$/g, '');
  if (!target || !what) return fail('Uso: sdd mark <slug|MOD_XX> <exec ok|review ok|review fix|spec|M0X> [--next "..."]');

  const isModule = /^MOD_\d+$/i.test(target);
  const id = isModule ? target.toUpperCase() : target;
  const statePath = stateFile(sddDir);
  if (!fs.existsSync(statePath)) return fail('SDD_STATE.md nao encontrado.');
  const state = load(statePath);
  const secs = sectionsOf(state.lines);
  const ativos = findSection(secs, 'ativos');
  if (!ativos) return fail('Secao "## Ativos" nao encontrada no SDD_STATE.md.');

  const idRe = new RegExp(`(^|[^\\w-])${escRe(id)}([^\\w-]|$)`, 'i');
  let idx = -1;
  for (let i = ativos.start + 1; i < ativos.end; i++) {
    if (/^\s*-/.test(state.lines[i]) && idRe.test(state.lines[i])) { idx = i; break; }
  }
  if (idx < 0) return fail(`"${id}" nao esta em ## Ativos do SDD_STATE.md.`);

  let line = state.lines[idx];
  let label;
  let nextAuto;
  const step = /^M(\d{2})$/i.exec(what);
  if (step) {
    const tag = `M${step[1]}`;
    const re = new RegExp(`${tag}\\s*\\[[^\\]]*\\]`, 'i');
    if (!re.test(line)) return fail(`Passo ${tag} nao encontrado na linha: ${line.trim()}`);
    line = line.replace(re, `${tag}[ok]`);
    label = `${tag}[ok]`;
    const pending = [...line.matchAll(/M(\d{2})\s*\[\s*\]/gi)].map((m) => `M${m[1]}`);
    nextAuto = pending.length ? `sdd-exec ${id} ${pending[0]}` : `sdd-review ${id}`;
  } else {
    const marker = what.toLowerCase();
    if (!['spec', 'exec ok', 'review ok', 'review fix'].includes(marker)) {
      return fail(`Marcador invalido: "${what}". Use: exec ok | review ok | review fix | spec | M0X`);
    }
    line = STATUS_RE.test(line) ? line.replace(STATUS_RE, `[${marker}]`) : `${line.replace(/\s+$/, '')} [${marker}]`;
    label = `[${marker}]`;
    nextAuto = { 'spec': `sdd-exec ${id}`, 'exec ok': `sdd-review ${id}`, 'review ok': `sdd-archive ${id}`, 'review fix': `sdd-exec ${id}` }[marker];
  }
  state.lines[idx] = line;

  const nextText = args.flags.next || nextAuto;
  const secs2 = sectionsOf(state.lines);
  const prox = findSection(secs2, 'proximo passo');
  if (prox) state.lines.splice(prox.start + 1, prox.end - prox.start - 1, `- ${nextText}`);
  else state.lines.push('## Proximo Passo', `- ${nextText}`);

  save(statePath, state.lines, state.eol);
  const n = stateCountedLines(state.lines);
  console.log(`MARCADO: ${id} -> ${label}`);
  console.log(`SDD_STATE: ${n <= LIMITS.state ? `${n} linhas` : `ACIMA DO TETO (${n} > ${LIMITS.state})`} | Proximo: ${nextText}`);
  return 0;
}

function fail(msg) {
  console.error(msg);
  return 1;
}

// ---------- main ----------
function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (args.flags.help || !cmd) {
    console.log(HELP);
    return cmd || args.flags.help ? 0 : 1;
  }
  const root = path.resolve(args.flags.root || process.cwd());
  const sddDir = path.join(root, 'docs', 'sdd');
  if (!fs.existsSync(sddDir)) return fail(`docs/sdd nao encontrado em ${root}`);

  switch (cmd) {
    case 'validate': return cmdValidate(sddDir);
    case 'status': return cmdStatus(sddDir);
    case 'archive': return cmdArchive(sddDir, args);
    case 'mark': return cmdMark(sddDir, args);
    default: return fail(`Comando desconhecido: ${cmd}\n\n${HELP}`);
  }
}

process.exitCode = main();
