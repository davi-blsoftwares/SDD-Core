# Manual Tecnico — SDD (Multi-Harness: Antigravity, Claude Code, Codex, Cursor, Copilot, OpenCode & Windsurf)

Guia operacional completo do ecossistema **SDD**: desenvolvimento orientado a especificacoes com **baixo consumo de tokens**, **divisao Neon Planejador + Hydrogen Executor**, **TDD estrito**, **auditoria somente-leitura** e **Clean Architecture**.

> **Novo aqui?** Comece pelo [Guia completo](GUIA.md) (com exemplos) ou pelo [README](../README.md). Este manual e a referencia tecnica. [English guide](GUIDE.en.md).

---

## 1. Configuracao do Ambiente (Windows 11)

### Antigravity Orchestrator
Configure em **`Settings > Models > Orchestrator Settings`**:
- **Planner (Planejador):** `Gemini 4 Neon` — `Medium` (padrao diario) ou `High` (apps novos, modulos complexos ou extracao de legado).
- **Executor:** `Gemini 4 Hydrogen` — `Low` (gravacao de arquivos, `sdd-exec`, build/testes, `sdd-archive` e Git).

### Caminhos e Instalacao Multiplataforma
Ao executar o instalador da sua plataforma:
- **Windows 11 (PowerShell 7):** `pwsh -File .\install.ps1`
- **Linux / macOS (Bash):** `chmod +x install.sh && ./install.sh`
- **npm / npx (Node >= 18):** `npx github:davi-blsoftwares/SDD-Core` ou `npm run install:skills`

> **CLI `sdd`:** os instaladores copiam so as skills. Para ter o comando `sdd`, rode `npm link` na pasta do repositorio (veja a secao *CLI `sdd`* no fim deste manual).

Todos sincronizam:
- **Fonte unica instalada:** `~/.gemini/config/skills/sdd-*`
- **Sempre sincronizados (Junction/Symlink):** `~/.agents/skills` (padrao universal), `~/.claude/skills` (Claude Code) e `~/.codex/skills` (Codex).
- **Auto-detectados (ou forcar com `-All` / `--all`):** `~/.cursor/skills` (Cursor), `~/.copilot/skills` (GitHub Copilot), `~/.config/opencode/skills` (OpenCode) e `~/.codeium/windsurf/skills` (Windsurf), com backup automatico `skills.bak_YYYYMMDD_HHMMSS` caso exista pasta fisica previa.

---

## 2. Filosofia: Soberania de Contexto e Parada Obrigatoria

1. **Tetos Rigidos de Tamanho:**
   - `SDD_STATE.md`: maximo **35 linhas** (exclui `## Pendencias Manuais` `PM-<nn>` e `## Achados a Investigar` `ACH-<nn>` abertos; mantem ativos + ultimos 10 concluidos).
   - `SPEC.md` (changes/bugfix, secoes fixas `§1..§5`): maximo **120 linhas**.
   - `PRD.md` (produto/feature estrategica): maximo **150 linhas**.
   - `MOD_XX.spec.md`: maximo **150 linhas** (slices `M01..M05` com max. 4 arquivos — excecao justificada de ate 6 se indivisiveis — e 65 linhas cada).
   - `APP_MAP.md`: maximo **160 linhas**.
2. **Leitura Cirurgica (1-Hop RPI + Prova de Premissas):** `sdd-plan` parte dos arquivos `@` (ou pasta alvo) + `CONSTITUTION.md`, le em 1 salto definicoes/configs referenciados e valida no codigo premissas de remocao/migracao (`Passo 0b` -> `Achados`); `sdd-exec` e `sdd-review` leem apenas `SDD_STATE.md`, `CONSTITUTION.md`, SPEC/M0X e arquivos do `Context Slice`.
3. **Tipos de Teste Honestos & Anti-Atalhos:** cada passo da SPEC `§5` declara `[RED]`, `[CARACTERIZACAO]` ou `[SEM TESTE: motivo]`; `sdd-exec` bloqueia implementacao antes do teste, `Skip` de testes ou edicoes fora do slice, e em bloqueios apresenta 2-3 opcoes com `(Recomendada)`.
4. **Paralelismo Seguro (`[P]`):** Micro-passos `M01..M05` com arquivos 100% disjuntos podem receber `[P]` (sweet spot: 2-3 slices em paralelo).
5. **Regra Critica de Parada:** Toda skill encerra imediatamente apos cumprir seu papel, sem invadir a proxima fase.
6. **Modo Silencioso:** `sdd-exec`, `sdd-review` e `sdd-archive` respondem apenas com blocos compactos de status.
7. **Trabalho Mecanico no CLI:** validar tetos (`sdd validate`), resumir o estado (`sdd status`), marcar progresso (`sdd mark`) e arquivar (`sdd archive`) rodam em codigo, sem gastar tokens do modelo.

