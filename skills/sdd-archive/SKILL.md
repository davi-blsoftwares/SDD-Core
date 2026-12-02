---
name: sdd-archive
description: Arquivamento enxuto de changes e modulos SDD concluidos, consolidando resumo em docs/sdd/SPECS_INDEX.md, marcando APP_MAP.md, movendo artefatos para docs/sdd/archive/ e compactando SDD_STATE.md. Use quando o usuario pedir para arquivar uma SPEC ou modulo concluido.
---

# SDD Archive

Consolida o historico permanente de uma change (`docs/sdd/changes/<slug>/`) ou modulo (`docs/sdd/MOD_XX.spec.md`) concluido, move os artefatos para arquivo frio e enxuga o `SDD_STATE.md`.

## Pre-Condicao Obrigatoria
- Verifique no `SDD_STATE.md` se o alvo esta marcado como **`[exec ok]`** ou **`[review ok]`**.
- Se NAO estiver (ex.: `[spec]`, `[pendente]` ou `[review fix]`), **PARE** e informe o bloqueio em 2 linhas sem mover nenhum arquivo.

## Fluxo de Arquivamento
1. **Indice Permanente (`docs/sdd/SPECS_INDEX.md`):**
   - Crie (se nao existir) ou anexe um resumo objetivo de **1 a 3 linhas** com data, ID/slug, contratos principais alterados/adicionados e caminho no arquivo frio.
   - *(Se o projeto mantiver `ARCHITECTURE.md`, aplique tambem o delta de assinaturas publicas e `[DB-DELTA]` vigentes).*
2. **Atualizacao do `APP_MAP.md` (Se Modulo):**
   - Marque o modulo correspondente como `[concluido]` na tabela de modulos de `docs/sdd/APP_MAP.md`.
3. **Arquivo Frio (`docs/sdd/archive/`):**
   - **Change:** mova a pasta `docs/sdd/changes/<slug>/` para `docs/sdd/archive/<YYYY-MM-DD>-<slug>/`.
   - **Modulo:** mova `docs/sdd/MOD_XX.spec.md` para `docs/sdd/archive/MOD_XX.spec.md`.
   - *(Nota: `docs/sdd/CONSTITUTION.md` e permanente e nunca deve ser movido para `docs/sdd/archive/`).*
4. **Compactacao do `SDD_STATE.md` (max. 35 linhas):**
   - Remova apenas o item arquivado da secao `Ativos` (preservando intactas eventuais outras frentes paralelas ativas), adicione-o em `Concluidos` (mantendo no maximo os **ultimos 10 concluidos**) e atualize `Proximo Passo`.

## Relatorio Compacto & Parada
- Apos concluir as operacoes no disco, responda apenas com o bloco abaixo e **PARE**:

```text
ARCHIVED: <slug ou MOD_XX>
DESTINO: docs/sdd/archive/<caminho>
INDEX: docs/sdd/SPECS_INDEX.md atualizado
APP_MAP: <MOD_XX marcado [concluido] | N/A>
SDD_STATE: limpo (<= 35 linhas) | Proximo: <proximo passo>
```
