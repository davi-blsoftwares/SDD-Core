<div align="center">

# SDD — Spec-Driven Development

**Especifique antes de codar. Gaste tokens só onde importa.**

6 skills enxutas + um CLI para trabalhar com agentes de código de forma previsível:<br>
contratos tipados, TDD estrito, contexto cirúrgico e parada obrigatória entre as fases.

![Skills](https://img.shields.io/badge/skills-6-blue)
![CLI](https://img.shields.io/badge/CLI-sdd-green)
![Node](https://img.shields.io/badge/node-%E2%89%A518-brightgreen)
![License](https://img.shields.io/badge/license-MIT-lightgrey)
![Harnesses](https://img.shields.io/badge/Claude%20Code%20%7C%20Codex%20%7C%20Cursor%20%7C%20Copilot%20%7C%20OpenCode%20%7C%20Windsurf%20%7C%20Antigravity-informational)

🇧🇷 **Português** · 🇺🇸 [English](README.en.md) · 📘 [Guia completo](docs/GUIA.md) · 📙 [Complete guide (EN)](docs/GUIDE.en.md)

</div>

---

## O problema

Agentes de código são ótimos, mas sem método eles **varrem o repositório inteiro**, **inventam assinaturas**, **mexem em arquivos que ninguém pediu** e **consomem tokens** relendo o mesmo contexto a cada passo.

O SDD resolve isso com um ciclo curto e fechado:

> **planejar o contrato → executar com TDD → auditar → arquivar**

Cada fase lê só o que precisa, escreve só o que deve e **para**. Nada dispara a próxima etapa sozinho: você decide quando avançar.

## O que você ganha

| | |
| :--- | :--- |
| 📐 **Contratos antes do código** | A SPEC descreve `[ADDED]`, `[MODIFIED]` e `[REMOVED]` com assinaturas reais, regras `SE … ENTÃO` e o DDL do banco. |
| 🧪 **TDD de verdade** | Cada passo declara `[RED]`, `[CARACTERIZACAO]` ou `[SEM TESTE: motivo]`. Proibido escrever código de produção antes do teste. |
| 🔬 **Contexto cirúrgico** | O *Context Slice* lista os poucos arquivos que a tarefa pode tocar. Fora dele, o agente para e pergunta. |
| 🛑 **Parada obrigatória** | Toda skill encerra ao cumprir seu papel. Controle humano e consumo de tokens previsíveis. |
| 📏 **Tetos rígidos** | Estado ≤ 35 linhas, SPEC ≤ 120, PRD/módulo ≤ 150, mapa do app ≤ 160. Documentos que cabem na cabeça. |
| ⚙️ **CLI sem IA** | `sdd validate`, `status`, `mark` e `archive` fazem em código o trabalho mecânico, sem gastar um token. |
| 🔌 **Multi-ferramenta** | As mesmas skills em Claude Code, Codex, Cursor, GitHub Copilot, OpenCode, Windsurf e Antigravity. |

## O fluxo

```mermaid
flowchart LR
    PRD["sdd-prd<br/><i>opcional</i>"] --> APP["sdd-app<br/><i>app novo</i>"]
    APP --> PLAN["sdd-plan"]
    PRD --> PLAN
    PLAN --> EXEC["sdd-exec"]
    EXEC --> REVIEW["sdd-review"]
    REVIEW --> ARCHIVE["sdd-archive"]
    EXEC -.->|"bug simples"| ARCHIVE
```

Nem toda tarefa precisa do ciclo completo. Um **bug simples** é `sdd-plan → sdd-exec → sdd-archive`. Um **ajuste de uma linha** nem precisa de SDD. A [tabela de cenários](docs/GUIA.md#4-qual-fluxo-usar) mostra o caminho certo para cada caso.

## Começo rápido

**1. Instale** (Node ≥ 18):

```bash
git clone https://github.com/davi-blsoftwares/sdd-core.git
cd sdd-core
```

| Sistema | Comando |
| :--- | :--- |
| Windows (PowerShell 7) | `pwsh -File .\install.ps1` |
| Linux / macOS | `chmod +x install.sh && ./install.sh` |
| Qualquer um (npm) | `npx github:davi-blsoftwares/sdd-core` |

**2. Instale o CLI** (opcional, recomendado):

```bash
npm link          # dentro da pasta do repositório
sdd --help
```

**3. Use no seu projeto**, dentro do agente (Claude Code, Codex, Cursor…):

```text
/sdd-plan corrigir o arredondamento de desconto em @src/Pricing/DiscountCalculator.cs
/sdd-exec
/sdd-review
/sdd-archive
```

No Codex, troque `/` por `$` (`$sdd-plan`). Quatro comandos, uma SPEC pequena, testes escritos antes do código e o histórico arquivado.

## As 6 skills

| Skill | Para quê | Gera |
| :--- | :--- | :--- |
| **`sdd-prd`** *(opcional)* | Descobrir o produto: *grilling* de premissas, histórias `US-01..US-0N` com critérios `SE … ENTÃO` | `docs/sdd/PRD.md` |
| **`sdd-app`** | Desenhar um app inteiro: arquitetura, Shared Kernel, módulos `MOD_XX` e roadmap | `docs/sdd/APP_MAP.md` + `SDD_STATE.md` |
| **`sdd-plan`** | Planejar uma feature, bugfix, módulo ou refatoração com contratos e Context Slices | `docs/sdd/changes/<slug>/SPEC.md` ou `MOD_XX.spec.md` |
| **`sdd-exec`** | Implementar um passo com TDD estrito, em silêncio, no máximo 2 ciclos de correção | Código + testes + `[exec ok]` |
| **`sdd-review`** | Auditar, somente leitura: contratos, asserts vs. regras, Clean Architecture, *scope creep* | Veredito `APROVADO` ou `BLOQUEADO` |
| **`sdd-archive`** | Fechar a entrega: índice, arquivo frio e estado enxuto | `SPECS_INDEX.md` + `archive/` |

## O CLI `sdd`

Tarefas mecânicas não precisam de um modelo de linguagem. O `sdd` (Node, zero dependências) cuida delas:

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

$ sdd archive fix-desconto -s "Arredondamento AwayFromZero em Apply()"
ARCHIVED: fix-desconto
DESTINO: docs/sdd/archive/2026-12-04-fix-desconto
INDEX: docs/sdd/SPECS_INDEX.md atualizado
APP_MAP: N/A
SDD_STATE: limpo (8 linhas) | Proximo: (nenhum)
PENDENCIAS: nenhuma
```

| Comando | O que faz |
| :--- | :--- |
| `sdd validate` | Confere tetos de linhas e seções `§1..§5`. Sai com código 1 se houver erro. |
| `sdd status` | Resumo compacto do estado, no lugar de ler o arquivo inteiro. |
| `sdd mark <alvo> <marcador>` | Grava `exec ok`, `review ok`, `review fix`, `spec` ou `M0X` e ajusta o próximo passo. |
| `sdd archive <alvo> -s "resumo"` | Indexa, marca o `APP_MAP`, move para `archive/` e compacta o estado. `--dry-run` mostra sem gravar. |

## Por que gasta menos tokens

Sem números mágicos: são decisões de desenho que você pode conferir no código das skills.

- **Leitura restrita:** `sdd-exec` e `sdd-review` leem só o estado, a SPEC e os arquivos do Context Slice.
- **Documentos pequenos por contrato:** os tetos de linhas valem em toda fase.
- **Saída silenciosa:** nada de narração entre comandos, só um bloco compacto de status.
- **Arquivo frio:** o que terminou sai do contexto (`archive/`) e fica indexado em 1 a 3 linhas.
- **CLI no lugar do modelo:** validar, marcar e arquivar custam zero tokens.
- **Fases em conversas separadas:** como o estado fica em arquivo, dá para usar `/clear` entre as fases.

Mais dicas, como comandos `dotnet` silenciosos, na [seção de economia](docs/GUIA.md#9-economia-de-tokens).

## Documentação

| Documento | Conteúdo |
| :--- | :--- |
| 📘 [Guia completo](docs/GUIA.md) | Conceitos, instalação, quatro tutoriais com exemplos, referência de cada skill e do CLI, solução de problemas |
| 📙 [Complete guide](docs/GUIDE.en.md) | Mesmo guia em inglês |
| 🛠️ [Manual técnico](docs/MANUAL_SDD.md) | Configuração do Antigravity, cenários e comparação com o plugin EGM |

## Estrutura do repositório

```text
sdd-core/
├── skills/        # sdd-prd, sdd-app, sdd-plan, sdd-exec, sdd-review, sdd-archive
├── bin/           # install.js (instalador) e sdd.mjs (CLI)
├── docs/          # guias e manual
├── install.ps1    # instalador Windows
└── install.sh     # instalador Linux/macOS
```

## Licença

[MIT](LICENSE) © 2026 Davi Mendes de Lima.
