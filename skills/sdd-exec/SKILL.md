---
name: sdd-exec
description: Execucao cirurgica e silenciosa de passos SDD com leitura restrita ao Context Slice, TDD estrito, limite de 2 ciclos de correcao e auto-check no SDD_STATE.md para Antigravity Orchestrator (Hydrogen) e Claude Code. Use quando o usuario pedir para executar um plano, implementar uma SPEC ou rodar um micro-passo M0X.
---

# SDD Exec

Executa um unico passo SDD (`docs/sdd/changes/<slug>/SPEC.md` ou bloco `M0X` de `docs/sdd/MOD_XX.spec.md`) com fidelidade absoluta aos contratos tipados, TDD estrito e saida silenciosa.

## Leitura Restrita (Zero Exploracao Global)
- Leia **apenas**:
  1. `SDD_STATE.md`
  2. A `SPEC.md` (ou apenas o bloco `M0X` em `MOD_XX.spec.md`)
  3. Os arquivos listados no `Context Slice` (+ `[LEGACY-SOURCE]`, se declarado na SPEC)
- **PROIBIDO** explorar pastas, ler o mapa global ou refatorar arquivos fora do `Context Slice`. *(Slices marcados com `[P]` podem rodar em paralelo sem tocar arquivos de slices irmaos).*

## Red Flags / Anti-Atalhos (Travas Obrigatorias)
- **Proibido** escrever codigo de producao antes de o teste `RED` existir.
- **Proibido** silenciar/pular teste (`Skip`, mock falso, comentar `Assert`) para forcar `PASS`.
- **Proibido** aproveitar para refatorar ou melhorar qualquer arquivo fora do `Context Slice`.
- **Proibido** continuar apos o 2o ciclo de erro sem acionar a Regra de Bloqueio.

## Ciclo TDD & Implementacao
1. **Testes Primeiro (`RED`):** Crie/atualize primeiro o arquivo de teste unitario transformando cada regra `SE <condicao> ENTAO <acao/erro>` em `Assert` explicito + todos os casos *Golden Master* de `[LEGACY-SOURCE]` (se houver). *(Passos puramente declarativos de DTOs/Interfaces dispensam teste dedicado).*
2. **Implementacao Minima (`GREEN`):** Implemente estritamente os contratos `[ADDED]`, `[MODIFIED]`, `[REMOVED]` e `[DB-DELTA]` nos arquivos do slice, respeitando os alvos da stack (single ou multi-target com `#if` quando aplicavel).
3. **Validacao (Max. 2 Ciclos):** Execute o comando exato de build/teste especificado na SPEC. Se falhar, faca no maximo **2 ciclos de correcao** restritos aos arquivos do slice.

## Regra de Bloqueio
- **PARE imediatamente** e reporte em **ate 5 linhas** se ocorrer qualquer uma destas condicoes:
  - Conflito de assinatura ou contrato ambiguo na SPEC.
  - Necessidade de editar arquivo fora do `Context Slice`.
  - Divergencia em caso *Golden Master* de `[LEGACY-SOURCE]`.
  - Falha persistente apos 2 ciclos de correcao.
- Se o usuario autorizar trocar ou incluir um arquivo apos bloqueio, sincronize **ambas** as secoes da `SPEC.md` (`§3` Contratos/Deltas e `§6` Context Slice) antes de encerrar.

## Saida Silenciosa & Parada Obrigatoria
- Apos confirmar `PASS`, atualize apenas `SDD_STATE.md` marcando `[exec ok]` (ou `M0X [ok]`) e ajustando `Proximo Passo` (ex.: `sdd-review <alvo>` ou proximo `M0X`).
- **PROIBIDO** narrar passos intermediarios entre comandos, escrever explicacoes longas ou iniciar o proximo passo automaticamente. Responda **apenas** com o bloco compacto (inclua `NOTA:` apenas se houver descoberta critica para proximos lotes):

```text
STATUS: OK (<slug ou MOD_XX/M0X>)
ARQUIVOS: <lista curta de codigo + testes>
VALIDACAO: <comando exato> -> PASS (<qtd> testes)
SDD_STATE: <alvo> marcado [exec ok] / M0X [ok]
NOTA: <opcional — omitir se nao houver descoberta critica>
```
