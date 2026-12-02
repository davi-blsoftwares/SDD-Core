---
name: sdd-plan
description: Planejamento tecnico enxuto baseado em contratos tipados, Delta Specs (ADDED/MODIFIED/REMOVED), modulos isolados (MOD_XX), DB-DELTA, extracao de legado (LEGACY-SOURCE) e Context Slices TDD para Antigravity Orchestrator e Claude Code. Use quando o usuario pedir para planejar uma feature, modulo, bugfix, mudanca incremental ou refatoracao.
---

# SDD Plan

Cria especificacoes tecnicas ultra-compactas baseadas em contratos tipados e Context Slices prontos para execucao TDD com `sdd-exec`:
- **Mudanca incremental / Feature / Bugfix / Legado:** `docs/sdd/changes/<slug>/SPEC.md` (max. 120 linhas).
- **Modulo novo (`APP_MAP.md`):** `docs/sdd/MOD_XX.spec.md` (max. 150 linhas).

## Fluxo Orchestrator (Neon Planejador + Hydrogen Executor)
- **Planejador (Neon):** Comece pelos arquivos `@` (ou pasta alvo indicada) e `docs/sdd/CONSTITUTION.md` (se existir). **Leitura Dirigida (1-Hop RPI):** e permitido localizar e ler diretamente (1 salto) apenas definicoes de tipos, interfaces, `.csproj`/`AssemblyInfo` e configs explicitamente referenciados pelos arquivos alvo — **proibida** varredura global do repositorio. So **PARE** para pedir ao usuario se o simbolo nao existir ou houver ambiguidade/decisao. Entregue o conteudo integral da SPEC e a atualizacao do `SDD_STATE.md` (max. 35 linhas) prontos para gravacao.
- **Executor (Hydrogen):** Grave apenas a SPEC alvo e o `SDD_STATE.md` no disco.

## Passo 0: Entrevista Rapida (Quando Houver Ambiguidade)
- Se `PRD.md` for fornecido via `@`, pule a entrevista e derive contratos e deltas diretamente das `US-01..US-0N` e criterios `SE ... ENTAO` do PRD.
- Se o pedido vier generico sem arquivos alvo, impacto em assinaturas ou casos de borda, faca no maximo **3 perguntas** curtas e numeradas (ate **4** para modulo novo) antes de gerar a SPEC.
- Se o escopo ja estiver objetivo ou coberto pelo `APP_MAP.md`, pule as perguntas e gere o arquivo diretamente.

## Estrutura Obrigatoria
1. **Escopo, Fronteira & Arquivos Alvo (max. 8 linhas):**
   - Objetivo em 1 frase, o que fica fora de escopo e caminhos exatos dos arquivos (codigo + teste TDD).
   - Respeite Clean Architecture: `Domain` (zero dependencias externas) <- `Application` (apenas `Domain`) <- `Infrastructure/Presentation`.
2. **[LEGACY-SOURCE] Origem no Legado (Opcional — usar ao extrair codigo antigo):**
   - Arquivo(s)/metodo(s) de origem + casos *Golden Master* (entradas reais -> saidas exatas) para garantir zero regressao.
3. **Contratos & Delta de Assinaturas:**
   - **[ADDED]:** novos metodos, tipos, DTOs ou eventos.
   - **[MODIFIED]:** assinaturas ou comportamentos alterados (`Antes -> Depois`).
   - **[REMOVED]:** simbolos ou regras obsoletas a remover.
4. **[DB-DELTA] Persistencia (Quando houver banco):**
   - DDL SQLite/SQL exato (`CREATE TABLE / ALTER TABLE / CREATE INDEX`, PK, WAL) e queries criticas. Se nao houver, escreva: `N/A`.
5. **Regras & Casos de Borda:**
   - Bullets curtos no formato `SE <condicao> ENTAO <acao/erro>` (cada linha virara um `Assert` no TDD).
6. **Context Slices TDD & Validacao:**
   - **Ate 4 arquivos** (codigo + teste): informe o comando exato de build/teste e assercoes objetivas.
   - **Mais de 4 arquivos:** divida em micro-passos atomicos `M01..M05` (max. 4 arquivos e max. 65 linhas por passo), cada um autocontido com `Arquivos (Codigo)`, `Arquivo (Teste TDD)`, `Context Slice` fechado (zero leitura global) e comando de `Validacao`. Marque com `[P]` (ex.: `M02 [P]`, `M03 [P]`) apenas slices com arquivos 100% disjuntos (sweet spot: max. 2-3 em paralelo).
   - **Demandas grandes (> 8 arquivos / varios lotes independentes):** gere **1 change por lote** (ex.: `<slug>-m01`, `<slug>-m02`) em vez de empilhar lotes `PENDENTE-RPI` na mesma `SPEC.md` de 120 linhas.

## Atualizacao do `SDD_STATE.md` (max. 35 linhas)
- Registre a change (`- CHG (<slug>): [spec]`) ou modulo (`- MOD_XX (<Nome>): [spec] | M01[ ] M02[ ]`) em `## Ativos`, preservando intactas eventuais outras frentes paralelas ja ativas, e aponte `Proximo Passo: sdd-exec <alvo>`.

## REGRA CRITICA DE PARADA
- Apos gravar a SPEC e o `SDD_STATE.md`, **PARE IMEDIATAMENTE**.
- **PROIBIDO** tocar em codigo de producao, criar testes ou iniciar `sdd-exec` nesta etapa.
