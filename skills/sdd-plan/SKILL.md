---
name: sdd-plan
description: Planejamento tecnico enxuto baseado em contratos tipados, Delta Specs (ADDED/MODIFIED/REMOVED), modulos isolados (MOD_XX), DB-DELTA, extracao de legado (LEGACY-SOURCE) e Context Slices TDD em Spec-Driven Development (SDD). Use quando o usuario pedir para planejar uma feature, modulo, bugfix, mudanca incremental ou refatoracao.
---

# SDD Plan

Cria especificacoes tecnicas ultra-compactas baseadas em contratos tipados e Context Slices prontos para execucao TDD com `sdd-exec`:
- **Mudanca incremental / Feature / Bugfix / Legado:** `docs/sdd/changes/<slug>/SPEC.md` (max. 120 linhas).
- **Modulo novo de um aplicativo (`APP_MAP.md`):** `docs/sdd/MOD_XX.spec.md` (max. 150 linhas).

## Passo 0: Entrevista Rapida (Quando Houver Ambiguidade)
- Se o pedido vier generico sem arquivos alvo, impacto em assinaturas ou casos de borda, faca no maximo 3 perguntas curtas e numeradas (ate 4 para modulo novo) antes de gerar a SPEC.
- Se o escopo ja estiver objetivo ou coberto pelo `APP_MAP.md`, pule as perguntas e grave o arquivo diretamente.

## Estrutura Obrigatoria
1. **Escopo, Fronteira & Arquivos Alvo (max. 8 linhas):**
   - Objetivo em 1 frase, o que fica fora de escopo e caminhos exatos dos arquivos (codigo + teste TDD).
   - Para modulos novos, respeite Clean Architecture: `Domain` (zero dependencias externas) <- `Application` (apenas `Domain`) <- `Infrastructure / Presentation`.
2. **[LEGACY-SOURCE] Origem no Legado (Opcional — usar ao extrair codigo antigo):**
   - Arquivo(s)/metodo(s) de origem + casos *Golden Master* (entradas reais -> saidas exatas) para garantir zero regressao.
3. **Contratos & Delta de Assinaturas:**
   - Em mudancas: use **[ADDED]**, **[MODIFIED]** (`Antes -> Depois`) e **[REMOVED]**.
   - Em modulos novos: assinaturas reais de interfaces, DTOs, eventos e erros (nao repita o Shared Kernel do `APP_MAP.md`).
4. **[DB-DELTA] Persistencia (Quando houver banco):**
   - DDL SQLite/SQL exato (`CREATE TABLE / ALTER TABLE / CREATE INDEX`, PK, WAL) e queries criticas. Se nao houver, escreva: `N/A`.
5. **Regras & Casos de Borda:**
   - Bullets curtos no formato `SE <condicao> ENTAO <acao/erro>` (cada linha virara um Assert no TDD).
6. **Context Slices TDD & Validacao:**
   - Se a tarefa tocar **ate 4 arquivos** (codigo + teste), inclua apenas o comando exato de build/teste e assercoes objetivas.
   - Se exigir **mais de 4 arquivos** (ex.: modulo completo), divida em micro-passos atomicos (`M01..M05`, max. 4 arquivos e max. 65 linhas por passo), cada um autocontido com: `Arquivos (Codigo)`, `Arquivo (Teste TDD)`, `Context Slice` fechado (zero leitura global) e `Validacao`.

## Regras de Economia de Tokens e Persistencia
- Substitua prosa por assinaturas tipadas, DDL exato e regras `SE ... ENTAO`.
- Atualize o `SDD_STATE.md` na raiz (max. 35 linhas) registrando a change (`[spec]`) ou modulo (`spec [ok]`) e o `Proximo Passo`.
- **Gravacao Direta no Editor:** Grave diretamente no arquivo alvo (`docs/sdd/changes/<slug>/SPEC.md` ou `docs/sdd/MOD_XX.spec.md`).
