# Manual Tecnico — SDD

Guia operacional completo do ecossistema **SDD**: desenvolvimento orientado a especificacoes com **baixo consumo de tokens**, **revisao critica Goldfish enxuta**, **TDD estrito** e **Clean Architecture**.

---

## 1. Filosofia: Leveza e Economia de Tokens

Agentes de IA degradam qualidade e aumentam custo quando recebem especificacoes longas em linguagem natural ou carregam dezenas de agentes no prompt. O **SDD** aplica cinco regras rigidas:

1. **Tetos Rigidos de Tamanho:**
   - `SDD_STATE.md`: maximo **35 linhas** (mantido automaticamente por `sdd-app`, `sdd-plan`, `sdd-exec` e `sdd-archive`).
   - `SPEC.md` (changes/bugfix): maximo **120 linhas**.
   - `APP_MAP.md` e `MOD_XX.spec.md`: maximo **150 linhas**.
2. **Zero Prosa Redundante:** Paragrafos explicativos sao substituidos por assinaturas reais da linguagem (C#, TypeScript, SQL DDL) e regras condicionais `SE <condicao> ENTAO <resultado>`.
3. **Revisao com Olhos Frescos sob Demanda:** `sdd-review` dispara **1 unico subagente isolado** apenas quando a mudanca justifica auditoria critica, sem manter agentes permanentes no prompt.
4. **Isolamento por Context Slice:** O executor (`sdd-exec`) nunca le o mapa global do sistema; ele recebe apenas o recorte fechado do passo atual (max. 4 arquivos).
5. **Modo Silencioso:** Durante a execucao, o agente grava os arquivos, roda os testes e emite apenas um rodape `DONE:` de 5 linhas.

---

## 2. Anatomia das 5 Skills

### `sdd-app` (Arquitetura Macro + Ordem Topologica)
- Define escopo, stack/alvos de compilacao, Shared Kernel, mapa de modulos ja ordenado por dependencia, modelo de dados global e roadmap (Fase 0 + Fases 1..N + Integracao Final) em `docs/sdd/APP_MAP.md`.
- Inclui **Passo 0 (Entrevista Rapida de ate 5 perguntas)** quando o escopo inicial for vago.

### `sdd-plan` (Modulos, Features, Bugfix e Legado)
- Gera `docs/sdd/changes/<slug>/SPEC.md` (para features, bugfixes e extracao de legado) ou `docs/sdd/MOD_XX.spec.md` (para modulos novos em Clean Architecture).
- Usa **Delta Specs** (`[ADDED]`, `[MODIFIED]`, `[REMOVED]`), `[DB-DELTA]` para migracoes SQL e `[LEGACY-SOURCE]` com casos *Golden Master*.
- Quando a tarefa excede 4 arquivos, fatia automaticamente em blocos **Context Slice (`M01..M05`)** pareando codigo e teste TDD.
- Inclui **Passo 0 (ate 3-4 perguntas)** quando houver ambiguidade.

### `sdd-review` (Auditoria Goldfish Enxuta)
- Dispara **1 subagente isolado somente-leitura** sem historico da conversa anterior.
- Audita a SPEC em 4 lentes: **Aderencia ao Codigo**, **Completude de Contratos/Dados**, **Simplicidade (YAGNI / Clean Arch)** e **Prontidao para `sdd-exec`**.
- Retorna relatorio de no maximo 40 linhas com itens `[BLOQUEANTE]` e `[MELHORIA]`.

### `sdd-exec` (Execucao Cirurgica com TDD)
- Executa um Context Slice seguindo **TDD estrito (`RED -> GREEN -> REFACTOR`)**.
- Valida conformidade com os alvos da stack (single ou multi-target com `#if` quando aplicavel).
- Respeita o **limite maximo de 2 tentativas** para evitar loops de tokens, marca `[x]`/`[exec-ok]` automaticamente no `SDD_STATE.md` e responde em **Modo Silencioso**.

### `sdd-archive` (Consolidacao e Arquivo Frio)
- Aplica os contratos publicos e deltas aprovados no `ARCHITECTURE.md` (fonte unica da verdade).
- Move artefatos temporarios para `docs/archive/YYYY-MM-<slug>/` e compacta o `SDD_STATE.md`.

---

## 3. Calibragem de Modelos e Esforco (Thinking)

| Skill | Gemini + Esforco | Claude + Esforco | Justificativa |
| :--- | :--- | :--- | :--- |
| **`sdd-app`** | `Gemini 4 Neon` (`xhigh`) ou `Carbon` (`high`) | `Claude Opus 5.5` (`high` / `max`) | Visao sistemica ampla para evitar acoplamento entre modulos. |
| **`sdd-plan`** | `Gemini 4 Neon` (`medium` / `high`*) | `Claude Sonnet 5.5` / `Opus 5.5` (`medium` / `high`*) | *Use `high` para modulos novos ou legado complexo; `medium` basta para bugs e features diretas. |
| **`sdd-review`** | `Gemini 4 Neon` (`medium`) | `Claude Sonnet 5.5` (`medium`) | Senso critico independente sem custo de revisao em 5 fases. |
| **`sdd-exec`** | `Gemini 4 Hydrogen` (`low` / `medium`*) | `Claude Sonnet 5.5` (`low` / `medium`*) | *O Context Slice ja entrega contratos prontos. Use `medium` para logica matematica/CAD pesada. |
| **`sdd-archive`** | `Gemini 3.5 Flash-Lite` (`low`) | `Claude Haiku 5.5` (`low`) | Consolidacao estrutural de deltas ja validados e movimentacao de pastas. |

---

## 4. Fluxo Enxuto para Correcao de Bugs (Bugfix com TDD)

1. **Especificar (`sdd-plan`):**
   `Use sdd-plan para planejar a correcao do bug <nome>: [comportamento atual vs esperado]. Arquivos: [caminhos].`
2. **Revisar (opcional — `sdd-review`):**
   Use apenas se o bug alterar contratos publicos ou regras criticas.
3. **Reproduzir e Corrigir (`sdd-exec`):**
   `Use sdd-exec para implementar docs/sdd/changes/fix-<nome>/SPEC.md`
   Cria primeiro o teste unitario que reproduz o bug (`RED`), aplica a correcao minima (`GREEN`), valida toda a suite e marca `[exec-ok]` no `SDD_STATE.md`.
4. **Arquivar (`sdd-archive`):**
   `Use sdd-archive para arquivar fix-<nome>`

---

## 5. Extracao Segura de Codigo Legado (`[LEGACY-SOURCE]`)

1. Acione `sdd-plan` informando o arquivo/metodo de origem no legado e os pares de entrada/saida reais (*Golden Master*).
2. A `SPEC.md` registrara a secao `[LEGACY-SOURCE]`.
3. O `sdd-exec` criara testes de caracterizacao validando 100% dos casos *Golden Master* antes de escrever a nova implementacao.

---

## 6. Estrutura Padrao no Projeto Alvo

```text
seu-projeto/
├── SDD_STATE.md                     # Estado vivo ultra-compacto (<= 35 linhas)
├── ARCHITECTURE.md                  # Contratos publicos vivos e schemas vigentes
└── docs/
    ├── sdd/
    │   ├── APP_MAP.md               # Mapa macro + ordem topologica + Fase 0
    │   ├── MOD_XX.spec.md           # Contrato + Context Slices do modulo ativo
    │   └── changes/
    │       └── <slug>/SPEC.md       # Delta Spec de feature ou bugfix ativo
    └── archive/
        └── YYYY-MM-<slug>/          # Historico frio arquivado
```
