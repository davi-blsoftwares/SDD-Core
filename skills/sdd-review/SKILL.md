---
name: sdd-review
description: Auditoria somente-leitura de conformidade SDD entre SPEC/M0X, codigo implementado, testes TDD, DB-DELTA e fronteiras Clean Architecture para Antigravity Orchestrator e Claude Code. Use apos o sdd-exec (ou antes dele em SPECs criticas) para validar contratos sem editar codigo.
---

# SDD Review

Executa uma auditoria **estritamente somente-leitura** sobre a entrega de um passo SDD, verificando fidelidade aos contratos, cobertura TDD e fronteiras arquiteturais.

## Escopo de Leitura Restrito (Somente Leitura)
- Leia **apenas**:
  1. A saida de `sdd status` (resumo do estado; abra o `SDD_STATE.md` inteiro so para conferir ou registrar PM/ACH) e `docs/sdd/CONSTITUTION.md` (se existir). Sem o CLI `sdd`, leia o `SDD_STATE.md`.
  2. A `SPEC.md` (ou bloco `M0X` de `MOD_XX.spec.md`)
  3. Os arquivos listados no `Context Slice` (ou `git diff` restrito a eles / `git diff main...HEAD` em revisao consolidada pre-PR)
- **PROIBIDO** editar codigo de producao ou testes nesta etapa. O unico arquivo que pode ser gravado e o `SDD_STATE.md`.

## Checklist de Auditoria
1. **Contratos & Deltas:** Todas as assinaturas `[ADDED]`, `[MODIFIED]` (`Antes -> Depois`) e `[REMOVED]` foram implementadas exatamente como especificadas, sem codigo extra fora do slice?
2. **Asserts TDD vs. `SE ... ENTAO`:** Cada regra condicional `SE <condicao> ENTAO <acao/erro>` possui um `Assert` verificavel no teste unitario correspondente?
3. **`[LEGACY-SOURCE]` & `[DB-DELTA]`:** Todos os casos *Golden Master* estao cobertos e o DDL/queries batem exatamente com o `[DB-DELTA]`?
4. **Fronteiras Clean Architecture & Constitution:** A direcao de dependencia (`Domain` <- `Application` <- `Infrastructure/Presentation`), os alvos da stack e as invariantes de `CONSTITUTION.md` (se existir) foram respeitados?
5. **Scope Creep (`git diff --name-only`):** Algum arquivo fora da lista do `Context Slice` da SPEC foi alterado? Se sim, classifique como `[CRITICO] Scope Creep`.
6. **Achados & Premissas:** a secao `Achados` da SPEC (§1) bate com o que o diff fez (a acao original nao contradiz a evidencia)? Achados que sao bug separado estao em `## Achados a Investigar` do `SDD_STATE.md`?
7. **Gates da CONSTITUTION:** os builds e suites que a `CONSTITUTION.md` exige para os arquivos tocados foram rodados e passaram (alem das falhas pre-existentes listadas)? Voce pode executar os comandos de validacao da SPEC §5 e dos gates (nao alteram codigo) para conferir.
8. **Pendencias manuais:** toda verificacao manual da SPEC §5 esta registrada em `## Pendencias Manuais` (`PM-<nn>`)? Se faltar, registre.
9. **Tetos & secoes:** rode `sdd validate`; qualquer `ERRO` (teto de linhas ou secao §1..§5 ausente) e `[CRITICO]`.

## Atualizacao do `SDD_STATE.md` & Veredito Compacto
- Marque com `sdd mark <alvo> review ok` (aprovado) ou `sdd mark <alvo> review fix` (bloqueado); o CLI ajusta o `Proximo Passo`. Registre PM/ACH novos em `## Pendencias Manuais` / `## Achados a Investigar` do `SDD_STATE.md`. Sem o CLI, edite a linha do alvo e o `Proximo Passo` a mao. O `SDD_STATE.md` continua sendo o unico arquivo gravavel.
- Emita somente o veredito compacto abaixo (max. 30 linhas) e **PARE IMEDIATAMENTE**:

```text
VEREDITO: APROVADO | BLOQUEADO (<slug ou MOD_XX/M0X>)
[CRITICO] <arquivo/secao> -> <desvio objetivo> -> <acao corretiva>
[MENOR] <arquivo/secao> -> <observacao opcional>
SDD_STATE: <alvo> marcado [review ok] | [review fix]
```
*(Se nao houver achados, omita `[CRITICO]`/`[MENOR]` e mantenha apenas `VEREDITO: APROVADO` + `SDD_STATE`).*