---

## 3. Anatomia e Uso das 6 Skills

| Skill | Gatilho (Antigravity / Claude Code / Codex) | Responsabilidade Principal | Saida / Estado |
| :--- | :--- | :--- | :--- |
| **`sdd-prd`** *(opcional)* | `Use sdd-prd para <produto/feature>` / `/sdd-prd` / `$sdd-prd` | *Grilling* de premissas, escopo v1 vs. fora, `US-01..US-0N` com `SE..ENTAO` e trade-offs. | `PRD.md` + `[prd ok]`, **PARADA**. |
| **`sdd-app`** | `Use sdd-app para <app>` / `/sdd-app` | Gera `APP_MAP.md` (visao, stack, Shared Kernel, tabela `MOD_01..MOD_XX`, roadmap) e inicializa `SDD_STATE.md`. | `APP_MAP: [ok]`, modulos `[pendente]`, **PARADA**. |
| **`sdd-plan`** | `Use sdd-plan para <alvo>` / `/sdd-plan` | Gera `SPEC.md` ou `MOD_XX.spec.md` com contratos `[ADDED/MODIFIED/REMOVED]`, `[DB-DELTA]`, `[LEGACY-SOURCE]`, regras `SE..ENTAO` e Context Slices. | `[spec]` no `SDD_STATE.md`, **PARADA** sem tocar em codigo. |
| **`sdd-exec`** | `Use sdd-exec em <alvo>` / `/sdd-exec` | TDD estrito (testes primeiro -> codigo minimo -> validacao, max. 2 ciclos). Bloqueia em <= 5 linhas se houver conflito fora do slice. | `[exec ok]` ou `M0X [ok]` (gravado por `sdd mark`), **PARADA**. |
| **`sdd-review`** | `Use sdd-review em <alvo>` / `/sdd-review` | Auditoria **somente-leitura** checando contratos, Asserts vs `SE..ENTAO`, `[LEGACY-SOURCE]`/`[DB-DELTA]` e Clean Architecture. | `[review ok]` ou `[review fix]` (via `sdd mark`; roda `sdd validate`) + veredito `APROVADO \| BLOQUEADO`. |
| **`sdd-archive`** | `Use sdd-archive em <alvo>` / `/sdd-archive` | Exige `[exec ok]` ou `[review ok]`. Executa `sdd archive` (CLI): atualiza `SPECS_INDEX.md` e `APP_MAP.md`, move para `docs/sdd/archive/` e limpa `SDD_STATE.md`. | Arquivo frio + `SDD_STATE.md` <= 35 linhas. |

### Fluxo Completo Padrao
```text
sdd-prd (opcional) -> sdd-app (se app novo) -> sdd-plan -> sdd-exec -> sdd-review -> sdd-archive
```

---

## 4. Fluxo para Bugfix com TDD e Extracao de Legado (`[LEGACY-SOURCE]`)

### Bugfix
1. **`sdd-plan`:** Descreva comportamento atual vs. esperado e passe os arquivos com `@`. Gera `docs/sdd/changes/fix-<nome>/SPEC.md` com `[MODIFIED]` (`Antes -> Depois`) e regra `SE <bug> ENTAO <correto>`.
2. **`sdd-exec`:** Cria primeiro o teste que reproduz o bug (`RED`), aplica correcao minima (`GREEN`), roda a validacao e marca `[exec ok]`.
3. **`sdd-review` (opcional em bugs simples):** Valida ausencia de regressao e aderencia ao contrato.
4. **`sdd-archive`:** Registra em `docs/sdd/SPECS_INDEX.md` e move para `docs/sdd/archive/<YYYY-MM-DD>-fix-<nome>/`.

### Extracao de Legado (`[LEGACY-SOURCE]`)
1. No `sdd-plan`, informe arquivo/metodo legado + casos *Golden Master* (entradas reais -> saidas exatas).
2. O `sdd-exec` cria testes de caracterizacao cobrindo 100% dos *Golden Master* antes da implementacao limpa.
3. Qualquer divergencia no *Golden Master* dispara a **Regra de Bloqueio** (para em <= 5 linhas sem chutar comportamento).

---

## 5. Guia de Cenarios Praticos (O que Usar em Cada Caso)

Nem toda tarefa precisa do pipeline completo. Escolha o fluxo proporcional ao risco e ao tamanho da mudanca:

