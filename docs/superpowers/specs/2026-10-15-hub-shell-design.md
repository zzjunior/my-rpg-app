# Spec: Hub pós-login (casca imersiva do app)

> **Status:** Aprovado em conversa, aguardando revisão da spec escrita
> **Data:** 2026-10-15
> **Branch:** `feature/hub-shell` (a partir de `main`, já com credenciais de IA mergeadas)
> **Relacionado a:** [design-system.md](../../design-system.md), [context-plan-app.md](../../context-plan-app.md), [status-sessao.md](../../status-sessao.md)

## 1. Contexto e objetivo

O usuário quer um painel com ótima UX em mobile e desktop e "imersão total em RPG". O trabalho foi decomposto em três subprojetos, feitos em sequência, cada um com seu próprio ciclo spec → plano → implementação:

1. **Hub pós-login (esta spec)**: a casca do app (navegação, layout, tema, ambientação) que todas as próximas features vão usar.
2. Painel do Mestre dentro da sala (VTT).
3. Tela de jogo do jogador dentro da sala.

Os subprojetos 2 e 3 dependem de dados que ainda não existem (fichas, campanhas, salas via socket). Quando chegarmos neles, vamos decidir se desenhamos com dados de exemplo ou se intercalamos com as Fases 2 e 3 do roadmap.

**Sucesso significa:** ao logar, o usuário entra numa "Taverna" com clima de RPG, navega com fluidez entre Heróis, Mesas, Grimório Arcano e Perfil, tanto no celular quanto no desktop, e cada fase futura só precisa preencher a sua área, sem mexer na navegação.

**Fora de escopo:** personalização da tela de cold start do Render (não é possível; ver [deploy.md](../../deploy.md)), funcionalidade real de personagens e campanhas, ilustrações ou arte temática, entrar numa sala de verdade.

## 2. Direção visual: "minimalista imersivo"

Isto revisa a direção registrada em `design-system.md` ("minimalista, sem ornamentação"). A nova regra é:

- **A imersão vem primeiro da narrativa:** linguagem de mundo e ícones temáticos.
- **A atmosfera vem por cima, com leveza:** tipografia temática nos títulos, texturas e brilhos sutis feitos só com CSS, e microanimações.
- **A composição continua minimalista:** sem pergaminho, sem molduras ornamentadas. Dados, números e formulários ficam limpos e legíveis, porque a preocupação original com a densidade de informação do Mestre continua válida.
- **Tema escuro é o padrão.** O tema claro continua disponível por alternância.

## 3. Navegação e layout

### 3.1. Destinos

Os rótulos são temáticos, com um subtítulo direto que serve para orientar quem joga pouco. As URLs são diretas.

| Rótulo | Subtítulo | Ícone (lucide) | Rota | Desktop | Mobile |
|---|---|---|---|---|---|
| Taverna | início | `Beer` | `/` | sidebar | aba |
| Heróis | personagens | `Swords` | `/personagens` | sidebar | aba |
| Mesas | campanhas | `Castle` | `/campanhas` | sidebar | aba |
| Grimório Arcano | chaves de IA | `Sparkles` | `/configuracoes` | sidebar | dentro de Perfil |
| Perfil | conta e tema | avatar/`UserRound` | `/perfil` | rodapé da sidebar | aba |

`/configuracoes` mantém a URL atual. "Entrar em sala por código" é uma **ação, não um destino**: aparece como botão de destaque na Taverna e em Mesas. Nesta fase, o botão abre um diálogo explicando que as salas estão chegando, num estado vazio temático.

### 3.2. Mobile (< 768px, breakpoint `md` do Tailwind)

- Barra de abas inferior fixa com 4 abas: Taverna, Heróis, Mesas, Perfil.
- Respeita `env(safe-area-inset-bottom)`. Alvos de toque têm no mínimo 44px.
- O conteúdo ganha padding inferior para não ficar escondido sob a barra.

### 3.3. Desktop (≥ 768px)

- Sidebar lateral recolhível. Expandida, mostra ícone + rótulo + subtítulo. Recolhida, mostra só o ícone com `Tooltip`.
- O estado expandido/recolhido fica salvo em `localStorage`.
- Rodapé da sidebar: Perfil (avatar + nome), alternância de tema e Sair.
- O conteúdo principal tem largura máxima confortável (`max-w-5xl`) e é centralizado.

