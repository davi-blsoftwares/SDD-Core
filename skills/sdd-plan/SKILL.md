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

## Passo 0b: Prova de Premissas (Obrigatoria quando a mudanca remove, converte, migra ou reclassifica simbolos)
- **Antes de escrever a SPEC**, confirme no codigo cada premissa que o pedido ou o plano afirma (ex.: "sem uso", "nao persistida", "duplicata", "so Fulano chama"). Para cada tipo/metodo alvo, conte e liste: quem **cria**, quem **le/consome**, quem **persiste** (banco/serializacao/contrato aprovado) e se existe teste. Leitura dirigida (1 salto) a partir dos alvos; nao e varredura global.
- Registre o resultado na secao `Achados` da SPEC (§1). Se uma premissa for falsa, **nao planeje a acao original**: reduza o escopo, proponha a alternativa e pergunte ao usuario (ate 3 perguntas) quando a decisao for dele.
- Um achado que e bug separado (comportamento errado fora do escopo) vai para `Achados` e para o `SDD_STATE.md`, nunca e corrigido de carona.

## Estrutura Obrigatoria
A SPEC usa **exatamente** estas secoes, numeradas `§1` a `§5`; as outras skills (`sdd-exec`, `sdd-review`) as citam por esse numero.
§1. **Escopo, Fronteira & Arquivos Alvo (max. 8 linhas):**
   - Objetivo em 1 frase, o que fica fora de escopo e caminhos exatos dos arquivos (codigo + teste TDD).
   - **Achados (da Prova de Premissas):** bullets curtos com a evidencia (arquivo/contagem). Omita so se a mudanca nao remove nem migra nada.
   - Respeite Clean Architecture: `Domain` (zero dependencias externas) <- `Application` (apenas `Domain`) <- `Infrastructure/Presentation`.
§1b. **[LEGACY-SOURCE] Origem no Legado (Opcional — usar ao extrair codigo antigo):**
   - Arquivo(s)/metodo(s) de origem + casos *Golden Master* (entradas reais -> saidas exatas) para garantir zero regressao.
§2. **Contratos & Delta de Assinaturas:**
   - **[ADDED]:** novos metodos, tipos, DTOs ou eventos.
   - **[MODIFIED]:** assinaturas ou comportamentos alterados (`Antes -> Depois`).
   - **[REMOVED]:** simbolos ou regras obsoletas a remover.
§3. **[DB-DELTA] Persistencia (Quando houver banco):**
   - DDL SQLite/SQL exato (`CREATE TABLE / ALTER TABLE / CREATE INDEX`, PK, WAL) e queries criticas. Se nao houver, escreva: `N/A`.
§4. **Regras & Casos de Borda:**
   - Bullets curtos no formato `SE <condicao> ENTAO <acao/erro>` (cada linha virara um `Assert` no TDD).
§5. **Context Slices TDD & Validacao:**
   - **Tipo de teste por passo (obrigatorio):** marque cada micro-passo como `[RED]` (teste novo que falha antes; erro de compilacao por simbolo inexistente conta), `[CARACTERIZACAO]` (fixa o comportamento atual; ja passa, usado em remocao de codigo morto e refatoracao pura) ou `[SEM TESTE: motivo]` (so documentacao ou UI sem rede de teste; diga como verificar).
   - **Ate 4 arquivos** (codigo + teste): informe o comando exato de build/teste e assercoes objetivas.
   - **Mais de 4 arquivos:** divida em micro-passos atomicos `M01..M05` (max. 4 arquivos e max. 65 linhas por passo; excecao de ate **6 arquivos** somente quando indivisiveis — ex.: rename/migracao acoplada — com justificativa em 1 linha na SPEC). Use sub-passos `M01.1`, `M01.2` internamente e marque `[P]` apenas para slices com arquivos 100% disjuntos (sweet spot: max. 2-3 em paralelo).
   - **Demandas grandes (> 8 arquivos / varios lotes independentes):** gere **1 change por lote** com padrao fixo `<slug>-m01`, `<slug>-m02` em vez de empilhar lotes `PENDENTE-RPI` na mesma `SPEC.md` de 120 linhas.

## Atualizacao do `SDD_STATE.md` (max. 35 linhas, excluindo PM/ACH abertas)
- Registre a change (`- CHG (<slug>): [spec]`) ou modulo (`- MOD_XX (<Nome>): [spec] | M01[ ] M02[ ]`) em `## Ativos`, preservando intactas eventuais outras frentes paralelas ja ativas, e aponte `Proximo Passo: sdd-exec <alvo>`.
- Se a SPEC tem verificacao manual (roteiro de tela, integracao manual), registre cada uma em `## Pendencias Manuais` (formato abaixo). Achados que sao bug separado entram em `## Achados a Investigar`.
- Formato: `- PM-<nn> | <change> | <roteiro curto> | [aberta]` e `- ACH-<nn> | <change> | <o que parece errado e onde> | [aberto]`.

## REGRA CRITICA DE PARADA
- Apos gravar a SPEC e o `SDD_STATE.md`, **PARE IMEDIATAMENTE**.
- **PROIBIDO** tocar em codigo de producao, criar testes ou iniciar `sdd-exec` nesta etapa.
