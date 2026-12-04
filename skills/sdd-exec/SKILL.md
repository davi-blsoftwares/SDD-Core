---
name: sdd-exec
description: Execucao cirurgica e silenciosa de passos SDD com leitura restrita ao Context Slice, TDD estrito, limite de 2 ciclos de correcao e auto-check no SDD_STATE.md para Antigravity Orchestrator (Hydrogen) e Claude Code. Use quando o usuario pedir para executar um plano, implementar uma SPEC ou rodar um micro-passo M0X.
---

# SDD Exec

Executa um unico passo SDD (`docs/sdd/changes/<slug>/SPEC.md` ou bloco `M0X` de `docs/sdd/MOD_XX.spec.md`) com fidelidade absoluta aos contratos tipados, TDD estrito e saida silenciosa.

## Leitura Restrita (Zero Exploracao Global)
- Leia **apenas**:
  1. A saida de `sdd status` (resumo do estado; abra o `SDD_STATE.md` inteiro so para registrar `ACH`) e `docs/sdd/CONSTITUTION.md` (se existir; contem as travas de build e de suites do projeto). Sem o CLI `sdd`, leia o `SDD_STATE.md`.
  2. A `SPEC.md` (ou apenas o bloco `M0X` em `MOD_XX.spec.md`)
  3. Os arquivos listados no `Context Slice` (+ `[LEGACY-SOURCE]`, se declarado na SPEC)
- **PROIBIDO** explorar pastas, ler o mapa global ou refatorar arquivos fora do `Context Slice`. *(Slices marcados com `[P]` podem rodar em paralelo sem tocar arquivos de slices irmaos).*

## Red Flags / Anti-Atalhos (Travas Obrigatorias)
- **Proibido** escrever codigo de producao antes do teste (`[RED]` ou `[CARACTERIZACAO]`), salvo em passos `[SEM TESTE: motivo]` ou puramente declarativos.
- **Proibido** silenciar/pular teste (`Skip`, mock falso, comentar `Assert`) para forcar `PASS`.
- **Proibido** aproveitar para refatorar ou melhorar qualquer arquivo fora do `Context Slice`.
- **Proibido** continuar apos o 2o ciclo de erro sem acionar a Regra de Bloqueio.

## Ciclo TDD & Implementacao
1. **Testes Primeiro:** Crie/atualize primeiro o arquivo de teste transformando cada regra `SE <condicao> ENTAO <acao/erro>` em `Assert` explicito + todos os casos *Golden Master* de `[LEGACY-SOURCE]` (se houver). Siga o tipo declarado no passo da SPEC §5:
   - `[RED]`: o teste deve **falhar antes** do codigo; erro de compilacao por simbolo inexistente conta como RED (confirme que e o unico tipo de erro). Se passar de primeira, PARE: a causa ou o teste estao errados.
   - `[CARACTERIZACAO]`: o teste deve **passar antes** (fixa o comportamento atual); se falhar, PARE e reporte (comportamento que a SPEC nao conhece). Registre na NOTA que nao houve RED.
   - `[SEM TESTE: motivo]`: nao crie teste; execute a verificacao que a SPEC descreve (build, busca, diff) e reporte o resultado.
   *(Passos puramente declarativos de DTOs/Interfaces dispensam teste dedicado).*
2. **Implementacao Minima (`GREEN`):** Implemente estritamente os contratos `[ADDED]`, `[MODIFIED]`, `[REMOVED]` e `[DB-DELTA]` nos arquivos do slice, respeitando os alvos da stack (single ou multi-target com `#if` quando aplicavel).
3. **Validacao (Max. 2 Ciclos):** Execute o comando exato de build/teste especificado na SPEC **e** os gates da `CONSTITUTION.md` que se aplicam aos arquivos tocados (builds multi-target, suites obrigatorias e baselines declarados). Se falhar, faca no maximo **2 ciclos de correcao** restritos aos arquivos do slice. Falha que ja existia antes (lista na `CONSTITUTION.md`) nao conta como nova.

## Regra de Bloqueio
- **PARE imediatamente**, reporte em **ate 5 linhas** e apresente **2 a 3 opcoes objetivas marcando a `(Recomendada)`** (usando ferramenta de pergunta interativa se o harness oferecer) quando ocorrer qualquer uma destas condicoes:
  - Conflito de assinatura ou contrato ambiguo na SPEC.
  - Necessidade de editar arquivo fora do `Context Slice`.
  - Divergencia em caso *Golden Master* de `[LEGACY-SOURCE]`.
  - Falha persistente apos 2 ciclos de correcao.
- Se o usuario autorizar trocar ou incluir um arquivo apos bloqueio, sincronize **ambas** as secoes da `SPEC.md` (`§2` Contratos & Delta de Assinaturas e `§5` Context Slices) antes de encerrar; se a mudanca criar verificacao manual nova, registre-a em `## Pendencias Manuais` do `SDD_STATE.md`.

## Saida Silenciosa & Parada Obrigatoria
- Apos confirmar `PASS`, rode `sdd mark <alvo> exec ok` (ou `sdd mark <alvo> M0X` num micro-passo): o CLI marca o alvo e ajusta o `Proximo Passo` (`sdd-review <alvo>` ou proximo `M0X`). Sem o CLI, edite so a linha do alvo e o `Proximo Passo` no `SDD_STATE.md`. Achados que sao bug separado entram em `## Achados a Investigar` (`ACH-<nn>`).
- Sem argumento: execute o passo apontado pelo `Proximo Passo`; se nao houver micro-passo executavel (so verificacao manual ou planejamento), responda `STATUS: SEM PASSO PARA EXECUTAR` com o motivo e pare.
- **PROIBIDO** narrar passos intermediarios entre comandos, escrever explicacoes longas ou iniciar o proximo passo automaticamente. Responda **apenas** com o bloco compacto (inclua `NOTA:` para aviso operacional e `ACHADO:` apenas para bug paralelo fora do slice):

```text
STATUS: OK (<slug ou MOD_XX/M0X>)
ARQUIVOS: <lista curta de codigo + testes>
VALIDACAO: <comando exato> -> PASS (<qtd> testes)
SDD_STATE: <alvo> marcado [exec ok] / M0X [ok]
NOTA: <opcional — aviso operacional ou tipo de teste sem RED>
ACHADO: <opcional — ACH-<nn> bug paralelo fora do slice registrado no SDD_STATE>
```