### 3.4. Páginas

- **Taverna (`/`, substitui `HomePage`):** saudação temática com o nome do usuário em Cinzel, botão "Entrar em uma mesa", e atalhos "Seus heróis" e "Suas mesas" com estado vazio. Mostra um aviso "Seu Grimório Arcano está vazio…" com link para `/configuracoes` quando o usuário não tem nenhuma credencial de IA. Para saber isso, a página usa o endpoint existente `GET /api/ai-credentials`.
- **Heróis (`/personagens`)** e **Mesas (`/campanhas`):** cabeçalho + `EmptyState` temático ("Nenhum herói ainda… a forja está acesa", "Nenhuma mesa reunida… em breve"). Mesas inclui o botão "Entrar em uma mesa".
- **Perfil (`/perfil`):** dados do usuário (nome, email), alternância de tema, link para o Grimório Arcano (essencial no mobile) e Sair.
- **Grimório Arcano (`/configuracoes`):** a página existente passa a viver dentro da casca. Ganha a ambientação (título em Cinzel, textos de mundo), sem mudança funcional.
- **Login e cadastro:** ficam fora da casca, sem navegação, mas recebem o fundo atmosférico e títulos em Cinzel.
- `<title>` do documento: "D&D VTT · Taverna" (hoje é "client"). Cada página pode ajustar o próprio título.

## 4. Linguagem visual

### 4.1. Tipografia

- **Títulos** (`h1`/`h2`, saudações, cabeçalhos de seção): **Cinzel** via `@fontsource/cinzel`. Licença OFL, auto-hospedada como a Geist. Exposta como token `--font-display` e classe utilitária `font-display`.
- **Todo o resto:** Geist (sem mudança).

### 4.2. Cores e temas

- **Escuro é o padrão.** Os neutros escuros (`--background`, `--card`, `--popover`, `--muted`, `--accent`, `--border`, `--sidebar*`) ganham um leve tom violeta-noturno: matiz ~293 e croma baixo (~0.01–0.03), no lugar do cinza puro atual. Os valores exatos são definidos na implementação, validando contraste WCAG AA.
- O claro ganha neutros com um off-white levemente quente.
- As cores de marca (`--primary` violeta, `--secondary` vermelho) e as semânticas (`--destructive`, `--success`, `--warning`) mantêm os papéis atuais. `--destructive` continua exclusivo para erro.
- Novos tokens de atmosfera: `--glow` (cor do brilho arcano) e `--vignette` (escurecimento das bordas), com valores por tema.

### 4.3. Atmosfera (só CSS, sem imagens)

- **Brilho arcano:** gradiente radial violeta sutil no topo do fundo, animado devagar ("respira") via `@property`.
- **Vinheta:** escurecimento leve nas bordas.
- **Ruído:** textura de ruído quase imperceptível via SVG inline (`feTurbulence`) num data URI.
- Tudo aplicado num utilitário de fundo (ex.: classe `bg-atmosphere`), usado pela casca e pelas páginas de login e cadastro.

### 4.4. Ícones

`lucide-react` para tudo de UI. `faDAndD` (Font Awesome) continua como logo. Nenhuma biblioteca nova de ícones.

### 4.5. Animações: CSS nativo, sem biblioteca JS

- **Transição entre páginas:** View Transitions API via a prop `viewTransition` dos `<Link>`/`<NavLink>` do React Router 7. Crossfade do conteúdo, e o indicador do item ativo desliza entre posições (`view-transition-name`).
- **Entrada de elementos:** `@starting-style` em cards, estados vazios e diálogos.
- **Brilho arcano animado:** `@property` + `@keyframes`.
- **Surgimento ao rolar:** `animation-timeline: view()` nos cards da Taverna.
- **Detalhes:** o d20 do logo gira no hover, o item ativo do menu tem brilho violeta suave, e o ícone do estado vazio "respira".
- **Regra:** toda animação fica dentro de `@media (prefers-reduced-motion: no-preference)`. Navegador sem suporte a algum recurso simplesmente não anima, sem quebrar nada nem precisar de polyfill.

## 5. Arquitetura técnica

### 5.1. Unidades

