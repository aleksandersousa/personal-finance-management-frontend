---
name: playwright-e2e
description: >
  Escreve testes e2e com Playwright para fluxos do frontend. Use ao planejar ou
  implementar um fluxo de usuário, tela ou jornada. Slash command: /playwright-e2e.
---

# Playwright e2e

Cada fluxo de usuário novo ou alterado ganha um teste Playwright. O comando e o piso de cobertura estão na seção Testes do `AGENTS.md`.

1. Coloque os specs em `tests/e2e/`. Um arquivo por fluxo, nomeado pelo que o usuário faz (`login.spec.ts`, `add-entry.spec.ts`). O comando é `yarn test:e2e`.
2. Cubra o fluxo inteiro: estado vazio, caminho feliz, erro visível e o destino da navegação. Texto assertado é o texto pt-BR da tela.
3. O teste dirige a aplicação como o usuário: abre a página, clica, preenche, espera a URL ou o texto. Não chame o use case por dentro.
4. Rode o spec do fluxo antes de encerrar. Se o browser não estiver instalado, rode `yarn playwright install chromium` e reporte o comando.
