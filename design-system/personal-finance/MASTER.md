# Design System — Finanças

> Fonte da verdade em código: `src/presentation/theme/*.css` e `src/app/globals.css`.
> Este arquivo descreve as regras; se divergir do código, o código vence.
> Overrides por página ficam em `design-system/personal-finance/pages/[pagina].md`.

**Estilo:** minimalista, glassmorphism discreto, foco em dados.
**Dials:** Variance 2/10 · Motion 3/10 · Density 6/10.

---

## Princípios

1. Responder rápido: quanto pagar no mês, o que falta, o que já foi pago, % por categoria.
2. Uma ação primária por tela. Cadastro global via painel lateral (desktop) / bottom sheet (mobile), botão "+" e atalho **N**.
3. Status sempre por cor **e** texto/ícone (nunca só cor).
4. Glass apenas em superfícies de primeiro nível (cards, navegação, sheets, menus). Nada de glass dentro de glass.

---

## Cores

Tokens Tailwind v4 (`bg-*`, `text-*`, `border-*`). Tema escuro via classe `.dark` no `<html>`.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `background` | `#f3f5fa` | `#070b14` | Fundo da página |
| `foreground` | `#0f172a` | `#e8edf5` | Texto principal |
| `muted-foreground` | `#475569` | `#a3b0c2` | Texto secundário |
| `subtle-foreground` | `#5b6b80` | `#8190a5` | Legendas, placeholders |
| `surface` | `#ffffff` | `#0f1626` | Superfícies sólidas |
| `surface-muted` | `#eef2f8` | `white/5%` | Hover, trilhos, chips |
| `glass` | `white/62%` | `#111827/55%` | Cards |
| `glass-strong` | `white/86%` | `#0f1626/88%` | Sheets, menus, dialogs |
| `border` | `#0f172a/8%` | `white/7%` | Divisores |
| `input` | `#0f172a/14%` | `white/13%` | Borda de campos |
| `primary` | `#2563eb` | `#60a5fa` | Ação principal, foco |
| `success` | `#047857` | `#34d399` | Pago, receitas |
| `warning` | `#b45309` | `#fbbf24` | Vence hoje / em breve |
| `danger` | `#c81e1e` | `#f87171` | Atrasado, excluir |

- Cada status tem `-soft` (fundo translúcido) e `-solid` (preenchimento de controles).
- Categorias: cor escolhida pelo usuário; fallback `--color-category-1..8`.
- Contraste mínimo 4.5:1 para texto (validado em claro e escuro).

## Tipografia

- **Texto:** Fira Sans (400–700) — `font-sans`.
- **Valores monetários:** Fira Code com `tabular-nums` — utilitário `money` ou componente `<Money />`.
- Escala: título de página `text-2xl/1.75rem semibold`, total do mês `text-display` (2.5rem), corpo `text-sm`, legendas `text-xs`.
- Inputs com `text-base` no mobile (evita zoom no iOS).

## Superfícies e profundidade

| Utilitário | Efeito |
|---|---|
| `glass` | `bg-glass` + `blur(20px) saturate(170%)` + borda `glass-border` + `shadow-glass` |
| `glass-strong` | `bg-glass-strong` + `blur(28px)` + `shadow-float` |
| `shadow-elevated` | Itens ativos (segmented, nav ativa) |
| `shadow-primary` | Botão primário / FAB |

Fundo da página com 3 brilhos radiais fixos (`--color-glow-1..3`) em `body::before`.

**Raios:** controles `--radius-control` (0.75rem), cards `--radius-card` (1.25rem), sheets/dialogs `--radius-sheet` (1.5rem), chips `rounded-full`.

## Motion

- `animate-fade-up` (320ms) para entrada de cards; `animate-fade-in` (200ms) para conteúdo revelado.
- Transições de cor/sombra 200ms. Sem animações decorativas contínuas.
- `prefers-reduced-motion` zera animações e transições globalmente.

---

## Layout

- **Desktop (≥ lg):** sidebar glass flutuante `w-64` à esquerda; conteúdo `max-w-6xl` com `lg:pl-[17.5rem]`.
- **Mobile:** top bar glass (marca, avisos, tema, conta) + bottom nav glass com "+" central.
- Páginas não definem padding/offset próprios — o `AppShell` centraliza.
- Formulários e páginas de foco: `max-w-xl`; Avisos e Assistente: `max-w-3xl`.

## Componentes base (`src/presentation/components/ui`)

| Componente | Notas |
|---|---|
| `Button` | `primary`, `secondary`, `outline`, `ghost`, `subtle`, `danger`, `danger-ghost`, `success`, `link`; tamanhos `sm` 36px, `md` 40px, `lg` 48px; `isLoading` + `loadingText` |
| `Card` | `glass` (padrão), `solid`, `plain` |
| `Input` / `PasswordInput` | Altura 44px, label + `FieldMessage` com ícone e `role="alert"` |
| `Select` | Radix, conteúdo `glass-strong` |
| `SegmentedControl` | Filtros de tipo/aba, com contador opcional |
| `SwitchField` | Linha clicável inteira com ícone + descrição |
| `Dialog` / `SheetContent` | Sheet: bottom sheet no mobile, painel à direita no desktop |
| `Alert` | `danger`, `warning`, `success`, `info` |
| `EmptyState`, `PageHeader`, `Skeleton`, `ListPageSkeleton`, `FormPageSkeleton` | Estados vazios e carregamento |
| `Money`, `MonthSwitcher`, `MonthOverviewCard`, `CategorySpendingCard`, `AlertsStrip`, `AuthCard` | Específicos do domínio |

## Padrões de interação

- **Marcar como pago:** círculo de 24px dentro de alvo de 44px; atualização otimista + toast com **Desfazer**.
- **Ações de linha:** menu `⋮` (Editar, Marcar como paga, Excluir). Clicar na linha abre edição.
- **Exclusão:** sempre via Dialog com resumo do item; recorrentes oferecem "Excluir também as próximas".
- **Avisos:** badge na navegação (atrasadas + vencem hoje + próximos 3 dias), faixa no dashboard e página `/notifications` agrupada por urgência.
- **Toasts (sonner):** canto inferior direito; no mobile acima da bottom nav.

## Gráfico de categorias

Barra empilhada única + lista (nome, valor, "a pagar", %). Sem donut. Máximo 6 itens, restante agrupado em "Outras (n)".

---

## Proibido

- Emojis como ícones (usar Phosphor).
- Cores hardcoded (`neutral-*`, `slate-*`, `red-*`, `bg-white`, hex inline) — usar tokens.
- Remover `outline` de foco sem substituto visível.
- Status comunicado só por cor.
- Glass sobre glass, blur em listas longas.
- Alvos de toque menores que 44px no mobile.

## Checklist de entrega

- [ ] Funciona em claro e escuro
- [ ] Foco visível por teclado em todos os controles
- [ ] Estados: carregando (skeleton), vazio, erro, sucesso
- [ ] Valores com `<Money />`
- [ ] Testado em 375px, 768px e 1280px
