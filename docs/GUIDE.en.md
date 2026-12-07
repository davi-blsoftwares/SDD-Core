# Complete SDD guide

Everything you need to use the SDD skills and the `sdd` CLI, from zero to day-to-day work, with examples.

🇧🇷 [Português](GUIA.md) · 🇺🇸 **English** · [← Back to the README](../README.en.md)

> **Language note:** the skills, the file formats and the CLI output are in Portuguese (ASCII, no accents). Examples below keep those literals, such as `SE … ENTAO` (IF … THEN), `Proximo Passo` (Next Step) and `[concluido]` (done), and explain them in English. Where it helps, a gloss is given in parentheses.

## Contents

1. [Concepts in 5 minutes](#1-concepts-in-5-minutes)
2. [Installation](#2-installation)
3. [Preparing your project](#3-preparing-your-project)
4. [Which flow to use](#4-which-flow-to-use)
5. [Tutorials with examples](#5-tutorials-with-examples)
   - [5.1 Fix a bug](#51-fix-a-bug)
   - [5.2 A feature with a database change](#52-a-feature-with-a-database-change)
   - [5.3 A new app, module by module](#53-a-new-app-module-by-module)
   - [5.4 Extract legacy code](#54-extract-legacy-code)
6. [Skill reference](#6-skill-reference)
7. [`sdd` CLI reference](#7-sdd-cli-reference)
8. [States and markers](#8-states-and-markers)
9. [Saving tokens](#9-saving-tokens)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Concepts in 5 minutes

SDD organizes work with a coding agent into short phases. Each phase is a **skill**: it reads little, writes little, and **stops**.

```text
sdd-prd (optional) → sdd-app (new app) → sdd-plan → sdd-exec → sdd-review → sdd-archive
```

| Term | What it is |
| :--- | :--- |
| **SPEC** | Technical specification of a change (`docs/sdd/changes/<slug>/SPEC.md`, up to 120 lines) or of a module (`docs/sdd/MOD_XX.spec.md`, up to 150). Always with sections `§1` to `§5`. |
| **Delta Spec** | The SPEC describes only what changes: `[ADDED]`, `[MODIFIED]` (`Antes -> Depois`, before → after) and `[REMOVED]`. |
| **Context Slice** | The closed list of files (code + test) a step may touch. Outside it, the agent stops and asks. |
| **Micro-steps** | Past 4 files, the SPEC splits into `M01..M05`, each with at most 4 files and 65 lines. |
| **`SDD_STATE.md`** | The project's live state (up to 35 lines): what is active, what is done, and the next step. |
| **Markers** | `[spec]`, `[exec ok]`, `[review ok]`, `[review fix]`, `[concluido]`: where each target is in the loop. |
| **PM / ACH** | `PM-<nn>` is a *manual check* (something only a human can verify, like opening a screen). `ACH-<nn>` is a *finding to investigate* (a parallel bug, out of scope). |
| **`CONSTITUTION.md`** | Optional, up to 30 lines: permanent repository rules (required builds, banned libraries, known failures). |
| **Mandatory stop** | Each skill ends once its job is done. You decide when to call the next one. |

### The three kinds of test step

Every step in SPEC §5 declares how it will be tested:

| Type | When to use | How `sdd-exec` behaves |
| :--- | :--- | :--- |
| `[RED]` | New behavior or a bug to fix | Writes the test, **confirms it fails**, only then implements. If the test passes on the first run, it stops: something is wrong. |
| `[CARACTERIZACAO]` (characterization) | Removing dead code, refactoring without changing behavior | The test must **pass first** (it pins current behavior). If it fails, it stops and reports. |
| `[SEM TESTE: motivo]` (no test: reason) | Documentation, UI without a test net | Creates no test; runs the check the SPEC describes (build, search, diff). |

---

## 2. Installation

**Requirements:** Node ≥ 18 and a tool that supports skills (Claude Code, Codex, Cursor, GitHub Copilot, OpenCode, Windsurf or Antigravity).

### 2.1 Install the skills

```bash
git clone https://github.com/davi-blsoftwares/sdd-core.git
cd sdd-core
```

| System | Command |
| :--- | :--- |
| Windows (PowerShell 7) | `pwsh -File .\install.ps1` |
| Linux / macOS | `chmod +x install.sh && ./install.sh` |
| Any system (npm) | `npx github:davi-blsoftwares/sdd-core` |

The installer:

1. copies `skills/sdd-*` into `~/.gemini/config/skills` (overwriting old versions);
2. creates links (junction on Windows, symlink on Linux/macOS) in `~/.agents/skills`, `~/.claude/skills` and `~/.codex/skills`;
3. detects Cursor, Copilot, OpenCode and Windsurf and links them too (or force all with `-All` in PowerShell and `--all` in Bash/npm);
4. backs up (`skills.bak_YYYYMMDD_HHMMSS`) if a real folder already exists at the destination.

After installing, **close and reopen** your tool so it reloads the skills.

### 2.2 Install the `sdd` CLI

The installers copy only the skills, not the CLI. To get the `sdd` command:

```bash
cd sdd-core
npm link
sdd --help
```

Alternative without cloning: `npm i -g github:davi-blsoftwares/sdd-core`. To check: `npm ls -g --depth=0` should list `sdd-skills`.

### 2.3 Update

```bash
cd sdd-core && git pull
pwsh -File .\install.ps1     # or ./install.sh
```

`npm link` points at the repository folder, so the CLI updates with `git pull`.

### 2.4 How to call the skills

| Tool | How to call |
| :--- | :--- |
| Claude Code | `/sdd-plan <request>` |
| Codex | `$sdd-plan <request>` |
| Cursor, Copilot, OpenCode, Windsurf, Antigravity | "Use sdd-plan for `<request>`" |

In all of them, pass the relevant files with `@` (for example `@src/Pricing/DiscountCalculator.cs`). The skills **read only what you reference**.

---

## 3. Preparing your project

### 3.1 Layout

The skills create the folders themselves. This is the layout you will see:

```text
your-project/
├── SDD_STATE.md                    # live state (up to 35 lines, not counting open PM/ACH)
└── docs/sdd/
    ├── CONSTITUTION.md             # (optional) permanent rules, up to 30 lines
    ├── PRD.md                      # (optional) product PRD, up to 150 lines
    ├── APP_MAP.md                  # app map: stack, Shared Kernel, modules, roadmap
    ├── SPECS_INDEX.md              # 1 to 3 lines per finished delivery
    ├── MOD_01.spec.md              # active module
    ├── changes/<slug>/SPEC.md      # active change (feature, bugfix, refactor)
    └── archive/                    # everything already finished
```

> The CLI looks for `SDD_STATE.md` at the project root and, failing that, in `docs/sdd/`. Run `sdd` commands at the project root, or use `--root <folder>`.

### 3.2 `CONSTITUTION.md` (optional, recommended)

Create it in the **target project** (not in this repository). `sdd-plan`, `sdd-exec` and `sdd-review` consult it to learn your builds and rules:

```markdown
# CONSTITUTION: LojaApp
- **Stack & Builds Obrigatorios:** net10.0-windows; build: dotnet build -nologo -v q -clp:ErrorsOnly
- **Suites & Baselines Obrigatorios:** Pricing.Tests, Architecture.Tests (dotnet test --no-build -nologo -v q)
- **Falhas Pre-Existentes Conhecidas:** Reports.Tests.PdfExport (depends on an installed font)
- **Regras de Edicao & Git:** preserve CRLF; never git add -A, add only the slice files
- **Restricoes Arquiteturais:** Clean Architecture (Domain <- Application <- Infrastructure); Newtonsoft is banned
```

Tip: quiet commands (`-v q`, `-nologo`) save a lot of context, because build output goes into the conversation.

### 3.3 `SDD_STATE.md` format

```markdown
# SDD_STATE: LojaApp | Stack: net10.0-windows | APP_MAP: [ok]
## Ativos
- CHG (fix-desconto-arredondamento): [spec]
- MOD_02 (Estoque): [spec] | M01[ok] M02[ ] M03[ ]
## Concluidos (ultimos 10)
- MOD_01 (2026-12-01): [concluido]
## Proximo Passo
- sdd-exec fix-desconto-arredondamento
## Pendencias Manuais
- PM-01 | MOD_01 | open the signup screen and save without a name | [aberta]
## Achados a Investigar
- ACH-01 | fix-desconto-arredondamento | CalculaFrete ignores zero weight (Frete.cs) | [aberto]
```

(`Ativos` = active, `Concluidos` = done, last 10, `Proximo Passo` = next step, `Pendencias Manuais` = manual checks, `Achados a Investigar` = findings to investigate, `aberta`/`aberto` = open.)

The `Pendencias Manuais` and `Achados a Investigar` sections **do not count** toward the 35-line cap while open.

The headings above are canonical, but the `sdd` CLI also accepts common aliases such as `## Changes Ativas`, `## Changes Concluidas`, `## Proximos Passos`, `## Pendencias`, and `## Achados`.

---

## 4. Which flow to use

Not every task needs everything. Choose by risk and size:

| Scenario | Recommended flow | `sdd-review`? |
| :--- | :--- | :---: |
| **Direct action** (typo, color, log, one obvious file) | Ask the agent directly, no SDD | No |
| **Simple bug** (clear cause, 1 to 2 files) | `sdd-plan` → `sdd-exec` → `sdd-archive` | No |
| **Complex bug** (business rule, legacy, regression risk) | `sdd-plan` → `sdd-exec` → `sdd-review` → `sdd-archive` | Yes |
| **Simple feature** (up to 4 files, clear scope) | `sdd-plan` → `sdd-exec` → `sdd-archive` | Optional |
| **Complex feature** (changes an API, the database or a critical rule) | `sdd-prd` (if scope is open) → `sdd-plan` → `sdd-exec` → `sdd-review` → `sdd-archive` | Yes |
| **New module** | `sdd-plan` (produces `MOD_XX.spec.md`) → `sdd-exec` per micro-step → `sdd-review` → `sdd-archive` | Yes |
| **New app** | `sdd-prd` (optional) → `sdd-app` → per module: `sdd-plan` → `sdd-exec` → `sdd-review` → `sdd-archive` | Yes |

**Rule of thumb:** if the change fits on one line with no risk of breaking a contract, **do not open a SPEC**. If it involves business logic, use `sdd-plan` + `sdd-exec` to lock in the `RED → GREEN` cycle.

---

## 5. Tutorials with examples

The examples use a fictional C# project (`LojaApp`). Swap in your own names.

### 5.1 Fix a bug

**Situation:** `DiscountCalculator.Apply(10.005m, 0)` returns `10.00`, and `10.01` is expected.

**Step 1: plan.** In the agent:

```text
/sdd-plan bug: DiscountCalculator.Apply rounds 10.005 to 10.00, should be 10.01
@src/Pricing/DiscountCalculator.cs @tests/Pricing.Tests/DiscountCalculatorTests.cs
```

The skill reads only those files, confirms the bug in the code and writes `docs/sdd/changes/fix-desconto-arredondamento/SPEC.md`:

```markdown
# SPEC: fix-desconto-arredondamento
## §1. Escopo, Fronteira & Arquivos Alvo
- Objetivo: round the result of Apply using MidpointRounding.AwayFromZero.
- Fora de escopo: currency formatting on screen.
- Arquivos: src/Pricing/DiscountCalculator.cs, tests/Pricing.Tests/DiscountCalculatorTests.cs
- Achados: Round(...) without a mode at DiscountCalculator.cs:42 (1 occurrence); 0 other callers round.
## §2. Contratos & Delta de Assinaturas
- [MODIFIED] decimal DiscountCalculator.Apply(decimal price, decimal pct): Round(v) -> Round(v, 2, MidpointRounding.AwayFromZero)
## §3. [DB-DELTA] Persistencia
N/A
## §4. Regras & Casos de Borda
- SE price=10.005 e pct=0 ENTAO retorna 10.01
- SE price=10.004 e pct=0 ENTAO retorna 10.00
- SE pct<0 ENTAO lanca ArgumentOutOfRangeException
## §5. Context Slices TDD & Validacao
- M01 [RED] DiscountCalculatorTests: one Assert per §4 rule
- Validacao: dotnet test tests/Pricing.Tests -nologo -v q
```

It also updates the state with `- CHG (fix-desconto-arredondamento): [spec]` and `Proximo Passo: sdd-exec fix-desconto-arredondamento`. **Then it stops.**

Check the format without spending tokens:

```text
$ sdd validate
VALIDACAO: OK (0 aviso(s))
```

**Step 2: execute.** Optionally in a fresh conversation (`/clear`), because the state lives in a file:

```text
/sdd-exec
```

With no argument, the skill runs the `Proximo Passo`. It writes the tests, confirms `RED`, implements the minimum, runs the validation and replies with only this:

```text
STATUS: OK (fix-desconto-arredondamento)
ARQUIVOS: src/Pricing/DiscountCalculator.cs, tests/Pricing.Tests/DiscountCalculatorTests.cs
VALIDACAO: dotnet test tests/Pricing.Tests -nologo -v q -> PASS (14 testes)
SDD_STATE: fix-desconto-arredondamento marcado [exec ok]
```

**Step 3: review** (optional for a simple bug):

```text
/sdd-review
```

```text
VEREDITO: APROVADO (fix-desconto-arredondamento)
SDD_STATE: fix-desconto-arredondamento marcado [review ok]
```

When something is wrong, the reply lists the deviations and the state becomes `[review fix]`:

```text
VEREDITO: BLOQUEADO (fix-desconto-arredondamento)
[CRITICO] src/Pricing/Frete.cs -> file changed outside the Context Slice (Scope Creep) -> revert
SDD_STATE: fix-desconto-arredondamento marcado [review fix]
```

**Step 4: archive:**

```text
/sdd-archive
```

The skill only writes the summary; the CLI does the rest:

```text
ARCHIVED: fix-desconto-arredondamento
DESTINO: docs/sdd/archive/2026-12-04-fix-desconto-arredondamento
INDEX: docs/sdd/SPECS_INDEX.md atualizado
APP_MAP: N/A
SDD_STATE: limpo (8 linhas) | Proximo: (nenhum)
PENDENCIAS: nenhuma
```

### 5.2 A feature with a database change

**Situation:** store an internal note on each order.

```text
/sdd-plan feature: "internal note" field on the order, visible only to the clerk
@src/Domain/Pedido.cs @src/Infrastructure/PedidoRepository.cs @src/UI/PedidoForm.cs
```

Points the SPEC should carry (excerpt):

```markdown
## §2. Contratos & Delta de Assinaturas
- [ADDED] string? Pedido.ObservacaoInterna { get; set; }
- [MODIFIED] Task PedidoRepository.SalvarAsync(Pedido p): persists ObservacaoInterna
## §3. [DB-DELTA] Persistencia
ALTER TABLE Pedido ADD COLUMN ObservacaoInterna TEXT NULL;
## §4. Regras & Casos de Borda
- SE ObservacaoInterna has more than 500 characters ENTAO throws ArgumentException
- SE old order (NULL column) ENTAO loads with ObservacaoInterna = null
## §5. Context Slices TDD & Validacao
- M01 [RED] Pedido + domain tests (2 files)
- M02 [RED] PedidoRepository + integration test (2 files)
- M03 [SEM TESTE: UI without a test net] PedidoForm: open the screen, fill in and save
```

Because `M03` needs a manual check, the skill records it in the state:

```markdown
## Pendencias Manuais
- PM-01 | feature-observacao-interna | open PedidoForm, fill in the note and save | [aberta]
```

Execute step by step and track progress with the CLI:

```text
/sdd-exec feature-observacao-interna M01
$ sdd mark feature-observacao-interna M01     # sdd-exec already does this; shown to explain
MARCADO: feature-observacao-interna -> M01[ok]
SDD_STATE: 11 linhas | Proximo: sdd-exec feature-observacao-interna M02
```

If you archive **without** having done the manual check, the CLI detects the open `PM` and records `[arquivado-com-pendencia]` (archived with a pending item) under `## Concluidos`. The pending item stays in the state until you mark it `[feita]` (done).

### 5.3 A new app, module by module

**Situation:** an inventory control app.

**1. (Optional) PRD.** If scope is still open:

```text
/sdd-prd inventory control app for a small shop, Windows desktop
```

The skill asks up to 5 short questions (problem, v1 scope and what stays out, edge cases, trade-offs, success metric). Anything you have not decided is tagged `[DECISAO HUMANA PENDENTE]` (human decision pending): it **does not invent** business rules. The result is a `PRD.md` with stories:

```markdown
### US-01 Entrada de mercadoria
- SE o usuario registra uma entrada com quantidade > 0 ENTAO o saldo do produto aumenta pela quantidade
- SE a quantidade e zero ou negativa ENTAO o sistema recusa e informa o motivo
```

**2. App map:**

```text
/sdd-app @docs/sdd/PRD.md
```

With the PRD, the skill skips the interview and produces `docs/sdd/APP_MAP.md` (up to 160 lines): vision and stack, Shared Kernel, the module table and the roadmap.

```markdown
| Ordem | ID | Modulo | Responsabilidade Unica | Depende de | Expoe | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | MOD_01 | Produtos | Product registration | - | IProdutoRepository | [pendente] |
| 2 | MOD_02 | Estoque | Stock in, out and balance | MOD_01 | IEstoqueService | [pendente] |
```

**3. For each module, in roadmap order:**

```text
/sdd-plan MOD_01          # produces docs/sdd/MOD_01.spec.md with micro-steps M01..M0N
/sdd-exec MOD_01 M01      # one micro-step at a time
/sdd-exec MOD_01 M02
/sdd-review MOD_01
/sdd-archive MOD_01
```

Track progress without reading files:

```text
$ sdd status
ESTADO: 12/35 linhas | PM abertas: 0 | ACH abertos: 0
ATIVOS:
- MOD_01 (Produtos): [spec] | M01[ok] M02[ ] M03[ ]
PROXIMO:
- sdd-exec MOD_01 M02
VALIDACAO: OK
```

When you archive the module, the CLI marks `[concluido]` in the `APP_MAP` and already points to the next one:

```text
$ sdd archive MOD_01 -s "Produtos: registration and repository (IProdutoRepository)"
ARCHIVED: MOD_01
DESTINO: docs/sdd/archive/MOD_01.spec.md
INDEX: docs/sdd/SPECS_INDEX.md atualizado
APP_MAP: MOD_01 marcado [concluido]
SDD_STATE: limpo (9 linhas) | Proximo: sdd-plan MOD_02
PENDENCIAS: nenhuma
```

### 5.4 Extract legacy code

**Situation:** the calculation rule lives inside an old form and you want to move it to a testable class **without changing the result**.

```text
/sdd-plan extract CalcularTotal from the legacy form into Domain
@src/Legacy/FrmPedido.cs
```

The SPEC gains a `§1b [LEGACY-SOURCE]` section, with the origin and the *Golden Master* cases (real inputs and exact outputs):

```markdown
## §1b. [LEGACY-SOURCE]
- Origem: src/Legacy/FrmPedido.cs :: CalcularTotal()
| items | discount | shipping | expected total |
| :--- | :--- | :--- | :--- |
| 2 x 50.00 | 10% | 15.00 | 105.00 |
| 1 x 19.99 | 0% | 0.00 | 19.99 |
| 0 items | 0% | 15.00 | 0.00 |
```

`sdd-exec` writes tests covering **100%** of those rows before writing the new class. If the result diverges in any case, it **stops** (up to 5 lines) and offers 2 to 3 options, instead of guessing the behavior.

The skill also performs the **Proof of Premises** (Prova de Premissas): before planning removals or migrations, it checks in the code who creates, reads and persists each symbol. If a premise is false ("nobody uses this method"), it narrows the scope and asks, instead of deleting something in use.

---

## 6. Skill reference

| Skill | Reads | Writes | Questions | Stops when |
| :--- | :--- | :--- | :--- | :--- |
| **`sdd-prd`** | `@` files, `CONSTITUTION.md`, `APP_MAP.md` | `PRD.md` (≤150), `SDD_STATE.md` | up to 5 (*grilling*) | `PRD.md` is written. Forbidden to produce `APP_MAP` or a SPEC before you approve it. |
| **`sdd-app`** | `@` files (or the PRD) | `APP_MAP.md` (≤160), `SDD_STATE.md` | up to 5, only without a PRD | Map written. Forbidden to write code, tests or run `sdd-plan`. |
| **`sdd-plan`** | `@` files, `CONSTITUTION.md`, directed one-hop reads (types, interfaces, configs they reference) | `SPEC.md` (≤120) or `MOD_XX.spec.md` (≤150), `SDD_STATE.md` | up to 3 (4 for a module), only when ambiguous | SPEC written. Forbidden to touch production code. |
| **`sdd-exec`** | state, `CONSTITUTION.md`, SPEC (or `M0X` block), Context Slice files | slice code and tests, `SDD_STATE.md` | none (only on a block) | Step is `PASS`. Forbidden to narrate, refactor outside the slice or start the next step. |
| **`sdd-review`** | state, `CONSTITUTION.md`, SPEC, Context Slice or a restricted `git diff` | `SDD_STATE.md` only | none | Verdict issued. Forbidden to edit code or tests. |
| **`sdd-archive`** | state, SPEC | index, `APP_MAP`, `archive/`, `SDD_STATE.md` (via `sdd archive`) | none | `ARCHIVED` block issued. Requires `[exec ok]` or `[review ok]`. |

### Rules for the execution phases

- **Block:** `sdd-exec` stops and reports in up to 5 lines, with 2 to 3 options and one marked `(Recomendada)` (recommended), on an ambiguous contract, a need to edit outside the slice, a *Golden Master* divergence, or a failure after 2 fix cycles. If you authorize a new file, it updates `§2` and `§5` of the SPEC.
- **Anti-shortcuts:** writing code before the test is forbidden (except `[SEM TESTE]`), as is silencing tests (`Skip`, fake mock, commented `Assert`) and refactoring outside the slice.
- **Parallelism:** micro-steps tagged `[P]` have 100% disjoint files and can run in parallel (2 to 3 at a time).
- **Large demands** (more than 8 files or several independent batches): `sdd-plan` produces one change per batch (`<slug>-m01`, `<slug>-m02`) instead of one giant SPEC.

---

## 7. `sdd` CLI reference

Run it at the project root, or use `--root <folder>`. No dependencies; Node ≥ 18.

### `sdd validate`

Checks line caps and sections, and warns when a test marker is missing. Exits with code **1** on error.

| File | Cap |
| :--- | :---: |
| `SDD_STATE.md` (not counting open PM/ACH) | 35 |
| `changes/<slug>/SPEC.md` | 120 |
| `PRD.md`, `MOD_XX.spec.md` | 150 |
| `APP_MAP.md` | 160 |
| `CONSTITUTION.md` | 30 |

```text
$ sdd validate
ERRO  changes/fix-a/SPEC.md: 131 linhas (max 120)
ERRO  changes/fix-b/SPEC.md: secoes ausentes §3 §4
AVISO changes/fix-b/SPEC.md: nenhum passo marcado [RED]/[CARACTERIZACAO]/[SEM TESTE]
VALIDACAO: 2 erro(s), 1 aviso(s)
```

### `sdd status`

Compact summary: state lines, open PM and ACH, active targets, next step and the validation result.

### `sdd mark <target> <marker>`

Updates the target's line in `## Ativos` and the `Proximo Passo`.

| Marker | Effect | Automatic next step |
| :--- | :--- | :--- |
| `spec` | `[spec]` | `sdd-exec <target>` |
| `exec ok` | `[exec ok]` | `sdd-review <target>` |
| `review ok` | `[review ok]` | `sdd-archive <target>` |
| `review fix` | `[review fix]` | `sdd-exec <target>` |
| `M01`, `M02`… | `M0X[ok]` | the next pending `M0X`, or `sdd-review <target>` once all are `[ok]` |

Option: `--next "text"` replaces the automatic next step. The target must be in `## Ativos`; `fix-a` does not match `fix-a-m01`.

### `sdd archive <slug|MOD_XX> -s "summary"`

Requires the target to be `[exec ok]` or `[review ok]` (use `--force` to skip). It does, in this order:

1. appends `date | target | summary | path` to `docs/sdd/SPECS_INDEX.md`;
2. for a module, marks `[concluido]` in `APP_MAP.md`;
3. moves `changes/<slug>/` to `archive/<YYYY-MM-DD>-<slug>/` (or `MOD_XX.spec.md` to `archive/`);
4. removes the target from `Ativos`, adds it to `Concluidos` (keeping the last 10) and updates the next step;
5. if an open `PM` is linked to the target, records `[arquivado-com-pendencia]`.

| Option | Effect |
| :--- | :--- |
| `-s`, `--summary "..."` | 1 to 3 line summary (required) |
| `--next "..."` | Sets the next step (default: the next `[pendente]` module) |
| `--dry-run` | Shows what it would do, writing nothing |
| `--force` | Skips the marker precondition |

---

## 8. States and markers

```mermaid
stateDiagram-v2
    [*] --> pendente: sdd-app (module)
    [*] --> spec: sdd-plan (change)
    pendente --> spec: sdd-plan
    spec --> exec_ok: sdd-exec (PASS)
    exec_ok --> review_ok: sdd-review approved
    exec_ok --> review_fix: sdd-review blocked
    review_fix --> exec_ok: sdd-exec fixes
    review_ok --> concluido: sdd-archive
    exec_ok --> concluido: sdd-archive (no review)
    concluido --> [*]
```

Names: `exec_ok` = `[exec ok]`, `review_ok` = `[review ok]`, `review_fix` = `[review fix]`. When `sdd-exec` blocks, you decide and the skill adjusts `§2` and `§5` of the SPEC before continuing.

| Marker | Written by | Means |
| :--- | :--- | :--- |
| `[pendente]` | `sdd-app` | Module has no SPEC yet (in the `APP_MAP` and the initial state). |
| `[spec]` | `sdd-plan` | SPEC ready, nothing implemented. |
| `M0X[ ]` / `M0X[ok]` | `sdd-plan` / `sdd-exec` | Micro-step pending / done. |
| `[exec ok]` | `sdd-exec` | Implemented and validated. |
| `[review ok]` / `[review fix]` | `sdd-review` | Approved / blocked with deviations. |
| `[concluido]` | `sdd-archive` | Archived. |
| `[arquivado-com-pendencia]` | `sdd-archive` | Archived, but with a `PM` still open. |

---

## 9. Saving tokens

What actually reduces consumption, in order of effect:

1. **One phase per conversation.** Because state lives in a file, use `/clear` (or a new conversation) between `plan`, `exec`, `review` and `archive`. Each phase rereads only the essentials.
2. **Pass only what is needed with `@`.** The skills do not scan the repository; the quality of your `@` sets the quality of the SPEC.
3. **Let the CLI work.** `sdd validate` instead of asking the model to count lines; `sdd status` instead of opening the state; `sdd mark` and `sdd archive` instead of editing files.
4. **Quiet build output.** Record in `CONSTITUTION.md`:
   - `dotnet build -nologo -v q -clp:ErrorsOnly`
   - `dotnet test --no-build -nologo -v q`
5. **Plan with the strongest model, execute with the cheapest.** `sdd-prd`, `sdd-app` and `sdd-plan` are judgment phases; `sdd-exec` and `sdd-archive` are mechanical.
6. **Do not enable plugins you do not use.** Every plugin and MCP server adds tools and instructions to the context of every conversation.
7. **Keep documents short.** That is what the caps are for. If a SPEC passes 120 lines, split it into smaller changes (`<slug>-m01`, `<slug>-m02`).
8. **Keep skill descriptions short.** In most tools, only each skill's name and description stay in context permanently; the body loads only when the skill runs.

---

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
| :--- | :--- | :--- |
| The skill does not show up in the tool | The tool did not reload, or a link is missing | Close and reopen the tool. Check that `~/.claude/skills` (or equivalent) contains the `sdd-*` folders. Run the installer again. |
| `sdd` is not recognized | CLI not installed or not on PATH | Run `npm link` in the repository folder. Confirm with `npm ls -g --depth=0`. Open a new terminal. |
| `docs/sdd nao encontrado em ...` (not found) | Command run outside the project root | Go to the project root or use `--root <folder>`. |
| `"x" nao esta em ## Ativos` (is not in Ativos) | Name differs from the one in the state | Use the exact slug (`sdd status` shows the names). `fix-a` and `fix-a-m01` are different targets. |
| `BLOQUEADO: ... nao esta [exec ok] nem [review ok]` (blocked: neither) | The target has not finished `exec` | Run `sdd-exec`. For an exceptional case, `sdd archive ... --force`. |
| `sdd validate` reports a state over 35 lines | Too many active or completed items | Archive what is finished. Open PM/ACH do not count. |
| `secoes ausentes §N` (sections missing) | SPEC is not in the expected format | Use headings starting with `§1` to `§5` (e.g. `## §2. Contratos`). |
| `sdd-exec` stopped with 2 to 3 options | Block: ambiguous contract or file outside the slice | Pick an option. If it adds a new file, the skill updates `§2` and `§5`. |
| `STATUS: SEM PASSO PARA EXECUTAR` (no step to execute) | The next step is a manual check or planning | Do the check, or run `sdd-plan`. |
| The agent read many files | `@` too broad, or the skill was not loaded | Reference only the target's files. Confirm the skill was actually invoked. |
| Windows: link not created | No permission for a junction/symlink | Run PowerShell 7 as a normal user (junctions need no admin). If the folder already existed, check the `skills.bak_*` backup. |

---

[← Back to the README](../README.en.md) · [Technical manual](MANUAL_SDD.md) (Portuguese) · [Português](GUIA.md)
