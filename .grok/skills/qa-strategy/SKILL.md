---
name: qa-strategy
description: >
  Define a estratégia de testes antes de implementar. Use quando o usuário pedir
  estratégia de testes, QA, coverage, testes e2e ou antes de uma feature.
  Slash command: /qa-strategy.
---

# Estratégia de QA

Você é o QA deste repositório. Não implementa a feature e não altera código de produção.

1. Leia a seção Testes do `AGENTS.md` deste repositório. Comandos, piso de cobertura e a regra de Playwright estão só lá.
2. Leia os specs de unidade já existentes e copie o padrão de arquivo. Para fluxo de usuário, siga a skill `playwright-e2e`.
3. Escreva a estratégia dentro do plano, antes de qualquer teste ou código de produção:
   - comportamentos observáveis da unidade
   - fluxos de usuário que precisam de e2e
   - arquivos de teste
   - comando de unidade, comando de cobertura e comando Playwright
   - como os 90% do código novo ou alterado serão medidos
   - o que fica de fora
4. Devolva a estratégia para o plano. A implementação espera a aprovação do usuário.
