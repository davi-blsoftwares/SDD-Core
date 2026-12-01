---
name: sdd-prd
description: Criacao enxuta de PRD (Product Requirements Document) executavel por IA com Grilling de premissas/trade-offs, historias dimensionadas (US-01..US-0N) e criterios de aceite verificaveis (SE..ENTAO) para Antigravity Orchestrator, Claude Code e Codex. Use como fase opcional de produto antes de sdd-app ou sdd-plan quando o escopo ainda estiver em aberto.
---

# SDD PRD

Cria um PRD enxuto e executavel por IA (`docs/sdd/PRD.md` para produto novo ou `docs/sdd/changes/<slug>/PRD.md` para feature estrategica, max. 150 linhas), alinhando problema, escopo, *edge cases* e criterios verificaveis antes de travar contratos tecnicos.

## Fluxo Orchestrator (Neon Planejador + Hydrogen Executor)
- **Planejador (Neon):** Leia **apenas** os arquivos referenciados com `@` (e `docs/sdd/CONSTITUTION.md` ou `APP_MAP.md`, se existirem — zero varredura global). Conduza o *Grilling* e entregue o `PRD.md` + atualizacao do `SDD_STATE.md` (max. 35 linhas) prontos para gravacao.
- **Executor (Hydrogen):** Grave apenas o `PRD.md` alvo e o `SDD_STATE.md` no disco.

## Passo 0: Grilling Estruturado (Quando Houver Premissas Abertas)
- Se o pedido vier vago ou com decisoes de produto em aberto, faca no maximo **5 perguntas curtas e numeradas** desafiando:
  1. Problema real e persona principal.
  2. Escopo v1 vs. o que fica **explicitamente fora**.
  3. *Edge cases* criticos, falhas e permissoes.
  4. Trade-offs do dominio (SaaS, Desktop/CAD, B2B, Mobile, AI/ML).
  5. Metrica ou criterio objetivo de sucesso.
- **Decisao Humana no Centro:** Proibido inventar regras de negocio, prioridades ou metricas. Se algo ficar em aberto, marque explicitamente `[DECISAO HUMANA PENDENTE]`.

## Estrutura Obrigatoria (`PRD.md`, max. 150 linhas)
1. **Problema, Persona & Dominio (max. 8 linhas):** Dor real, publico-alvo, objetivo mensuravel e contexto de dominio.
2. **Escopo v1 vs. Nao-Objetivos (`Out of Scope`):** Lista objetiva do que entra e do que **nao entra** na entrega.
3. **Historias Executaveis & Criterios de Aceite (`US-01..US-0N`):** Dimensionadas para 1 modulo/sessao focada, cada uma com criterios verificaveis `SE <acao/condicao> ENTAO <resultado observavel>`.
4. **Fluxos Criticos & Edge Cases:** Fluxo principal (`A -> B -> C`) + falhas, permissoes, limites e estados vazios/erro.
5. **Decisoes & Trade-offs Registrados:** Tabela `Decisao | Escolha | Alternativa Descartada | Motivo`.
6. **Restricoes & Handoff:** Requisitos nao-funcionais reais (offline/online, seguranca/LGPD, plataformas) + `Proximo Passo` (`sdd-app` para produto novo ou `sdd-plan <slug>` para feature).

## Atualizacao do `SDD_STATE.md` (max. 35 linhas)
- Registre `PRD: [prd ok]` (ou `- CHG (<slug>): [prd ok]`) e aponte `Proximo Passo: sdd-app` ou `sdd-plan <slug>`.

## REGRA CRITICA DE PARADA
- Apos gravar o `PRD.md` e o `SDD_STATE.md`, **PARE IMEDIATAMENTE**.
- **PROIBIDO** gerar `APP_MAP.md`, `SPEC.md`, contratos de codigo ou testes antes da aprovacao humana do PRD.
