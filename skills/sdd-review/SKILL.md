---
name: sdd-review
description: Revisao critica enxuta com olhos frescos (padrao Goldfish) de especificacoes SDD (APP_MAP.md, SPEC.md ou MOD_XX.spec.md) usando subagente isolado sem vies da conversa anterior. Use antes do sdd-exec para detectar pontos cegos, contratos ambiguos, riscos arquiteturais ou desalinhamento com o codigo existente.
---

# SDD Review (Goldfish Enxuto)

Audita uma especificacao (`docs/sdd/APP_MAP.md`, `docs/sdd/MOD_XX.spec.md` ou `docs/sdd/changes/<slug>/SPEC.md`) usando **um unico subagente isolado ("Goldfish")** que NAO tem historico da conversa anterior, expondo premissas ocultas e falhas de contrato com minimo gasto de tokens.

## Quando Usar
- Apos gerar uma especificacao critica ou complexa com `sdd-app` ou `sdd-plan`, **antes** de rodar `sdd-exec`.
- Pule em bugfixes triviais ou mudancas obvias de 1-2 arquivos para economizar tokens.

## Protocolo de Revisao (1 Subagente Isolado)
1. **Delegacao Limpa:** Invoque um subagente somente-leitura (`research` ou equivalente isolado) passando **apenas**:
   - O caminho exato da SPEC a revisar.
   - Os arquivos de codigo/contratos citados diretamente na SPEC (e `ARCHITECTURE.md`, se existir).
   - NUNCA envie resumo da conversa anterior nem justificativas do autor.
2. **Checklist de 4 Lentes (Prompt do Subagente):**
   - **Aderencia ao Codigo:** Os caminhos, assinaturas `[MODIFIED]`/`[REMOVED]`, dependencias e alvos da stack (TFMs/runtime) batem com o repositorio real?
   - **Completude de Contratos & Dados:** Ha tipos indefinidos, `[DB-DELTA]` inconsistente, casos de borda sem regra `SE ... ENTAO` ou lacunas em `[LEGACY-SOURCE]`?
   - **Simplicidade (YAGNI / Clean Arch):** Ha over-engineering, acoplamento indevido entre camadas ou codigo reutilizavel ignorado?
   - **Prontidao para `sdd-exec`:** Cada Context Slice e autocontido (<= 4 arquivos) e testavel via TDD sem que o executor precise adivinhar decisoes?
3. **Formato de Saida do Relatorio (Compacto, max. 40 linhas):**
   - Liste apenas achados reais classificados como `[BLOQUEANTE]` (quebra build/contrato/teste) ou `[MELHORIA]` (opcional).
   - Cada item em 1-2 linhas: `[SEVERIDADE] Secao/Arquivo -> Problema objetivo -> Correcao sugerida`.
   - Se nao houver bloqueantes, encerre com `VEREDITO: APROVADO PARA sdd-exec`.
4. **Resolucao:**
   - Apresente os achados `[BLOQUEANTE]` ao usuario (ou aplique as correcoes aprovadas diretamente na SPEC) antes de liberar a execucao.
