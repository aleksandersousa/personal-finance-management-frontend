<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Instruções para agentes

## Leitura e pesquisa de arquivos

- Sempre que for ler ou pesquisar qualquer arquivo do projeto, utilize o CodeGraph primeiro (ferramentas `codegraph_explore` / `codegraph_node` ou os comandos `codegraph explore` / `codegraph node`).
- Se o arquivo não for encontrado pelo CodeGraph, execute `codegraph index` na raiz do projeto para reconstruir o índice do zero e tente novamente.
- Somente se, mesmo após reconstruir o índice, o arquivo continuar não encontrado, pesquise e leia o arquivo normalmente.

## Qualquer alteração

Esta regra vale para qualquer alteração neste repositório: código, teste, configuração, documentação e diretrizes.

- Atualizar `main` e criar a branch vêm antes do plano. Escrever o arquivo do plano é a etapa de planejamento.
- O plano fica em `docs/superpowers/plans/` deste repositório. Entre em plan mode (`/plan`) e use a skill `writing-plans` do Superpowers. Pare até o usuário aprovar. Fora da branch e desse arquivo, nada é editado enquanto o plano não for aprovado.
- O plano inclui a estratégia produzida pelo agente `qa` (skill `qa-strategy`). Sem essa estratégia, o plano não está pronto para aprovação.
- Durante a alteração, siga todas as diretrizes deste repositório: este `AGENTS.md`, `docs/testing-guidelines.md` e as skills citadas nesses arquivos. Uma diretriz não dispensa as outras.
- Se a mudança também tocar a API, siga o `AGENTS.md` e o `docs/testing-guidelines.md` de lá. Cada repositório tem o próprio plano, a própria branch e o próprio PR.

## Fluxo

Siga esta ordem em qualquer alteração. Uma etapa só começa quando a anterior terminou.

1. Atualize `main` e crie a branch com a skill `git-flow`.
2. Escreva o plano e pare até o usuário aprovar. O plano inclui a estratégia do agente `qa`.
3. Se a alteração mexe em código de produção ou de teste, implemente com a skill `test-driven-development` do plugin Superpowers.
4. Rode a verificação da seção Testes.
5. Peça code review com a skill `requesting-code-review` do Superpowers.
6. Faça os commits e abra o PR para `main` com a skill `git-flow`.

Se o usuário pedir explicitamente para pular uma etapa, pule só essa etapa. Sem esse pedido, o fluxo inteiro e as demais diretrizes continuam obrigatórios.

## TDD

Código de produção e de teste segue a skill `test-driven-development` do Superpowers: teste que falha, falha observada, código mínimo, suíte verde. Código de produção escrito antes do teste que falha é apagado e refeito a partir do teste.

Documentação, configuração e diretrizes seguem o plano e as demais regras. Elas não começam por um teste que falha.

## QA

A estratégia de testes é do agente `qa`, não de quem implementa. Dispare esse agente durante o plano. Ele não implementa a feature.

## Testes

- Unidade: `pnpm test`. Arquivos em `tests/**/*.spec.*`, fora de `tests/e2e/`.
- Cobertura alvo: 90% de statements, branches, functions e lines. O Jest só falha nesse piso com `ENFORCE_COVERAGE=1`. Sem essa variável, `pnpm test:ci` é o bypass e uma saída 0 não prova 90%. Não baixe o piso. Não ligue `ENFORCE_COVERAGE` enquanto a suíte global estiver abaixo de 90%.
- Todo fluxo de usuário novo ou alterado tem teste e2e em Playwright, em `tests/e2e/**/*.spec.ts`. Siga a skill `playwright-e2e`. Comando: `pnpm test:e2e`. A aplicação de desenvolvimento sobe em `http://localhost:3001`.
- Antes do PR: `pnpm test --coverage`, `pnpm type-check` e os testes Playwright dos fluxos tocados.
- Texto de produto visível ao usuário fica em pt-BR.

## Code review

Depois da implementação e antes do PR, use a skill `requesting-code-review` do Superpowers, com um subagente que não viu a sessão de implementação. Achado critical ou important bloqueia o PR até ser corrigido.

## Git

- Não commite em `main`.
- A branch sai de `origin/main` atualizada. Nome: `<tipo>/<assunto-em-kebab>`. O tipo é o mesmo do commit: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`, `build`, `revert`.
- Commit no formato Conventional Commits. Assunto e cada linha do corpo com no máximo 100 caracteres. O commitlint rejeita o resto. Não use `--no-verify`.
- O pre-commit roda lint-staged com Biome e pode reescrever arquivos staged. Inclua essa reescrita no commit.
- O PR aponta para `main`. Título no mesmo formato do commit. Corpo com `## Summary` e `## Test plan`.
- Mudança nos dois repositórios: um PR em cada um, com o link do outro no summary. Se o frontend depende de campo novo da API, o PR da API mergeia primeiro.
- Worktree do Superpowers, se for usada, continua saindo de `origin/main` atualizada, com o nome de branch acima. A entrega é o PR para `main`.
