<div align="center">

# SDD — Spec-Driven Development

**Specify before you code. Spend tokens only where they matter.**

6 lean skills + a CLI for predictable work with coding agents:<br>
typed contracts, strict TDD, surgical context and a mandatory stop between phases.

![Skills](https://img.shields.io/badge/skills-6-blue)
![CLI](https://img.shields.io/badge/CLI-sdd-green)
![Node](https://img.shields.io/badge/node-%E2%89%A518-brightgreen)
![License](https://img.shields.io/badge/license-MIT-lightgrey)
![Harnesses](https://img.shields.io/badge/Claude%20Code%20%7C%20Codex%20%7C%20Cursor%20%7C%20Copilot%20%7C%20OpenCode%20%7C%20Windsurf%20%7C%20Antigravity-informational)

🇧🇷 [Português](README.md) · 🇺🇸 **English** · 📘 [Guia completo (PT)](docs/GUIA.md) · 📙 [Complete guide](docs/GUIDE.en.md)

</div>

---

> **Note on language:** the skills themselves, the file formats and the CLI output are written in Portuguese (ASCII, no accents), for example `SE … ENTAO`, `[exec ok]`, `Proximo Passo`. This README and the [guide](docs/GUIDE.en.md) explain everything in English.

## The problem

Coding agents are great, but without a method they **scan the whole repository**, **invent signatures**, **touch files nobody asked for** and **burn tokens** re-reading the same context at every step.

SDD fixes that with a short, closed loop:

> **plan the contract → execute with TDD → audit → archive**

Each phase reads only what it needs, writes only what it should, and **stops**. Nothing triggers the next step on its own: you decide when to move on.

## What you get

| | |
| :--- | :--- |
| 📐 **Contracts before code** | The SPEC lists `[ADDED]`, `[MODIFIED]` and `[REMOVED]` with real signatures, `SE … ENTAO` (IF … THEN) rules and the database DDL. |
| 🧪 **Real TDD** | Every step declares `[RED]`, `[CARACTERIZACAO]` (characterization) or `[SEM TESTE: reason]` (no test). Production code before the test is forbidden. |
| 🔬 **Surgical context** | The *Context Slice* lists the few files a task may touch. Outside it, the agent stops and asks. |
| 🛑 **Mandatory stop** | Every skill ends once its job is done. Human control and predictable token use. |
| 📏 **Hard size caps** | State ≤ 35 lines, SPEC ≤ 120, PRD/module ≤ 150, app map ≤ 160. Documents that fit in your head. |
| ⚙️ **A CLI with no AI** | `sdd validate`, `status`, `mark` and `archive` do the mechanical work in code, for zero tokens. |
| 🔌 **Multi-tool** | The same skills in Claude Code, Codex, Cursor, GitHub Copilot, OpenCode, Windsurf and Antigravity. |

## The flow

```mermaid
flowchart LR
    PRD["sdd-prd<br/><i>optional</i>"] --> APP["sdd-app<br/><i>new app</i>"]
    APP --> PLAN["sdd-plan"]
    PRD --> PLAN
    PLAN --> EXEC["sdd-exec"]
    EXEC --> REVIEW["sdd-review"]
    REVIEW --> ARCHIVE["sdd-archive"]
    EXEC -.->|"simple bug"| ARCHIVE
```

Not every task needs the full loop. A **simple bug** is `sdd-plan → sdd-exec → sdd-archive`. A **one-line tweak** needs no SDD at all. The [scenario table](docs/GUIDE.en.md#4-which-flow-to-use) shows the right path for each case.

## Quick start

**1. Install** (Node ≥ 18):

```bash
git clone https://github.com/davi-blsoftwares/sdd-core.git
cd sdd-core
```

| System | Command |
| :--- | :--- |
| Windows (PowerShell 7) | `pwsh -File .\install.ps1` |
| Linux / macOS | `chmod +x install.sh && ./install.sh` |
| Any (npm) | `npx github:davi-blsoftwares/sdd-core` |

**2. Install the CLI** (optional, recommended):

```bash
npm link          # inside the repository folder
sdd --help
```

**3. Use it in your project**, inside the agent (Claude Code, Codex, Cursor…):

```text
/sdd-plan fix the discount rounding in @src/Pricing/DiscountCalculator.cs
/sdd-exec
/sdd-review
/sdd-archive
```

In Codex, use `$` instead of `/` (`$sdd-plan`). Four commands, a small SPEC, tests written before the code, and the history archived.

## The 6 skills

| Skill | Purpose | Produces |
| :--- | :--- | :--- |
| **`sdd-prd`** *(optional)* | Discover the product: assumption *grilling*, stories `US-01..US-0N` with `SE … ENTAO` criteria | `docs/sdd/PRD.md` |
| **`sdd-app`** | Design a whole app: architecture, Shared Kernel, `MOD_XX` modules and roadmap | `docs/sdd/APP_MAP.md` + `SDD_STATE.md` |
| **`sdd-plan`** | Plan a feature, bugfix, module or refactor with contracts and Context Slices | `docs/sdd/changes/<slug>/SPEC.md` or `MOD_XX.spec.md` |
| **`sdd-exec`** | Implement one step with strict TDD, silently, at most 2 fix cycles | Code + tests + `[exec ok]` |
| **`sdd-review`** | Read-only audit: contracts, asserts vs. rules, Clean Architecture, scope creep | Verdict `APROVADO` (approved) or `BLOQUEADO` (blocked) |
| **`sdd-archive`** | Close the delivery: index, cold archive and a lean state file | `SPECS_INDEX.md` + `archive/` |

## The `sdd` CLI

Mechanical tasks do not need a language model. `sdd` (Node, zero dependencies) handles them:

```text
$ sdd status
ESTADO: 9/35 linhas | PM abertas: 1 | ACH abertos: 0
ATIVOS:
- CHG (fix-desconto): [spec]
PROXIMO:
- sdd-exec fix-desconto
VALIDACAO: OK

$ sdd mark fix-desconto exec ok
MARCADO: fix-desconto -> [exec ok]
SDD_STATE: 9 linhas | Proximo: sdd-review fix-desconto

$ sdd archive fix-desconto -s "AwayFromZero rounding in Apply()"
ARCHIVED: fix-desconto
DESTINO: docs/sdd/archive/2026-12-04-fix-desconto
INDEX: docs/sdd/SPECS_INDEX.md atualizado
APP_MAP: N/A
SDD_STATE: limpo (8 linhas) | Proximo: (nenhum)
PENDENCIAS: nenhuma
```

| Command | What it does |
| :--- | :--- |
| `sdd validate` | Checks line caps and the `§1..§5` sections. Exits with code 1 on error. |
| `sdd status` | Compact state summary, instead of reading the whole file. |
| `sdd mark <target> <marker>` | Writes `exec ok`, `review ok`, `review fix`, `spec` or `M0X` and sets the next step. |
| `sdd archive <target> -s "summary"` | Indexes, marks the `APP_MAP`, moves to `archive/` and compacts the state. `--dry-run` previews without writing. |

## Why it uses fewer tokens

No magic numbers: these are design decisions you can verify in the skills' source.

- **Restricted reads:** `sdd-exec` and `sdd-review` read only the state, the SPEC and the Context Slice files.
- **Small documents by contract:** the line caps apply in every phase.
- **Silent output:** no narration between commands, just one compact status block.
- **Cold archive:** finished work leaves the context (`archive/`) and stays indexed in 1 to 3 lines.
- **CLI instead of the model:** validating, marking and archiving cost zero tokens.
- **Phases in separate conversations:** because state lives in files, you can `/clear` between phases.

More tips, such as quiet `dotnet` commands, in the [savings section](docs/GUIDE.en.md#9-saving-tokens).

## Documentation

| Document | Contents |
| :--- | :--- |
| 📙 [Complete guide](docs/GUIDE.en.md) | Concepts, installation, four tutorials with examples, reference for each skill and the CLI, troubleshooting |
| 📘 [Guia completo](docs/GUIA.md) | Same guide in Portuguese |
| 🛠️ [Technical manual](docs/MANUAL_SDD.md) | Antigravity setup, scenarios and comparison with the EGM plugin (Portuguese) |

## Repository layout

```text
sdd-core/
├── skills/        # sdd-prd, sdd-app, sdd-plan, sdd-exec, sdd-review, sdd-archive
├── bin/           # install.js (installer) and sdd.mjs (CLI)
├── docs/          # guides and manual
├── install.ps1    # Windows installer
└── install.sh     # Linux/macOS installer
```

## License

[MIT](LICENSE) © 2026 Davi Mendes de Lima.
