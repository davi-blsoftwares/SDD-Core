# Guia completo do SDD

Tudo o que você precisa para usar as skills SDD e o CLI `sdd`, do zero ao dia a dia, com exemplos.

🇧🇷 **Português** · 🇺🇸 [English](GUIDE.en.md) · [← Voltar ao README](../README.md)

## Sumário

1. [Conceitos em 5 minutos](#1-conceitos-em-5-minutos)
2. [Instalação](#2-instalação)
3. [Preparando seu projeto](#3-preparando-seu-projeto)
4. [Qual fluxo usar](#4-qual-fluxo-usar)
5. [Tutoriais com exemplos](#5-tutoriais-com-exemplos)
   - [5.1 Corrigir um bug](#51-corrigir-um-bug)
   - [5.2 Feature com mudança de banco](#52-feature-com-mudança-de-banco)
   - [5.3 App novo, módulo a módulo](#53-app-novo-módulo-a-módulo)
   - [5.4 Extrair código legado](#54-extrair-código-legado)
6. [Referência das skills](#6-referência-das-skills)
7. [Referência do CLI `sdd`](#7-referência-do-cli-sdd)
8. [Estados e marcadores](#8-estados-e-marcadores)
9. [Economia de tokens](#9-economia-de-tokens)
10. [Solução de problemas](#10-solução-de-problemas)

---

## 1. Conceitos em 5 minutos

O SDD organiza o trabalho com um agente de código em fases curtas. Cada fase é uma **skill**, lê pouco, grava pouco e **para**.

```text
sdd-prd (opcional) → sdd-app (app novo) → sdd-plan → sdd-exec → sdd-review → sdd-archive
```

| Termo | O que é |
| :--- | :--- |
| **SPEC** | Especificação técnica de uma mudança (`docs/sdd/changes/<slug>/SPEC.md`, até 120 linhas) ou de um módulo (`docs/sdd/MOD_XX.spec.md`, até 150). Sempre com as seções `§1` a `§5`. |
| **Delta Spec** | A SPEC descreve só o que muda: `[ADDED]`, `[MODIFIED]` (`Antes -> Depois`) e `[REMOVED]`. |
| **Context Slice** | A lista fechada de arquivos (código + teste) que um passo pode tocar. Fora dela, o agente para e pergunta. |
| **Micro-passos** | Quando passa de 4 arquivos, a SPEC se divide em `M01..M05`, cada um com no máximo 4 arquivos e 65 linhas. |
| **`SDD_STATE.md`** | O estado vivo do projeto (até 35 linhas): o que está ativo, o que foi concluído e qual é o próximo passo. |
| **Marcadores** | `[spec]`, `[exec ok]`, `[review ok]`, `[review fix]`, `[concluido]`: onde cada alvo está no ciclo. |
| **PM / ACH** | `PM-<nn>` é uma *pendência manual* (verificação que só um humano faz, como abrir uma tela). `ACH-<nn>` é um *achado a investigar* (bug paralelo, fora do escopo). |
| **`CONSTITUTION.md`** | Opcional, até 30 linhas: regras permanentes do repositório (builds obrigatórios, libs proibidas, falhas conhecidas). |
| **Parada obrigatória** | Cada skill encerra depois de cumprir seu papel. Você decide quando chamar a próxima. |

### Os três tipos de passo de teste

Todo passo da SPEC §5 declara como será testado:

| Tipo | Quando usar | Como o `sdd-exec` age |
| :--- | :--- | :--- |
| `[RED]` | Comportamento novo ou bug a corrigir | Escreve o teste, **confirma que falha**, só então implementa. Se o teste passar de primeira, para: algo está errado. |
| `[CARACTERIZACAO]` | Remover código morto, refatorar sem mudar comportamento | O teste deve **passar antes** (fixa o comportamento atual). Se falhar, para e reporta. |
| `[SEM TESTE: motivo]` | Documentação, UI sem rede de teste | Não cria teste; roda a verificação descrita na SPEC (build, busca, diff). |

---

## 2. Instalação

**Requisitos:** Node ≥ 18 e uma ferramenta com suporte a skills (Claude Code, Codex, Cursor, GitHub Copilot, OpenCode, Windsurf ou Antigravity).

### 2.1 Instalar as skills

```bash
git clone https://github.com/davi-blsoftwares/sdd-core.git
cd sdd-core
```

| Sistema | Comando |
| :--- | :--- |
| Windows (PowerShell 7) | `pwsh -File .\install.ps1` |
| Linux / macOS | `chmod +x install.sh && ./install.sh` |
| Qualquer sistema (npm) | `npx github:davi-blsoftwares/sdd-core` |

O instalador:

1. copia `skills/sdd-*` para `~/.gemini/config/skills` (sobrescreve versões antigas);
2. cria links (junction no Windows, symlink no Linux/macOS) em `~/.agents/skills`, `~/.claude/skills` e `~/.codex/skills`;
3. detecta Cursor, Copilot, OpenCode e Windsurf e liga também (ou force todos com `-All` no PowerShell e `--all` no Bash/npm);
4. faz backup (`skills.bak_AAAAMMDD_HHMMSS`) se já existir uma pasta física no destino.

Depois de instalar, **feche e reabra** a ferramenta para ela recarregar as skills.

### 2.2 Instalar o CLI `sdd`

Os instaladores copiam só as skills, não o CLI. Para ter o comando `sdd`:

```bash
cd sdd-core
npm link
sdd --help
```

Alternativa sem clonar: `npm i -g github:davi-blsoftwares/sdd-core`. Para conferir: `npm ls -g --depth=0` deve listar `sdd-skills`.

### 2.3 Atualizar

```bash
cd sdd-core && git pull
pwsh -File .\install.ps1     # ou ./install.sh
```

O `npm link` aponta para a pasta do repositório, então o CLI atualiza junto com o `git pull`.

### 2.4 Como chamar as skills

| Ferramenta | Como chamar |
| :--- | :--- |
| Claude Code | `/sdd-plan <pedido>` |
| Codex | `$sdd-plan <pedido>` |
| Cursor, Copilot, OpenCode, Windsurf, Antigravity | "Use sdd-plan para `<pedido>`" |

Em todas, passe os arquivos relevantes com `@` (por exemplo `@src/Pricing/DiscountCalculator.cs`). As skills **só leem o que você referencia**.

---

## 3. Preparando seu projeto

### 3.1 Estrutura

As skills criam as pastas sozinhas. Esta é a estrutura que você vai ver:

```text
seu-projeto/
├── SDD_STATE.md                    # estado vivo (até 35 linhas, sem contar PM/ACH abertas)
└── docs/sdd/
    ├── CONSTITUTION.md             # (opcional) regras permanentes, até 30 linhas
    ├── PRD.md                      # (opcional) PRD do produto, até 150 linhas
    ├── APP_MAP.md                  # mapa do app: stack, Shared Kernel, módulos, roadmap
    ├── SPECS_INDEX.md              # 1 a 3 linhas por entrega concluída
    ├── MOD_01.spec.md              # módulo ativo
    ├── changes/<slug>/SPEC.md      # mudança ativa (feature, bugfix, refatoração)
    └── archive/                    # tudo que já terminou
```

> O CLI procura o `SDD_STATE.md` na raiz do projeto e, se não achar, em `docs/sdd/`. Rode os comandos `sdd` na raiz do projeto, ou use `--root <pasta>`.

### 3.2 `CONSTITUTION.md` (opcional, recomendado)

Crie no **projeto alvo** (não neste repositório). É o arquivo que `sdd-plan`, `sdd-exec` e `sdd-review` consultam para saber os builds e as regras do seu repositório:

```markdown
# CONSTITUTION: LojaApp
- **Stack & Builds Obrigatorios:** net10.0-windows; build: dotnet build -nologo -v q -clp:ErrorsOnly
- **Suites & Baselines Obrigatorios:** Pricing.Tests, Architecture.Tests (dotnet test --no-build -nologo -v q)
- **Falhas Pre-Existentes Conhecidas:** Reports.Tests.PdfExport (depende de fonte instalada)
- **Regras de Edicao & Git:** preservar CRLF; nunca git add -A, adicionar so arquivos do slice
- **Restricoes Arquiteturais:** Clean Architecture (Domain <- Application <- Infrastructure); proibido Newtonsoft
```

Dica: comandos silenciosos (`-v q`, `-nologo`) poupam muito contexto, porque a saída do build entra na conversa.

### 3.3 Formato do `SDD_STATE.md`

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
- PM-01 | MOD_01 | abrir tela de cadastro e salvar sem nome | [aberta]
## Achados a Investigar
- ACH-01 | fix-desconto-arredondamento | CalculaFrete ignora peso zero (Frete.cs) | [aberto]
```

As seções `Pendencias Manuais` e `Achados a Investigar` **não contam** no teto de 35 linhas enquanto estiverem abertas.

O formato acima é o canônico, mas o CLI `sdd` também aceita aliases comuns de cabeçalho (como `## Changes Ativas`, `## Changes Concluidas`, `## Proximos Passos`, `## Pendencias` e `## Achados`).

---

## 4. Qual fluxo usar

Nem toda tarefa precisa de tudo. Escolha pelo risco e pelo tamanho:

| Cenário | Fluxo recomendado | `sdd-review`? |
| :--- | :--- | :---: |
| **Ação direta** (typo, cor, log, 1 arquivo óbvio) | Peça direto ao agente, sem SDD | Não |
| **Bug simples** (causa clara, 1 a 2 arquivos) | `sdd-plan` → `sdd-exec` → `sdd-archive` | Não |
| **Bug complexo** (regra de negócio, legado, risco de regressão) | `sdd-plan` → `sdd-exec` → `sdd-review` → `sdd-archive` | Sim |
| **Feature simples** (até 4 arquivos, escopo claro) | `sdd-plan` → `sdd-exec` → `sdd-archive` | Opcional |
| **Feature complexa** (muda API, banco ou regra crítica) | `sdd-prd` (se o escopo está aberto) → `sdd-plan` → `sdd-exec` → `sdd-review` → `sdd-archive` | Sim |
| **Módulo novo** | `sdd-plan` (gera `MOD_XX.spec.md`) → `sdd-exec` por micro-passo → `sdd-review` → `sdd-archive` | Sim |
| **App novo** | `sdd-prd` (opcional) → `sdd-app` → por módulo: `sdd-plan` → `sdd-exec` → `sdd-review` → `sdd-archive` | Sim |

**Regra de bolso:** se a mudança cabe em uma linha sem risco de quebrar contrato, **não abra SPEC**. Se envolve lógica de negócio, use `sdd-plan` + `sdd-exec` para travar o ciclo `RED → GREEN`.

---

## 5. Tutoriais com exemplos

Os exemplos usam um projeto C# fictício (`LojaApp`). Troque pelos nomes do seu.

### 5.1 Corrigir um bug

**Situação:** `DiscountCalculator.Apply(10.005m, 0)` devolve `10.00`, e o esperado é `10.01`.

**Passo 1: planejar.** No agente:

```text
/sdd-plan bug: DiscountCalculator.Apply arredonda 10.005 para 10.00, deveria dar 10.01
@src/Pricing/DiscountCalculator.cs @tests/Pricing.Tests/DiscountCalculatorTests.cs
```

A skill lê só esses arquivos, confirma o bug no código e grava `docs/sdd/changes/fix-desconto-arredondamento/SPEC.md`:

```markdown
# SPEC: fix-desconto-arredondamento
## §1. Escopo, Fronteira & Arquivos Alvo
- Objetivo: arredondar o resultado de Apply com MidpointRounding.AwayFromZero.
- Fora de escopo: formatacao de moeda na tela.
- Arquivos: src/Pricing/DiscountCalculator.cs, tests/Pricing.Tests/DiscountCalculatorTests.cs
- Achados: Round(...) sem modo em DiscountCalculator.cs:42 (1 ocorrencia); 0 outros chamadores arredondam.
## §2. Contratos & Delta de Assinaturas
- [MODIFIED] decimal DiscountCalculator.Apply(decimal price, decimal pct): Round(v) -> Round(v, 2, MidpointRounding.AwayFromZero)
## §3. [DB-DELTA] Persistencia
N/A
## §4. Regras & Casos de Borda
- SE price=10.005 e pct=0 ENTAO retorna 10.01
- SE price=10.004 e pct=0 ENTAO retorna 10.00
- SE pct<0 ENTAO lanca ArgumentOutOfRangeException
## §5. Context Slices TDD & Validacao
- M01 [RED] DiscountCalculatorTests: um Assert por regra de §4
- Validacao: dotnet test tests/Pricing.Tests -nologo -v q
```

E atualiza o estado com `- CHG (fix-desconto-arredondamento): [spec]` e `Proximo Passo: sdd-exec fix-desconto-arredondamento`. **Depois, para.**

Confira o formato sem gastar tokens:

```text
$ sdd validate
VALIDACAO: OK (0 aviso(s))
```

**Passo 2: executar.** Opcionalmente numa conversa nova (`/clear`), porque o estado está em arquivo:

```text
/sdd-exec
```

Sem argumento, a skill executa o `Proximo Passo`. Ela escreve os testes, confirma o `RED`, implementa o mínimo, roda a validação e responde só com isto:

```text
STATUS: OK (fix-desconto-arredondamento)
ARQUIVOS: src/Pricing/DiscountCalculator.cs, tests/Pricing.Tests/DiscountCalculatorTests.cs
VALIDACAO: dotnet test tests/Pricing.Tests -nologo -v q -> PASS (14 testes)
SDD_STATE: fix-desconto-arredondamento marcado [exec ok]
```

**Passo 3: revisar** (opcional em bug simples):

```text
/sdd-review
```

```text
VEREDITO: APROVADO (fix-desconto-arredondamento)
SDD_STATE: fix-desconto-arredondamento marcado [review ok]
```

Quando há problema, a resposta lista os desvios e o estado vira `[review fix]`:

```text
VEREDITO: BLOQUEADO (fix-desconto-arredondamento)
[CRITICO] src/Pricing/Frete.cs -> arquivo alterado fora do Context Slice (Scope Creep) -> reverter
SDD_STATE: fix-desconto-arredondamento marcado [review fix]
```

**Passo 4: arquivar:**

```text
/sdd-archive
```

A skill só escreve o resumo; o CLI faz o resto:

```text
ARCHIVED: fix-desconto-arredondamento
DESTINO: docs/sdd/archive/2026-12-04-fix-desconto-arredondamento
INDEX: docs/sdd/SPECS_INDEX.md atualizado
APP_MAP: N/A
SDD_STATE: limpo (8 linhas) | Proximo: (nenhum)
PENDENCIAS: nenhuma
```

### 5.2 Feature com mudança de banco

**Situação:** guardar uma observação interna em cada pedido.

```text
/sdd-plan feature: campo "observacao interna" no pedido, so visivel para o atendente
@src/Domain/Pedido.cs @src/Infrastructure/PedidoRepository.cs @src/UI/PedidoForm.cs
```

Pontos que a SPEC deve trazer (trecho):

```markdown
## §2. Contratos & Delta de Assinaturas
- [ADDED] string? Pedido.ObservacaoInterna { get; set; }
- [MODIFIED] Task PedidoRepository.SalvarAsync(Pedido p): persiste ObservacaoInterna
## §3. [DB-DELTA] Persistencia
ALTER TABLE Pedido ADD COLUMN ObservacaoInterna TEXT NULL;
## §4. Regras & Casos de Borda
- SE ObservacaoInterna tem mais de 500 caracteres ENTAO lanca ArgumentException
- SE pedido antigo (coluna NULL) ENTAO carrega com ObservacaoInterna = null
## §5. Context Slices TDD & Validacao
- M01 [RED] Pedido + testes de dominio (2 arquivos)
- M02 [RED] PedidoRepository + teste de integracao (2 arquivos)
- M03 [SEM TESTE: UI sem rede de teste] PedidoForm: abrir a tela, preencher e salvar
```

Como o `M03` exige verificação manual, a skill registra no estado:

```markdown
## Pendencias Manuais
- PM-01 | feature-observacao-interna | abrir PedidoForm, preencher observacao e salvar | [aberta]
```

Execute passo a passo e marque o progresso com o CLI:

```text
/sdd-exec feature-observacao-interna M01
$ sdd mark feature-observacao-interna M01     # o sdd-exec já faz isso; mostrado só para entender
MARCADO: feature-observacao-interna -> M01[ok]
SDD_STATE: 11 linhas | Proximo: sdd-exec feature-observacao-interna M02
```

Se você arquivar **sem** ter feito a verificação manual, o CLI detecta o `PM` aberto e registra `[arquivado-com-pendencia]` em `## Concluidos`. A pendência continua no estado até você marcá-la como `[feita]`.

### 5.3 App novo, módulo a módulo

**Situação:** um app de controle de estoque.

**1. (Opcional) PRD.** Se o escopo ainda está aberto:

```text
/sdd-prd app de controle de estoque para uma loja pequena, desktop Windows
```

A skill faz até 5 perguntas curtas (problema, escopo v1 e o que fica de fora, casos de borda, trade-offs, métrica de sucesso). Tudo que você não decidiu fica marcado `[DECISAO HUMANA PENDENTE]`: ela **não inventa** regra de negócio. O resultado é um `PRD.md` com histórias:

```markdown
### US-01 Entrada de mercadoria
- SE o usuario registra uma entrada com quantidade > 0 ENTAO o saldo do produto aumenta pela quantidade
- SE a quantidade e zero ou negativa ENTAO o sistema recusa e informa o motivo
```

**2. Mapa do app:**

```text
/sdd-app @docs/sdd/PRD.md
```

Com o PRD, a skill pula a entrevista e gera `docs/sdd/APP_MAP.md` (até 160 linhas): visão e stack, Shared Kernel, a tabela de módulos e o roadmap.

```markdown
| Ordem | ID | Modulo | Responsabilidade Unica | Depende de | Expoe | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | MOD_01 | Produtos | Cadastro de produtos | - | IProdutoRepository | [pendente] |
| 2 | MOD_02 | Estoque | Entradas, saidas e saldo | MOD_01 | IEstoqueService | [pendente] |
```

**3. Para cada módulo, na ordem do roadmap:**

```text
/sdd-plan MOD_01          # gera docs/sdd/MOD_01.spec.md com micro-passos M01..M0N
/sdd-exec MOD_01 M01      # um micro-passo por vez
/sdd-exec MOD_01 M02
/sdd-review MOD_01
/sdd-archive MOD_01
```

Acompanhe sem ler arquivos:

```text
$ sdd status
ESTADO: 12/35 linhas | PM abertas: 0 | ACH abertos: 0
ATIVOS:
- MOD_01 (Produtos): [spec] | M01[ok] M02[ ] M03[ ]
PROXIMO:
- sdd-exec MOD_01 M02
VALIDACAO: OK
```

Ao arquivar o módulo, o CLI marca `[concluido]` no `APP_MAP` e já aponta o próximo:

```text
$ sdd archive MOD_01 -s "Produtos: cadastro e repositorio (IProdutoRepository)"
ARCHIVED: MOD_01
DESTINO: docs/sdd/archive/MOD_01.spec.md
INDEX: docs/sdd/SPECS_INDEX.md atualizado
APP_MAP: MOD_01 marcado [concluido]
SDD_STATE: limpo (9 linhas) | Proximo: sdd-plan MOD_02
PENDENCIAS: nenhuma
```

### 5.4 Extrair código legado

**Situação:** a regra de cálculo está dentro de um formulário antigo e você quer movê-la para uma classe testável **sem mudar o resultado**.

```text
/sdd-plan extrair CalcularTotal do formulario legado para Domain
@src/Legacy/FrmPedido.cs
```

A SPEC ganha a seção `§1b [LEGACY-SOURCE]`, com a origem e os casos *Golden Master* (entradas reais e saídas exatas):

```markdown
## §1b. [LEGACY-SOURCE]
- Origem: src/Legacy/FrmPedido.cs :: CalcularTotal()
| itens | desconto | frete | total esperado |
| :--- | :--- | :--- | :--- |
| 2 x 50.00 | 10% | 15.00 | 105.00 |
| 1 x 19.99 | 0% | 0.00 | 19.99 |
| 0 itens | 0% | 15.00 | 0.00 |
```

O `sdd-exec` cria testes cobrindo **100%** dessas linhas antes de escrever a classe nova. Se o resultado divergir em qualquer caso, ele **para** (até 5 linhas) e oferece 2 a 3 opções, em vez de adivinhar o comportamento.

A skill também faz a **Prova de Premissas**: antes de planejar remoções ou migrações, confere no código quem cria, lê e persiste cada símbolo. Se uma premissa for falsa ("ninguém usa esse método"), ela reduz o escopo e pergunta, em vez de apagar algo em uso.

---

## 6. Referência das skills

| Skill | Lê | Grava | Perguntas | Para quando |
| :--- | :--- | :--- | :--- | :--- |
| **`sdd-prd`** | arquivos `@`, `CONSTITUTION.md`, `APP_MAP.md` | `PRD.md` (≤150), `SDD_STATE.md` | até 5 (*grilling*) | `PRD.md` gravado. Proíbe gerar `APP_MAP` ou SPEC antes da sua aprovação. |
| **`sdd-app`** | arquivos `@` (ou o PRD) | `APP_MAP.md` (≤160), `SDD_STATE.md` | até 5, só se não houver PRD | Mapa gravado. Proíbe código, testes e `sdd-plan`. |
| **`sdd-plan`** | arquivos `@`, `CONSTITUTION.md`, leitura dirigida de 1 salto (tipos, interfaces, configs referenciados) | `SPEC.md` (≤120) ou `MOD_XX.spec.md` (≤150), `SDD_STATE.md` | até 3 (4 em módulo), só se houver ambiguidade | SPEC gravada. Proíbe tocar em código de produção. |
| **`sdd-exec`** | estado, `CONSTITUTION.md`, SPEC (ou bloco `M0X`), arquivos do Context Slice | código e testes do slice, `SDD_STATE.md` | nenhuma (só em bloqueio) | Passo `PASS`. Proíbe narrar, refatorar fora do slice e iniciar o próximo passo. |
| **`sdd-review`** | estado, `CONSTITUTION.md`, SPEC, Context Slice ou `git diff` restrito | só `SDD_STATE.md` | nenhuma | Veredito emitido. Proíbe editar código ou testes. |
| **`sdd-archive`** | estado, SPEC | índice, `APP_MAP`, `archive/`, `SDD_STATE.md` (via `sdd archive`) | nenhuma | Bloco `ARCHIVED` emitido. Exige `[exec ok]` ou `[review ok]`. |

### Regras que valem para as fases de execução

- **Bloqueio:** `sdd-exec` para e reporta em até 5 linhas, com 2 a 3 opções e uma marcada `(Recomendada)`, quando há contrato ambíguo, necessidade de editar fora do slice, divergência de *Golden Master* ou falha depois de 2 ciclos de correção. Se você autorizar um arquivo novo, ele atualiza `§2` e `§5` da SPEC.
- **Anti-atalhos:** é proibido escrever código antes do teste (exceto `[SEM TESTE]`), silenciar testes (`Skip`, mock falso, `Assert` comentado) e refatorar fora do slice.
- **Paralelismo:** micro-passos marcados `[P]` têm arquivos 100% disjuntos e podem rodar em paralelo (2 a 3 de cada vez).
- **Demandas grandes** (mais de 8 arquivos ou vários lotes independentes): o `sdd-plan` gera uma change por lote (`<slug>-m01`, `<slug>-m02`) em vez de uma SPEC gigante.

---

## 7. Referência do CLI `sdd`

Rode na raiz do projeto, ou use `--root <pasta>`. Sem dependências; Node ≥ 18.

### `sdd validate`

Confere os tetos de linhas e as seções, e avisa quando falta marcador de teste. Sai com código **1** se houver erro.

| Arquivo | Teto |
| :--- | :---: |
| `SDD_STATE.md` (sem contar PM/ACH abertas) | 35 |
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

Resumo compacto: linhas do estado, PM e ACH abertos, ativos, próximo passo e resultado da validação.

### `sdd mark <alvo> <marcador>`

Atualiza a linha do alvo em `## Ativos` e o `Proximo Passo`.

| Marcador | Efeito | Próximo passo automático |
| :--- | :--- | :--- |
| `spec` | `[spec]` | `sdd-exec <alvo>` |
| `exec ok` | `[exec ok]` | `sdd-review <alvo>` |
| `review ok` | `[review ok]` | `sdd-archive <alvo>` |
| `review fix` | `[review fix]` | `sdd-exec <alvo>` |
| `M01`, `M02`… | `M0X[ok]` | próximo `M0X` pendente, ou `sdd-review <alvo>` quando todos estão `[ok]` |

Opção: `--next "texto"` substitui o próximo passo automático. O alvo precisa estar em `## Ativos`; `fix-a` não casa com `fix-a-m01`.

### `sdd archive <slug|MOD_XX> -s "resumo"`

Exige o alvo em `[exec ok]` ou `[review ok]` (use `--force` para ignorar). Faz, nesta ordem:

1. soma `data | alvo | resumo | caminho` ao `docs/sdd/SPECS_INDEX.md`;
2. se for módulo, marca `[concluido]` no `APP_MAP.md`;
3. move `changes/<slug>/` para `archive/<AAAA-MM-DD>-<slug>/` (ou `MOD_XX.spec.md` para `archive/`);
4. tira o alvo de `Ativos`, soma a `Concluidos` (mantém os últimos 10) e atualiza o próximo passo;
5. se houver `PM` aberta ligada ao alvo, grava `[arquivado-com-pendencia]`.

| Opção | Efeito |
| :--- | :--- |
| `-s`, `--summary "..."` | Resumo de 1 a 3 linhas (obrigatório) |
| `--next "..."` | Define o próximo passo (por padrão, o próximo módulo `[pendente]`) |
| `--dry-run` | Mostra o que faria, sem gravar nada |
| `--force` | Ignora a pré-condição de marcador |

---

## 8. Estados e marcadores

```mermaid
stateDiagram-v2
    [*] --> pendente: sdd-app (modulo)
    [*] --> spec: sdd-plan (change)
    pendente --> spec: sdd-plan
    spec --> exec_ok: sdd-exec (PASS)
    exec_ok --> review_ok: sdd-review aprovado
    exec_ok --> review_fix: sdd-review bloqueado
    review_fix --> exec_ok: sdd-exec corrige
    review_ok --> concluido: sdd-archive
    exec_ok --> concluido: sdd-archive (sem review)
    concluido --> [*]
```

Nomes: `exec_ok` = `[exec ok]`, `review_ok` = `[review ok]`, `review_fix` = `[review fix]`. Quando o `sdd-exec` bloqueia, você decide e a skill ajusta `§2` e `§5` da SPEC antes de continuar.

| Marcador | Quem grava | Significa |
| :--- | :--- | :--- |
| `[pendente]` | `sdd-app` | Módulo ainda sem SPEC (no `APP_MAP` e no estado inicial). |
| `[spec]` | `sdd-plan` | SPEC pronta, nada implementado. |
| `M0X[ ]` / `M0X[ok]` | `sdd-plan` / `sdd-exec` | Micro-passo pendente / concluído. |
| `[exec ok]` | `sdd-exec` | Implementado e validado. |
| `[review ok]` / `[review fix]` | `sdd-review` | Aprovado / bloqueado com desvios. |
| `[concluido]` | `sdd-archive` | Arquivado. |
| `[arquivado-com-pendencia]` | `sdd-archive` | Arquivado, mas com `PM` ainda aberta. |

---

## 9. Economia de tokens

O que realmente reduz o consumo, em ordem de efeito:

1. **Uma fase por conversa.** Como o estado fica em arquivo, use `/clear` (ou uma conversa nova) entre `plan`, `exec`, `review` e `archive`. Cada fase relê só o essencial.
2. **Passe só o necessário com `@`.** As skills não varrem o repositório; a qualidade do `@` define a qualidade da SPEC.
3. **Deixe o CLI trabalhar.** `sdd validate` no lugar de pedir ao modelo para contar linhas; `sdd status` no lugar de abrir o estado; `sdd mark` e `sdd archive` no lugar de editar arquivos.
4. **Saída de build silenciosa.** Registre na `CONSTITUTION.md`:
   - `dotnet build -nologo -v q -clp:ErrorsOnly`
   - `dotnet test --no-build -nologo -v q`
5. **Planejar com o modelo mais forte, executar com o mais barato.** `sdd-prd`, `sdd-app` e `sdd-plan` são fases de julgamento; `sdd-exec` e `sdd-archive` são mecânicas.
6. **Não habilite plugins que você não usa.** Cada plugin e servidor MCP adiciona ferramentas e instruções ao contexto de toda conversa.
7. **Mantenha os documentos curtos.** Os tetos existem por isso. Se a SPEC estourou 120 linhas, divida em changes menores (`<slug>-m01`, `<slug>-m02`).
8. **Descrições de skill curtas.** Na maioria das ferramentas, só o nome e a descrição de cada skill ficam sempre no contexto; o corpo só entra quando a skill roda.

---

## 10. Solução de problemas

| Sintoma | Causa provável | Solução |
| :--- | :--- | :--- |
| A skill não aparece na ferramenta | Ferramenta não recarregou, ou link ausente | Feche e reabra a ferramenta. Confira se `~/.claude/skills` (ou o equivalente) tem as pastas `sdd-*`. Rode o instalador de novo. |
| `sdd` não é reconhecido | CLI não instalado ou fora do PATH | Rode `npm link` na pasta do repositório. Confirme com `npm ls -g --depth=0`. Abra um terminal novo. |
| `docs/sdd nao encontrado em ...` | Comando rodado fora da raiz do projeto | Entre na raiz do projeto ou use `--root <pasta>`. |
| `"x" nao esta em ## Ativos` | Nome diferente do que está no estado | Use o slug exato (`sdd status` mostra os nomes). `fix-a` e `fix-a-m01` são alvos distintos. |
| `BLOQUEADO: ... nao esta [exec ok] nem [review ok]` | O alvo ainda não terminou o `exec` | Rode `sdd-exec`. Se for um caso excepcional, `sdd archive ... --force`. |
| `sdd validate` acusa estado acima de 35 linhas | Muitos itens ativos ou concluídos | Arquive o que terminou. PM/ACH abertas não contam. |
| `secoes ausentes §N` | SPEC fora do formato | Use cabeçalhos começando por `§1` a `§5` (ex.: `## §2. Contratos`). |
| `sdd-exec` parou com 2 a 3 opções | Bloqueio por contrato ambíguo ou arquivo fora do slice | Escolha uma opção. Se incluir arquivo novo, a skill atualiza `§2` e `§5`. |
| `STATUS: SEM PASSO PARA EXECUTAR` | O próximo passo é verificação manual ou planejamento | Faça a verificação, ou rode `sdd-plan`. |
| O agente leu muitos arquivos | `@` amplo demais, ou skill não carregada | Referencie só os arquivos do alvo. Confirme que a skill foi realmente invocada. |
| Windows: link não criado | Sem permissão para junction/symlink | Rode o PowerShell 7 como usuário normal (junction não exige admin). Se a pasta já existia, veja o backup `skills.bak_*`. |

---

[← Voltar ao README](../README.md) · [Manual técnico](MANUAL_SDD.md) · [English](GUIDE.en.md)
