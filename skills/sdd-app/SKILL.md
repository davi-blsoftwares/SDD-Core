---
name: sdd-app
description: Especificacao enxuta e modular de um aplicativo inteiro (APP_MAP.md) com arquitetura, Shared Kernel, tabela de modulos e roadmap sequencial para Antigravity Orchestrator e Claude Code. Use quando o usuario pedir para planejar um aplicativo novo, sistema completo ou gerar APP_MAP.md.
---

# SDD App

Projeta o mapa arquitetural ultra-enxuto de um aplicativo modular (`docs/sdd/APP_MAP.md`, max. 160 linhas) e inicializa o `SDD_STATE.md` (max. 35 linhas) com foco em economia de tokens e zero prosa redundante.

## Fluxo Orchestrator (Neon Planejador + Hydrogen Executor)
- **Planejador (Neon):** Leia apenas os arquivos explicitamente referenciados com `@` (zero varredura global). Defina o `APP_MAP.md` e o `SDD_STATE.md` completos e prontos para gravacao.
- **Executor (Hydrogen):** Grave `docs/sdd/APP_MAP.md` e `SDD_STATE.md` no disco exatamente como especificados.

## Passo 0: Entrevista Rapida (Quando o Escopo Vier Incompleto)
- Se `docs/sdd/PRD.md` for fornecido via `@`, pule a entrevista e derive modulos e criterios diretamente das `US-01..US-0N` e regras `SE ... ENTAO` do PRD.
- Se o usuario informar apenas o nome ou uma ideia vaga, NAO gere o `APP_MAP.md` ainda.
- Faca no maximo 5 perguntas curtas e numeradas sobre: (1) Entradas/Saidas principais, (2) Regras de negocio criticas, (3) Modulos obrigatorios na v1, (4) O que fica fora da v1 e (5) Stack e alvos de compilacao (ex.: `net10.0-windows`, multi-target `net48;net10.0-windows`, TypeScript/Node.js, banco).
- Assim que respondido (ou se o escopo ja veio completo), gere e grave os artefatos imediatamente.

## Estrutura Obrigatoria (`docs/sdd/APP_MAP.md`, max. 160 linhas)
1. **Visao & Stack (max. 10 linhas):** Objetivo em 1 frase, plataformas, linguagens/TFMs exatos, persistencia e fora de escopo v1. *(Opcional: se o projeto possuir `docs/sdd/CONSTITUTION.md` <= 30 linhas com invariantes imutaveis de stack, seguranca, erros ou libs proibidas, referencie-o sem duplicar regras).*
2. **Arquitetura & Shared Kernel:** Camadas Clean Architecture (`Domain` <- `Application` <- `Infrastructure/Presentation`), tipos base, IDs, eventos e interfaces comuns em assinaturas reais.
3. **Tabela de Modulos (`MOD_01..MOD_XX`):** `Ordem | ID | Modulo | Responsabilidade Unica | Depende de | Expoe | Status` (iniciando todos com `[pendente]`).
4. **Modelo de Dados Global:** Entidades principais, PK/FK e indices criticos em schema enxuto.
5. **Roadmap Sequencial:**
   - **Fase 0:** Setup da solucao/repositorio e Shared Kernel (Context Slice pronto para `sdd-exec`).
   - **Fases 1..N:** Ciclo por modulo (`sdd-plan MOD_XX -> sdd-exec -> sdd-review -> sdd-archive`).
   - **Integracao Final:** Composicao de DI/rotas/menus no host + smoke test E2E.
6. **Criterios de Aceite v1:** Lista verificavel de conclusao do MVP.

## Inicializacao do `SDD_STATE.md` (max. 35 linhas)
```markdown
# SDD_STATE: <Projeto> | Stack: <Stack> | APP_MAP: [ok]
## Ativos
- MOD_01 (<Nome>): [pendente]
- MOD_02 (<Nome>): [pendente]
## Concluidos (ultimos 10)
- (nenhum)
## Proximo Passo
- sdd-plan MOD_01
```

## REGRA CRITICA DE PARADA
- Apos gravar `docs/sdd/APP_MAP.md` e `SDD_STATE.md`, **PARE IMEDIATAMENTE**.
- **PROIBIDO** criar codigo de producao, testes, iniciar `sdd-plan` ou executar comandos de build nesta etapa.
