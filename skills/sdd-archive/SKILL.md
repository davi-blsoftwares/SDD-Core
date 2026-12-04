---
name: sdd-archive
description: Arquiva change ou modulo SDD concluido via CLI `sdd archive` (indice, APP_MAP, arquivo frio e SDD_STATE.md). Use quando o usuario pedir para arquivar uma SPEC ou modulo concluido.
---

# SDD Archive

Arquivar e trabalho mecanico: quem faz e o CLI `sdd`, nao o modelo. O modelo so verifica pendencias e escreve o resumo.

## Pre-Condicao
- O alvo (`<slug>` ou `MOD_XX`) deve estar `[exec ok]` ou `[review ok]` no `SDD_STATE.md`. Se nao estiver, **PARE** e informe o bloqueio em 2 linhas.
- **Pendencias manuais:** se a SPEC §5 tem verificacao manual ainda nao feita, registre cada uma em `## Pendencias Manuais` (`- PM-<nn> | <slug> | <roteiro curto> | [aberta]`) **antes** de arquivar. O CLI detecta as abertas e grava `[arquivado-com-pendencia]`.

## Execucao
1. Escreva o resumo (1 a 3 linhas: contratos principais alterados/adicionados) e rode:
   ```
   sdd archive <slug|MOD_XX> --summary "<resumo>" [--next "<proximo passo>"]
   ```
   Use `--dry-run` para conferir antes. `--next` so se o proximo passo nao for obvio (o CLI propoe o proximo `MOD_XX [pendente]`).
2. Responda **apenas** com a saida do CLI (bloco `ARCHIVED / DESTINO / INDEX / APP_MAP / SDD_STATE / PENDENCIAS`) e **PARE**.

## Se `sdd` nao estiver no PATH
Instale (`npm i -g github:davi-blsoftwares/SDD-Core` ou `npm link` na pasta do repo). Se nao for possivel, faca manualmente, nesta ordem:
1. Anexe 1 a 3 linhas em `docs/sdd/SPECS_INDEX.md` (data, alvo, contratos, caminho do arquivo frio).
2. Modulo: marque `[concluido]` na tabela de `docs/sdd/APP_MAP.md`.
3. Mova `docs/sdd/changes/<slug>/` para `docs/sdd/archive/<YYYY-MM-DD>-<slug>/` (ou `MOD_XX.spec.md` para `docs/sdd/archive/`). Nunca mova `CONSTITUTION.md`.
4. `SDD_STATE.md` (max. 35 linhas, sem contar PM/ACH abertas): tire o alvo de `Ativos`, anexe a `Concluidos` (ultimos 10) e atualize `Proximo Passo`. Preserve PM/ACH abertas.
