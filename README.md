# SDD — Spec-Driven Development Multi-Harness

> **6 skills cirurgicas (`sdd-prd` opcional + 5 core). Fluxo unificado para Antigravity Orchestrator, Claude Code, Codex, Cursor, GitHub Copilot, OpenCode e Windsurf.**
> Motor ultra-enxuto de **Spec-Driven Development (SDD)** com **contratos tipados**, **Context Slices fechados**, **TDD estrito**, **auditoria somente-leitura** e **Clean Architecture** sem desperdicio de tokens.

---

## Arquitetura do Fluxo Unificado

O ecossistema separa **raciocinio arquitetural** de **execucao mecanica** para maximizar qualidade e reduzir consumo de tokens:

1. **Antigravity Orchestrator (`Settings > Models > Orchestrator Settings`):**
   - **Planejador:** `Gemini 4 Neon` (`Medium` para changes/features; `High` para apps/modulos complexos) — le apenas arquivos `@` e produz SPECs/contratos fechados.
   - **Executor:** `Gemini 4 Hydrogen` (`Low`) — grava artefatos, implementa TDD no Context Slice, roda testes e faz operacoes de arquivo/Git.
2. **Demais Harnesses (Sincronizacao Automatica):**
   - **Claude Code, Codex, Cursor, GitHub Copilot, OpenCode e Windsurf** compartilham exatamente as mesmas 5 skills via **Junction** (Windows) ou **Symlink** (Linux/macOS), sem duplicacao de arquivos.

---

## Instalacao Multiplataforma (Windows, Linux, macOS & npm)

### Windows 11 (PowerShell 7)
```powershell
git clone https://github.com/davi-blsoftwares/SDD-Core.git
cd SDD-Core
pwsh -File .\install.ps1
```

### Linux / macOS (Bash)
```bash
git clone https://github.com/davi-blsoftwares/SDD-Core.git
cd SDD-Core
chmod +x install.sh && ./install.sh
```

### npm / npx (Qualquer Sistema, Node >= 18)
```bash
npx github:davi-blsoftwares/SDD-Core
# ou localmente no repositorio:
npm run install:skills
```

Todos os instaladores ([install.ps1](install.ps1), [install.sh](install.sh) e [bin/install.js](bin/install.js)) executam o mesmo fluxo:
- Copiam `skills/sdd-*` para `~/.gemini/config/skills` (sobrescrevendo versoes antigas e removendo `sdd-core-*` legadas).
- **Sempre sincronizam** via **Junction** (Windows) ou **Symlink** (Linux/macOS): `~/.agents/skills` (padrao universal), `~/.claude/skills` (Claude Code) e `~/.codex/skills` (Codex).
- **Auto-detectam** (ou forcam com `-All` / `--all`) caso instalados na maquina: `~/.cursor/skills` (Cursor), `~/.copilot/skills` (GitHub Copilot), `~/.config/opencode/skills` (OpenCode) e `~/.codeium/windsurf/skills` (Windsurf), com backup automatico (`skills.bak_YYYYMMDD_HHMMSS`) se existir pasta fisica previa.

---

## Matriz das 6 Skills (Antigravity, Claude Code & Codex)

| Skill | Papel | Artefato / Acao | Antigravity Orchestrator | Claude Code / Codex |
| :--- | :--- | :--- | :--- | :--- |
| **`sdd-prd`** *(opcional)* | PRD executavel com *Grilling*, historias `US-01..US-0N` e criterios `SE..ENTAO` | `docs/sdd/PRD.md` ou `changes/<slug>/PRD.md` (<= 150 linhas) | Neon (`Medium`/`High`) planeja -> Hydrogen (`Low`) grava e **para** | `/sdd-prd` / `$sdd-prd` |
| **`sdd-app`** | Mapa macro, Shared Kernel, modulos e roadmap | `docs/sdd/APP_MAP.md` (<= 160 linhas) + `SDD_STATE.md` | Neon (`High`) planeja -> Hydrogen (`Low`) grava e **para** | `/sdd-app` / `$sdd-app` |
| **`sdd-plan`** | Delta Specs, modulos (`MOD_XX`), `[DB-DELTA]`, `[LEGACY-SOURCE]` e Context Slices | `docs/sdd/changes/<slug>/SPEC.md` (<= 120) ou `MOD_XX.spec.md` (<= 150) | Neon (`Medium`/`High`) planeja -> Hydrogen (`Low`) grava e **para** | `/sdd-plan` / `$sdd-plan` |
| **`sdd-exec`** | Implementacao TDD estrita no Context Slice + build/teste (max. 2 ciclos) | Codigo + Testes + `SDD_STATE.md` (`[exec ok]`) | Hydrogen (`Low`) executa silenciosamente e **para** | `/sdd-exec` / `$sdd-exec` |
| **`sdd-review`** | Auditoria somente-leitura (contratos, TDD vs `SE..ENTAO`, Clean Arch) | `SDD_STATE.md` (`[review ok]`/`[review fix]`) + veredito compacto | Neon (`Medium`) audita -> Hydrogen (`Low`) atualiza estado e **para** | `/sdd-review` / `$sdd-review` |
| **`sdd-archive`** | Resumo em `SPECS_INDEX.md`, move para `docs/sdd/archive/` e limpa estado | `SPECS_INDEX.md` + `APP_MAP.md` + `SDD_STATE.md` (<= 35 linhas) | Hydrogen (`Low`) arquiva e **para** | `/sdd-archive` / `$sdd-archive` |