| Cenario | Fluxo Recomendado | Usar `sdd-review`? | Usar EGM? |
| :--- | :--- | :---: | :---: |
| **Acao direta** (typo, ajuste visual, config simples, 1 arquivo obvio) | Prompt direto no chat (sem SDD) | Nao | Nao |
| **Bug simples** (causa clara, 1-2 arquivos) | `sdd-plan` -> `sdd-exec` -> `sdd-archive` | Nao | Nao |
| **Bug complexo** (regras de negocio, legado ou risco de regressao) | `sdd-plan` -> `sdd-exec` -> `sdd-review` -> `sdd-archive` | Sim | Nao |
| **Nova funcionalidade simples** (<= 4 arquivos, escopo claro) | `sdd-plan` -> `sdd-exec` -> `sdd-archive` | Opcional | Nao |
| **Nova funcionalidade complexa** (muda API, `[DB-DELTA]` ou regra critica) | `sdd-prd` (se aberta) -> `sdd-plan` -> `sdd-exec` -> `sdd-review` -> `sdd-archive` | Sim | Opcional (`egm-brainstorm` se vaga) |
| **Novo modulo simples** (<= 4 arquivos, poucas dependencias) | `sdd-plan` (`MOD_XX.spec.md`) -> `sdd-exec` -> `sdd-archive` | Opcional | Nao |
| **Novo modulo complexo** (Clean Arch, > 4 arquivos, slices `M01..M05`) | `sdd-plan` -> `sdd-exec` (por slice) -> `sdd-review` -> `sdd-archive` | Sim | Opcional (`egm-review` se critico) |
| **Novo app simples** (MVP pequeno, 1-2 modulos, escopo fechado) | `sdd-app` -> `sdd-exec` (Fase 0) -> `sdd-plan` + `sdd-exec` -> `sdd-archive` | Nao | Nao |
| **Novo app medio** (3-6 modulos, banco + UI/API, regras moderadas) | `sdd-prd` (opcional) -> `sdd-app` -> por modulo: `sdd-plan` -> `sdd-exec` -> `sdd-review` -> `sdd-archive` | Sim | Nao |
| **Novo app complexo** (multi-modulo, alto risco, escopo aberto, multi-target) | `sdd-prd` -> `sdd-app` -> `egm-review` (opcional) -> por modulo: `sdd-plan` -> `sdd-exec` -> `sdd-review` -> `sdd-archive` | Sim | Opcional (`brainstorm`, `review`, `drift`) |

### Regra de Bolso por Cenario
- **Acoes Diretas:** Se a mudanca cabe em 1 linha sem risco de quebrar contratos (ex.: ajustar texto, cor, log), **nao abra SPEC** — va direto ao codigo.
- **Correcao de Bugs:** Quando envolver logica de negocio, use `sdd-plan` + `sdd-exec` para travar o teste `RED -> GREEN`.
- **Novo App Simples vs. Medio vs. Complexo:**
  - *Simples:* Para utilitario/CLI de arquivo unico, pule `sdd-app` e use direto `sdd-plan`.
  - *Medio:* `sdd-app` resolve arquitetura + roadmap em `APP_MAP.md` (<= 160 linhas).
  - *Complexo:* Comece no `/egm:egm-brainstorm` para fechar trade-offs antes de congelar contratos no `sdd-app`, e use `/egm:egm-drift-report` ao fim de grandes entregas.

---

## 6. SDD vs. EGM: Vantagens, Desvantagens e Integracao

**Nao e necessario ter o EGM instalado.** As 6 skills **SDD** sao 100% independentes e funcionam sozinhas no Antigravity, Claude Code, Codex e demais harnesses. A skill `sdd-prd` ja cobre descoberta e *Grilling* de produto sem precisar ativar o EGM. O **EGM (Elephant-Goldfish Model)** e apenas um complemento opcional para quem quiser usar pontualmente ideacao aberta (`/egm:egm-brainstorm`), geracao de READMEs em massa (`/egm:egm-bootstrap`) ou auditoria de drift no repositorio inteiro (`/egm:egm-drift-report`). Trabalhar sem o EGM ativo economiza tokens, pois evita carregar os 10 subagentes `egm-*` no contexto de toda conversa.

