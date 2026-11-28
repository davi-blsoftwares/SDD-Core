# SDD — Ultra-Lightweight Spec-Driven Development

> **~13 KB no disco. 5 skills cirurgicas. ~75% menos tokens por feature entregue.**
> Motor enxuto de **Spec-Driven Development (SDD)** para agentes de IA (Antigravity, Claude Code, Cursor e VS Code), combinando **contratos tipados**, **revisao critica com olhos frescos (Goldfish)**, **TDD estrito (`RED -> GREEN -> REFACTOR`)** e **Clean Architecture** sem burocracia.

---

## Por que o SDD gasta tao poucos tokens?

Frameworks tradicionais de SDD e revisao multi-agente geram varios documentos longos ou carregam dezenas de agentes fixos no prompt. O **SDD** foi desenhado para **soberania de contexto**:

| Metrica | Frameworks Tradicionais | SDD (5 Skills) | Economia Real |
| :--- | :---: | :---: | :---: |
| **Peso total das skills** | ~80 a 150 KB | **~13 KB** (5 arquivos) | **~85% mais leve** |
| **Artefatos por mudanca** | 4 a 6 arquivos (`proposal`, `design`, `tasks`, `specs`) | **1 arquivo compacto** (`SPEC.md` <= 120 linhas) | **-70% de saida** |
| **Leitura por micro-passo** | Releitura completa do contexto (~3.000 tokens) | **Context Slice fechado** (~300 a 500 tokens) | **-85% de entrada** |
| **Revisao critica (Goldfish)** | 5 fases + 10 subagentes | **1 subagente isolado** (`sdd-review`, sob demanda) | **~90% mais economico** |
| **Resposta de execucao** | Explicacoes longas (~1.000 tokens) | **Modo Silencioso** (rodape `DONE:` de 5 linhas / ~60 tokens) | **-93% de saida** |

---

## Instalacao Rapida (Windows / PowerShell)

```powershell
git clone https://github.com/davi-blsoftwares/sdd-core.git
cd sdd-core
.\install.ps1
```

O instalador remove automaticamente eventuais skills legadas `sdd-core-*` e instala as 5 skills (`sdd-*`) em:
- `~/.agents/skills/` (Antigravity, Cursor, VS Code)
- `~/.claude/skills/` (Claude Code)
- `~/.codex/skills/` (Codex)

---

## Matriz das 5 Skills, Modelos e Esforco (Thinking)

| Skill | Papel | Artefato | Gemini + Esforco | Claude + Esforco |
| :--- | :--- | :--- | :--- | :--- |
| **`sdd-app`** | Mapa macro + ordem topologica + Fase 0 | `docs/sdd/APP_MAP.md` | `Gemini 4 Neon` (`xhigh`) / `Carbon` (`high`) | `Claude Opus 5.5` (`high`/`max`) |
| **`sdd-plan`** | Delta Specs, modulos (`MOD_XX`), `[DB-DELTA]`, `[LEGACY-SOURCE]` e Context Slices | `docs/sdd/changes/<slug>/SPEC.md` ou `MOD_XX.spec.md` | `Gemini 4 Neon` (`medium`/`high`) | `Claude Sonnet 5.5` / `Opus 5.5` (`medium`/`high`) |
| **`sdd-review`** | Auditoria Goldfish (1 subagente limpo, sem vies da conversa) | Relatorio compacto (<= 40 linhas) | `Gemini 4 Neon` (`medium`) | `Claude Sonnet 5.5` (`medium`) |
| **`sdd-exec`** | Execucao silenciosa com TDD, multi-target e auto-check | Codigo + Testes + `SDD_STATE.md` | `Gemini 4 Hydrogen` (`low`/`medium`) | `Claude Sonnet 5.5` (`low`/`medium`) |
| **`sdd-archive`** | Merge no `ARCHITECTURE.md`, arquivo frio e limpeza de estado | `ARCHITECTURE.md` + `docs/archive/` | `Gemini 3.5 Flash-Lite` (`low`) | `Claude Haiku 5.5` (`low`) |

> **Regra de Ouro:** Planeje e revise com raciocinio alto (`Neon` / `Opus`/`Sonnet`); execute com velocidade e esforco baixo/medio (`Hydrogen` / `Sonnet`) nos *Context Slices* fechados.

---

## Fluxos de Trabalho

### 1. Feature Pontual, Bugfix ou Extracao de Legado

```text
1. Planejar : Use sdd-plan para planejar <feature-ou-bug>
2. Revisar* : Use sdd-review em docs/sdd/changes/<slug>/SPEC.md   (*opcional em bugs triviais)
3. Executar : Use sdd-exec para implementar docs/sdd/changes/<slug>/SPEC.md
4. Arquivar : Use sdd-archive para arquivar <slug>
```

### 2. Aplicativo Completo Multi-Modulo

```text
1. Mapa + Roadmap : Use sdd-app para planejar <nome-do-app>
2. Revisar Mapa   : Use sdd-review em docs/sdd/APP_MAP.md
3. Por Modulo     : sdd-plan -> sdd-review -> sdd-exec (por Context Slice) -> sdd-archive
```

---

## Documentacao Completa

- **[Manual Tecnico SDD (Markdown)](docs/MANUAL_SDD.md)** — Guia completo de arquitetura, calibragem de modelos/esforco, revisao Goldfish enxuta, integracao com o plugin **EGM**, fluxo de bugfix e migracao de legado.