| Unidade | Caminho | Responsabilidade |
|---|---|---|
| Itens de navegação | `client/src/components/navigation/nav-items.ts` | Fonte única dos destinos (rótulo, subtítulo, ícone, rota, visibilidade desktop/mobile). |
| Sidebar | `client/src/components/navigation/AppSidebar.tsx` | Navegação desktop, recolhível, rodapé com perfil/tema/sair. |
| Barra inferior | `client/src/components/navigation/BottomTabBar.tsx` | Navegação mobile com os itens marcados para mobile. |
| Casca | `client/src/layouts/AppShell.tsx` | Fundo atmosférico, sidebar (≥ md) ou barra inferior (< md), `<Outlet />`. A troca é feita por CSS responsivo (`hidden md:flex`), não por detecção de largura em JS. |
| Tema | `client/src/features/theme/ThemeProvider.tsx` + `useTheme` | Estado `'dark' \| 'light'`, padrão `'dark'`, persistido em `localStorage` (chave `theme`), aplica/remove a classe `.dark` em `<html>`. |
| Script anti-flash | `client/index.html` (inline no `<head>`) | Lê `localStorage.theme` e aplica `.dark` antes do React carregar, para não piscar branco. Padrão escuro. |
| Estado vazio | `client/src/components/EmptyState.tsx` | Ícone + título (Cinzel) + texto + ação opcional. |
| Páginas | `client/src/pages/TavernPage.tsx`, `CharactersPage.tsx`, `CampaignsPage.tsx`, `ProfilePage.tsx` | Conforme seção 3.4. `HomePage.tsx` é removida. |

Componentes shadcn/ui adicionados sob demanda: `Tooltip` (sidebar recolhida) e `Dialog` (aviso de "entrar em uma mesa"). `Avatar` só se for necessário; iniciais num círculo podem resolver.

### 5.2. Rotas

As rotas protegidas viram filhas de um único layout:

```tsx
<Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
  <Route index element={<TavernPage />} />
  <Route path="personagens" element={<CharactersPage />} />
  <Route path="campanhas" element={<CampaignsPage />} />
  <Route path="configuracoes" element={<SettingsPage />} />
  <Route path="perfil" element={<ProfilePage />} />
</Route>
```

`/login` e `/cadastro` continuam fora da casca. Rota desconhecida autenticada redireciona para `/`.

### 5.3. Tratamento de erros

- Falha em `GET /api/ai-credentials` na Taverna: o aviso do Grimório não aparece. A Taverna não quebra e não mostra erro, porque é informação acessória.
- `localStorage` indisponível (modo privado/bloqueado): tema e sidebar caem no padrão (escuro, expandida) e as leituras e escritas ficam em `try/catch`.

## 6. Testes

**Somente no fluxo local por enquanto**, por decisão do usuário: não entram no `Dockerfile` de produção nem em CI/deploy.

- **Ferramentas:** Vitest + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom` como devDependencies do `client/`, com o script `npm test` (`vitest`).
- **Cobertos por teste:**
  - `ThemeProvider`/`useTheme`: padrão escuro sem valor salvo; lê valor salvo; alternar aplica/remove `.dark` e persiste; sobrevive a `localStorage` que lança erro.
  - `nav-items` + navegação: a barra inferior não contém o Grimório Arcano e a sidebar contém; o item correspondente à rota atual fica marcado como ativo (`aria-current="page"`).
  - `EmptyState`: renderiza título, texto e ação opcional.
  - Taverna: mostra o aviso do Grimório quando a lista de credenciais vem vazia e esconde quando vem preenchida ou quando a requisição falha.
- **Validação visual (manual):** `docker compose up`, conferir em largura de celular (~375px) e de desktop, nos temas claro e escuro, com e sem "reduzir movimento".
- **Gates:** `npm run build` (tsc) e `npm run lint` (oxlint) passando.
- **Atenção:** ao instalar dependências novas no `client/`, rodar `docker compose up -d --force-recreate --renew-anon-volumes` (ver `development.md`).

## 7. Documentação a atualizar

- `design-system.md`: direção "minimalista imersivo", tokens escuros revisados, `--font-display`/Cinzel, tokens de atmosfera, padrões de animação CSS nativa, alternância de tema saindo de "fora de escopo", novos componentes. Com entrada no changelog.
- `status-sessao.md`: credenciais mergeadas e em produção; próximos passos com os três subprojetos do painel.
- `development.md`: como rodar os testes locais.