| Dimensao | SDD (6 Skills) | EGM (Plugin) |
| :--- | :--- | :--- |
| **Vantagens** | • **Economia extrema de tokens** (tetos rigidos, Context Slices fechados, modo silencioso).<br>• **Divisao Neon + Hydrogen** nativa no Antigravity Orchestrator e sincronizada via Junction no Claude Code.<br>• **Execucao cirurgica com TDD estrito** (`sdd-exec`), contratos tipados e `[DB-DELTA]`.<br>• **Zero peso fixo no prompt** de subagentes extras. | • **Excelente para ideias vagas** (`/egm:egm-brainstorm` explora trade-offs e premissas).<br>• **Revisao profunda com olhos frescos** (`/egm:egm-review` roda 5 estagios e 10 personas).<br>• **Ferramentas de documentacao/auditoria** (`/egm:egm-bootstrap` para READMEs e `/egm:egm-drift-report` para drift codigo vs. docs). |
| **Desvantagens** | • **Nao faz ideacao aberta longa** (Passo 0 limita a 3-5 perguntas).<br>• **`sdd-review` e focado em conformidade do slice** (mais rapido e barato, menos exaustivo que os 5 estagios do EGM).<br>• **Nao gera READMEs em massa** nem audita drift do repositorio inteiro. | • **Nao escreve codigo nem executa TDD** (para na aprovacao do design doc).<br>• **Alto consumo de tokens e latencia** (design docs extensos + 10 subagentes `egm-*` no contexto).<br>• **Overkill para bugs e features diarias**. |

> **Dica de Economia de Tokens:** Mantenha o plugin EGM **desabilitado** em `/plugin` durante sprints normais de `sdd-plan`/`sdd-exec` e ative-o apenas para `egm-brainstorm`, `egm-bootstrap`, `egm-drift-report` ou `egm-review`.

---

## 7. Estrutura Padrao no Projeto Alvo & Template de `CONSTITUTION.md`

```text
seu-projeto/
├── SDD_STATE.md                            # Estado vivo (<= 35 linhas + PM/ACH abertos)
└── docs/
    └── sdd/
        ├── CONSTITUTION.md                 # (Opcional) Invariantes imutaveis do repo (<= 30 linhas)
        ├── PRD.md                          # (Opcional) PRD executavel do produto (<= 150 linhas)
        ├── APP_MAP.md                      # Mapa macro + Shared Kernel + modulos + roadmap
        ├── SPECS_INDEX.md                  # Indice consolidado (1-3 linhas por entrega)
        ├── MOD_XX.spec.md                  # Contrato + Context Slices do modulo ativo
        ├── changes/
        │   └── <slug>/
        │       ├── PRD.md                  # (Opcional) PRD de feature estrategica
        │       └── SPEC.md                 # Delta Spec (§1..§5) de feature ou bugfix ativo
        └── archive/
            ├── MOD_XX.spec.md              # Modulos concluidos
            └── YYYY-MM-DD-<slug>/          # Changes arquivadas
```

### Template Opcional: `docs/sdd/CONSTITUTION.md` (<= 30 linhas)
Crie este arquivo no repositorio do projeto alvo (nao no repo de skills) para travas permanentes checadas por `sdd-plan`, `sdd-exec` e `sdd-review`:

```markdown
# CONSTITUTION: <Nome do Projeto>
- **Stack & Builds Obrigatorios:** <ex.: net48;net10.0-windows, comandos de build por alvo>
- **Suites & Baselines Obrigatorios:** <ex.: Arquitetura.Tests, Serialization.Tests>
- **Falhas Pre-Existentes Conhecidas:** <lista curta para nao bloquear ciclos novos>
- **Regras de Edicao & Git:** <ex.: preservar BOM/CRLF; nunca usar git add -A, adicionar apenas arquivos do slice>
- **Restricoes Arquiteturais:** <ex.: Clean Architecture, libs proibidas, politica de erros>
```

---

## CLI `sdd` (economia de tokens)

Tarefas deterministicas saem do modelo e vao para o CLI (`bin/sdd.mjs`):
- `sdd validate`: tetos de linhas e secoes `§1..§5`. Rode apos `sdd-plan`/`sdd-exec` em vez de pedir ao modelo para contar linhas.
- `sdd status`: leitura compacta do estado, no lugar de abrir o `SDD_STATE.md` inteiro.
- `sdd mark <alvo> exec ok|review ok|review fix|M0X`: grava a marcacao e o `Proximo Passo` no estado; usado por `sdd-exec` e `sdd-review`.
- `sdd archive <alvo> -s "<resumo>"`: o `sdd-archive` so escreve o resumo; o CLI move, indexa e compacta.
- Aliases de secoes no `SDD_STATE.md`: `## Ativos`, `## Concluidos (ultimos 10)` e `## Proximo Passo` sao o formato canonico, mas o CLI tambem aceita variacoes comuns (`## Changes Ativas`, `## Modulos Ativos`, `## Frentes Ativas`, `## Em Andamento`; `## Concluidas`/`## Changes Concluidas`/`## Arquivados`; `## Proximos Passos`; `## Pendencias`; `## Achados`).

Dica: em `CONSTITUTION.md`, registre comandos .NET silenciosos para poupar contexto, por exemplo `dotnet build -nologo -v q -clp:ErrorsOnly` e `dotnet test --no-build -nologo -v q`.
