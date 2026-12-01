# SDD — Spec-Driven Development para Antigravity Orchestrator & Claude Code

> **5 skills cirurgicas. Fluxo unificado Neon (Planejador) + Hydrogen (Executor) + Claude Code.**
> Motor ultra-enxuto de **Spec-Driven Development (SDD)** com **contratos tipados**, **Context Slices fechados**, **TDD estrito**, **auditoria somente-leitura** e **Clean Architecture** sem desperdicio de tokens.

---

## Arquitetura do Fluxo Unificado

O ecossistema separa **raciocinio arquitetural** de **execucao mecanica** para maximizar qualidade e reduzir consumo de tokens:

1. **Antigravity Orchestrator (`Settings > Models > Orchestrator Settings`):**
   - **Planejador:** `Gemini 4 Neon` (`Medium` para changes/features; `High` para apps/modulos complexos) — le apenas arquivos `@` e produz SPECs/contratos fechados.
   - **Executor:** `Gemini 4 Hydrogen` (`Low`) — grava artefatos, implementa TDD no Context Slice, roda testes e faz operacoes de arquivo/Git.
2. **Claude Code (Sincronizacao Automatica):**
   - Compartilha exatamente as mesmas 5 skills via **Junction** no Windows 11, sem duplicacao de arquivos.

---

## Instalacao no Windows 11 (PowerShell 7)

```powershell
git clone https://github.com/davi-blsoftwares/SDD-Core.git
cd SDD-Core
pwsh -File .\install.ps1
```

O script [install.ps1](install.ps1) executa automaticamente:
- Copia `skills/sdd-*` para `%USERPROFILE%\.gemini\config\skills` (sobrescrevendo versoes antigas).
- Cria uma **Junction** em `%USERPROFILE%\.claude\skills` apontando para `%USERPROFILE%\.gemini\config\skills`.
- Se `%USERPROFILE%\.claude\skills` ja existir como pasta fisica, faz backup automatico em `skills.bak_YYYYMMDD_HHMMSS` antes de criar a Junction.

---

## Matriz das 5 Skills (Antigravity & Claude Code)

| Skill | Papel | Artefato / Acao | Antigravity Orchestrator | Claude Code |
| :--- | :--- | :--- | :--- | :--- |
| **`sdd-app`** | Mapa macro, Shared Kernel, modulos e roadmap | `docs/sdd/APP_MAP.md` (<= 160 linhas) + `SDD_STATE.md` | Neon (`High`) planeja -> Hydrogen (`Low`) grava e **para** | `/sdd-app` (Opus/Sonnet) |
| **`sdd-plan`** | Delta Specs, modulos (`MOD_XX`), `[DB-DELTA]`, `[LEGACY-SOURCE]` e Context Slices | `docs/sdd/changes/<slug>/SPEC.md` (<= 120) ou `MOD_XX.spec.md` (<= 150) | Neon (`Medium`/`High`) planeja -> Hydrogen (`Low`) grava e **para** | `/sdd-plan` (Sonnet/Opus) |
| **`sdd-exec`** | Implementacao TDD estrita no Context Slice + build/teste (max. 2 ciclos) | Codigo + Testes + `SDD_STATE.md` (`[exec ok]`) | Hydrogen (`Low`) executa silenciosamente e **para** | `/sdd-exec` (Sonnet) |
| **`sdd-review`** | Auditoria somente-leitura (contratos, TDD vs `SE..ENTAO`, Clean Arch) | `SDD_STATE.md` (`[review ok]`/`[review fix]`) + veredito compacto | Neon (`Medium`) audita -> Hydrogen (`Low`) atualiza estado e **para** | `/sdd-review` (Sonnet) |
| **`sdd-archive`** | Resumo em `SPECS_INDEX.md`, move para `docs/sdd/archive/` e limpa estado | `SPECS_INDEX.md` + `APP_MAP.md` + `SDD_STATE.md` (<= 35 linhas) | Hydrogen (`Low`) arquiva e **para** | `/sdd-archive` (Haiku/Sonnet) |

---

## Fluxo Completo

```text
1. App (opcional) : sdd-app     -> docs/sdd/APP_MAP.md + SDD_STATE.md   [PARADA]
2. Planejar       : sdd-plan    -> SPEC.md ou MOD_XX.spec.md            [PARADA]
3. Executar (TDD) : sdd-exec    -> Testes RED->GREEN + [exec ok]        [PARADA]
4. Auditar        : sdd-review  -> Somente-leitura + [review ok|fix]    [PARADA]
5. Arquivar       : sdd-archive -> SPECS_INDEX.md + docs/sdd/archive/   [PARADA]
```

> Cada skill termina em uma **Regra Critica de Parada**: nenhuma etapa dispara a proxima automaticamente, garantindo controle humano e consumo previsivel de tokens.

---

## Documentacao Completa

- **[Manual Tecnico SDD (Markdown)](docs/MANUAL_SDD.md)** — Configuracao do Antigravity Orchestrator, guia de cenarios praticos (app simples/medio/complexo, modulo, feature, bugfix, acoes diretas), integracao/comparativo com o plugin **EGM** e estrutura de pastas.