---

## Fluxo Completo

```text
0. Produto (opcional) : sdd-prd     -> PRD.md (Grilling + US-01..US-0N)        [PARADA]
1. App (opcional)     : sdd-app     -> docs/sdd/APP_MAP.md + SDD_STATE.md     [PARADA]
2. Planejar           : sdd-plan    -> SPEC.md ou MOD_XX.spec.md              [PARADA]
3. Executar (TDD)     : sdd-exec    -> Testes RED->GREEN + [exec ok]          [PARADA]
4. Auditar            : sdd-review  -> Somente-leitura + [review ok|fix]      [PARADA]
5. Arquivar           : sdd-archive -> SPECS_INDEX.md + docs/sdd/archive/     [PARADA]
```

> Cada skill termina em uma **Regra Critica de Parada**: nenhuma etapa dispara a proxima automaticamente, garantindo controle humano e consumo previsivel de tokens.
>
> **Diferenciais incluidos:** suporte opcional a `docs/sdd/CONSTITUTION.md` (<= 30 linhas com invariantes do projeto), pre-checagem RPI contra assinaturas alucinadas, tag `[P]` para slices paralelos disjuntos, travas anti-atalhos TDD (`Red Flags`) e deteccao de *Scope Creep* via `git diff` pre-PR.

---

## Documentacao Completa

> **Sobre o EGM:** O plugin **EGM nao e obrigatorio**. As 5 skills SDD sao 100% independentes e funcionam sozinhas. Use o EGM apenas de forma opcional quando precisar de `/egm:egm-brainstorm`, `/egm:egm-bootstrap` ou `/egm:egm-drift-report` (trabalhar sem ele ativo economiza tokens por nao carregar os 10 subagentes `egm-*` em toda conversa).

- **[Manual Tecnico SDD (Markdown)](docs/MANUAL_SDD.md)** — Configuracao do Antigravity Orchestrator, guia de cenarios praticos (app simples/medio/complexo, modulo, feature, bugfix, acoes diretas), integracao/comparativo com o plugin **EGM** e estrutura de pastas.

## CLI `sdd` (trabalho mecanico sem gastar tokens)

O `sdd` faz em codigo o que nao precisa de IA. Zero dependencias, Node >= 18.

| Comando | O que faz |
| :--- | :--- |
| `sdd validate` | Confere os tetos (STATE 35, SPEC 120, PRD/MOD 150, APP_MAP 160, CONSTITUTION 30) e as secoes `§1..§5`. Exit 1 se houver erro. |
| `sdd status` | Resumo compacto do `SDD_STATE.md` (ativos, proximo passo, PM/ACH abertas). |
| `sdd mark <alvo> <marcador>` | Marca `exec ok`, `review ok`, `review fix`, `spec` ou `M0X` em `## Ativos` e ajusta o `Proximo Passo`. |
| `sdd archive <slug\|MOD_XX> -s "resumo"` | Atualiza `SPECS_INDEX.md` e `APP_MAP.md`, move para `archive/` e compacta o estado. `--dry-run`, `--next`, `--force`. |

Instalacao: `npm i -g github:davi-blsoftwares/SDD-Core` ou `npm link` na pasta do repositorio.
