# Design System

> **Status:** Implementado (Tailwind CSS + shadcn/ui configurados, tokens aplicados, primeiro componente validado em `docker compose up`). Ver seção 11 para o que falta.
> **Data:** 2026-09-30 (revisado em 2026-10-15: direção "minimalista imersivo", tema escuro padrão — ver changelog)
> **Relacionado a:** [architecture.md](./architecture.md) (arquitetura de backend), [context-plan-app.md](./context-plan-app.md) (plano de produto)
> **Escopo deste documento:** identidade visual, tokens de design e convenções de componentes de UI do frontend (`client/`).

Este documento existe para que qualquer pessoa (ou agente) trabalhando no frontend use as mesmas cores, espaçamentos e componentes sem precisar adivinhar ou reinventar decisões já tomadas. Sempre que uma nova tela for construída, os tokens e componentes daqui devem ser reaproveitados antes de criar algo novo.

---

## 1. Contexto

O `client/` tinha o scaffold padrão do Vite + React sem Tailwind CSS instalado, apesar de estar previsto em `context-plan-app.md` §4. Este documento define a primeira decisão visual do projeto (cores, tipografia, componentes de UI) e já foi implementado: Tailwind CSS v4 + shadcn/ui configurados, tokens aplicados em `src/styles/globals.css`, e `App.tsx` substituído por um layout mínimo que renderiza um componente real (`Button`) com o ícone de marca oficial de D&D.

**Direção escolhida:** layout e composição **minimalistas** (sem pergaminho, bordas ornamentadas ou serifadas, sem ornamentação medieval pesada) combinados com uma **paleta de marca fiel à linha clássica de D&D** — violeta e vermelho sobre branco/escuro. "Minimalista" aqui descreve a forma (poucos elementos decorativos, espaçamento limpo), não a cor: a dupla violeta (arcano) + vermelho (dracônico/heroico) carrega a identidade visual, aplicada com moderação em vez de dominar cada tela. O motivo prático da composição limpa: o Mestre precisa monitorar várias fichas e uma sala inteira ao mesmo tempo — ruído visual excessivo atrapalha esse cenário.

Os tokens já são definidos pensando em uma futura alternância entre tema claro e escuro (ver seção 3): branco e escuro são tratados como pares de papéis que se invertem entre os temas, não como uma escolha única e definitiva.

**Revisão de 2026-10-15: "minimalista imersivo".** O usuário pediu imersão total em RPG sem abrir mão do minimalismo. A regra passa a ser:
- **A imersão vem primeiro da narrativa:** linguagem de mundo ("Taverna", "Heróis", "Mesas", "Grimório Arcano") e ícones temáticos.
- **A atmosfera vem por cima, com leveza:** títulos em Cinzel, brilho arcano, vinheta e ruído feitos só com CSS, e microanimações nativas (seções 3.5 e 3.6).
- **A composição continua minimalista:** sem pergaminho nem molduras ornamentadas. Dados, números e formulários ficam limpos, e a preocupação com a densidade de informação do Mestre continua valendo.
- **Tema escuro é o padrão**, com alternância para o claro.

Spec: [superpowers/specs/2026-10-15-hub-shell-design.md](./superpowers/specs/2026-10-15-hub-shell-design.md).

---

## 2. Decisão e Alternativas Consideradas

| Decisão | Escolha | Alternativas descartadas | Motivo |
|---|---|---|---|
| Tom visual | **Layout minimalista + paleta de marca temática** | Minimalista totalmente neutro (sem cor de marca forte); Dark fantasy ornamentado; Pergaminho/medieval claro | Composição limpa para não sobrecarregar o Mestre monitorando várias fichas ao mesmo tempo, mas com identidade visual clara de D&D — não uma UI genérica de SaaS. |
| Base de cor do tema atual | **Escura por padrão**, com alternância para a clara (revisado em 2026-10-15; antes era clara) | Clara fixa | O escuro carrega a atmosfera de RPG pedida pelo usuário. A legibilidade é garantida pelos contrastes validados na seção 3.1. |
| Cor primária (accent) | **Violeta arcano `#7C3AED`** | Âmbar `#B45309`; Azul aço `#2563EB` | Remete a magia/arcano, é a cor de maior destaque em ações e estados ativos. |
| Cor secundária de marca | **Vermelho dracônico `#B91C1C`** | Nenhuma segunda cor de marca (só violeta) | A dupla violeta+vermelho é a linha clássica de identidade visual de D&D (arcano + heroico/perigo). Usada em elementos de marca e destaque temático — **não** nos mesmos usos do vermelho semântico de erro (`--destructive`), que é um token separado (ver seção 3.1) para não confundir "isto é a marca" com "isto é um erro do sistema". |
| Biblioteca de componentes | **shadcn/ui** (Base UI por baixo) + Tailwind CSS v4 | Tailwind puro com componentes próprios; Radix UI (descartado na prática — a CLI atual do shadcn/ui gera componentes sobre Base UI por padrão, não Radix) | Modais, dropdowns e menus acessíveis (foco de teclado, ARIA) prontos, sem reinventar — importante para o painel do Mestre, que tem várias interações simultâneas. |
| Suporte a tema | **Claro e escuro, com escuro padrão** (2026-10-15) | Tema único | `ThemeProvider` (`features/theme/`) alterna `.dark` em `<html>` e salva em `localStorage` (chave `theme`; qualquer valor diferente de `light` vira escuro). Um script inline no `index.html` aplica o tema antes do React para não piscar. |
| Ícones (UI) | **lucide-react** | Heroicons, Phosphor Icons | É a biblioteca de ícones padrão do ecossistema shadcn/ui, estilo outline consistente com um visual minimalista. |
| Ícone de marca (D&D) | **Font Awesome 7** (`@fortawesome/free-brands-svg-icons`, ícone `faDAndD`) via `@fortawesome/react-fontawesome` | Nenhum — lucide-react não tem ícones de marca/logo (não é o propósito da lib) | É o único ícone oficial da marca D&D disponível como componente React, e está no pacote **gratuito** de brands do Font Awesome (verificado antes de instalar). Usado só para o símbolo de marca, não para ícones de UI genéricos — essa responsabilidade continua com lucide-react. |
| Tipografia de títulos | **Cinzel** (`@fontsource/cinzel`, pesos 600/700, OFL), token `--font-display` / classe `font-display` (2026-10-15) | Fontes medievais/góticas (pesadas demais); serifadas genéricas | Serifada de inscrição clássica que remete a RPG sem ornamentação. Só em títulos, o resto continua Geist. |
| Tipografia | **Geist Variable** (auto-hospedada via `@fontsource-variable/geist`, fallback `system-ui`) | Inter (descartado — a CLI já configura Geist auto-hospedada sem custo de setup extra, evitando uma dependência de fonte redundante) | Fonte sans-serif única, variável, zero configuração de rede (self-hosted), já vem pronta do preset padrão do shadcn/ui. |

---

## 3. Tokens de Design (Fundamentos Visuais)

Tokens são definidos como variáveis CSS em `:root`/`.dark` (`client/src/styles/globals.css`) e mapeados para o Tailwind via `@theme inline` (Tailwind v4 é CSS-first — não existe `tailwind.config.ts` neste projeto). Nunca usar valores de cor hardcoded (`bg-[#7C3AED]`) diretamente nos componentes; usar sempre as classes utilitárias que o `@theme inline` gera (`bg-primary`, `text-foreground`, etc.).

**Formato de cor:** OKLCH, não HSL — a CLI do shadcn/ui gera os tokens nesse formato por padrão (melhor uniformidade perceptual, suporte a gamute mais amplo). Os valores abaixo são os efetivamente implementados em `globals.css`.

### 3.1. Cores

A paleta de marca (violeta + vermelho) é fixa entre temas — o que muda de claro para escuro são os neutros (fundo/texto/superfície) e o brilho do próprio token de marca, para manter contraste. O tema escuro já está implementado (bloco `.dark` em `globals.css`); falta só a alternância de tema na UI (ver seção 9).

**Cores de marca** (fixas entre temas, só variam de brilho para contraste):

| Token | Tema claro | Tema escuro | Uso |
|---|---|---|---|
| `--primary` (violeta arcano) | `oklch(0.541 0.281 293.009)` (~`#7C3AED`) | `oklch(0.702 0.183 293.541)` (mais claro, contraste em fundo escuro) | Ações primárias, links, estados ativos |
| `--primary-foreground` | `oklch(1 0 0)` (branco) | `oklch(0.145 0 0)` (quase preto) | Texto sobre fundo `--primary` |
| `--secondary` (vermelho dracônico) | `oklch(0.505 0.213 27.518)` (~`#B91C1C`) | `oklch(0.704 0.191 22.216)` (mais claro, contraste em fundo escuro) | Elementos de marca/identidade (headers, badges temáticos, destaques heroicos) — **não** para erro/dano |

**Neutros** (invertem papel entre temas — branco e escuro tratados como par, não como escolha única):

| Token | Tema claro | Tema escuro | Uso |
|---|---|---|---|
| `--background` | `oklch(0.985 0.006 80)` (off-white quente) | `oklch(0.15 0.02 293)` (violeta-noturno) | Fundo padrão da página |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.975 0.005 293)` | Texto padrão |
| `--card` / `--popover` | `oklch(0.995 0.004 80)` | `oklch(0.205 0.025 293)` | Fundo de cards, modais, dropdowns |
| `--border` | `oklch(0.915 0.01 80)` | `oklch(0.85 0.05 293 / 12%)` | Bordas, divisores |
| `--muted` / `--accent` | `oklch(0.965 0.008 80)` | `oklch(0.269 0.03 293)` | Fundo de seções secundárias, hover de itens de menu |
| `--muted-foreground` | `oklch(0.52 0.01 80)` | `oklch(0.72 0.02 293)` | Texto secundário/legendas |
| `--sidebar` | `oklch(0.975 0.008 80 / 85%)` | `oklch(0.18 0.025 293 / 85%)` | Fundo translúcido da sidebar sobre a atmosfera |
| `--glow` | `oklch(0.541 0.281 293.009 / 10%)` | `oklch(0.6 0.25 293 / 22%)` | Brilho arcano do fundo (seção 3.5) |
| `--vignette` | `oklch(0.3 0.02 80 / 6%)` | `oklch(0.05 0.02 293 / 55%)` | Escurecimento das bordas do fundo |

Neutros revisados em 2026-10-15: mesma luminosidade dos cinzas anteriores, com matiz 293 (violeta) e croma baixo no escuro e matiz 80 (quente) no claro.

Contrastes WCAG medidos (todos acima do mínimo AA de 4.5:1):

| Par | Claro | Escuro |
|---|---|---|
| `foreground` / `background` | 18.95 | 18.32 |
| `muted-foreground` / `background` | 5.28 | 7.91 |
| `muted-foreground` / `muted` ou `card` | 4.98 | 7.22 |
| `primary-foreground` / `primary` | 5.88 | 6.94 |

**Cores semânticas** (mesmo papel em ambos os temas, ajustando só o brilho quando necessário):

| Token | Tema claro | Tema escuro | Uso |
|---|---|---|---|
| `--destructive` | `oklch(0.577 0.245 27.325)` (~`#DC2626`) | `oklch(0.704 0.191 22.216)` | Erros, dano crítico, exclusão — **exclusivo** para isso |
| `--success` | `oklch(0.627 0.194 149.214)` (~`#16A34A`) | `oklch(0.792 0.209 151.711)` | Cura, confirmação, sucesso |
| `--warning` | `oklch(0.769 0.188 70.08)` (~`#F59E0B`) | `oklch(0.828 0.189 84.429)` | Concentração, avisos, atenção |
| `--ring` | igual a `--primary` | igual a `--primary` | Anel de foco em elementos interativos |

`--sidebar-*` e `--chart-*` também foram gerados pela CLI (parte do template padrão) e apontam para `--primary`/`--secondary`/neutros — só ganham valores próprios se um componente `Sidebar` ou de gráfico for adicionado de fato.

**Regra de uso:** `--destructive` é reservado exclusivamente para erro/dano do sistema. `--secondary` (vermelho de marca) é para identidade visual — logo, cabeçalhos, badges temáticos — nunca para indicar erro, mesmo sendo da mesma família de cor. Se uma tela precisa dos dois ao mesmo tempo (ex.: um badge de marca ao lado de uma mensagem de erro), a diferença de contexto (posição, ícone, texto) precisa deixar claro qual é qual — não depender só da cor.

### 3.2. Tipografia

- **Família:** `"Geist Variable", ui-sans-serif, system-ui, sans-serif` (auto-hospedada via `@fontsource-variable/geist` — sem requisição externa/CDN).
- **Títulos:** `font-display` (`'Cinzel', ui-serif, Georgia, serif`, auto-hospedada via `@fontsource/cinzel`). Uso: `h1`/`h2` de página, saudações e títulos de estado vazio. Nunca em números, formulários ou texto corrido.
- **Escala:** a escala padrão do Tailwind (`text-xs` a `text-4xl`) — não criar uma escala customizada sem necessidade concreta.
- **Peso:** `font-normal` para corpo de texto, `font-semibold` para títulos de seção, `font-bold` reservado para números de destaque (ex.: valor de PV, CA).

### 3.3. Espaçamento e Raio

- Espaçamento: escala padrão do Tailwind (múltiplos de `0.25rem`) — não introduzir uma escala paralela.
- `--radius: 0.5rem` (`rounded-lg` como padrão dos componentes shadcn/ui — botões, cards, inputs).

### 3.4. Sombra

- Uso mínimo, só para elevar elementos flutuantes (dropdowns, modais, tooltips): `shadow-sm` ou `shadow-md`.
- Evitar sombras pesadas ou múltiplas camadas — foge do tom minimalista.

### 3.5. Ícones

- UI: `lucide-react`, estilo outline, `stroke-width` padrão (2).
- Marca: `@fortawesome/free-brands-svg-icons` (ícone `faDAndD`) via `@fortawesome/react-fontawesome` — só para o símbolo oficial de D&D, não para ícones de interface.
- Ícone isolado (sem texto ao lado) sempre precisa de `aria-label` — ver seção 7.

### 3.5. Atmosfera (só CSS)

- `bg-atmosphere`: aplicada no contêiner raiz da casca e das telas de login e cadastro. Cria dois pseudo-elementos fixos atrás do conteúdo:
  - brilho arcano radial no topo (`--glow`), mais vinheta nas bordas (`--vignette`);
  - ruído `feTurbulence` em SVG inline, com opacidade 0.05.
- Sem imagens: zero requisição extra e sem questão de licença.

### 3.6. Animações (CSS nativo, sem biblioteca JS)

Todo movimento fica dentro de `@media (prefers-reduced-motion: no-preference)`. Fora dela, os elementos aparecem no estado final. Navegador sem suporte a um recurso simplesmente não anima.

| Classe / recurso | Técnica | Uso |
|---|---|---|
| brilho que "respira" | `@property --glow-strength` + `@keyframes`, dentro de `bg-atmosphere` | Fundo |
| `animate-breathe` | `@keyframes` (escala/opacidade) | Ícone dos estados vazios |
| `animate-reveal` | `animation-timeline: view()` | Cards que surgem ao rolar |
| `enter-fade` | `@starting-style` + `transition` | Entrada de páginas, cards, diálogos |
| `spin-on-hover` | `transition: rotate` | d20 do logo; também gira quando o pai está em hover |
| `glow-active` | `box-shadow` com `--primary` | Item ativo da navegação |
| Troca de página e de tema | View Transitions API (`viewTransition` do React Router; `startViewTransition` no `ThemeProvider`) | Crossfade de 200ms; indicador do menu com `view-transition-name: nav-indicator` |

**Componentes do shadcn:** os componentes gerados (`dialog`, `tooltip`) animam via `tw-animate-css`, que ignora `prefers-reduced-motion`. O `globals.css` zera essas animações por `data-slot` no bloco `reduce`. Ao adicionar um componente animado novo via CLI, inclua o `data-slot` dele nessa lista.

**`color-scheme`:** `:root` declara `light` e `.dark` declara `dark`, para que scrollbars, autofill e controles nativos sigam o tema.

**Atenção:** o LightningCSS (minificador do Vite) colapsa `color-mix()` com porcentagem vinda de `var()`. Por isso o brilho anima o **tamanho** do gradiente via `@property`, e não a intensidade da cor.

---

## 4. Estrutura (Arquitetura Técnica dos Tokens)

```
CSS Variables (:root / .dark, globals.css)
        │
        ▼
@theme inline (globals.css) — mapeia var(--token) para classes utilitarias
        │
        ▼
Componentes shadcn/ui (client/src/components/ui/*)
        │
        ▼
Telas e features do produto (login, ficha, VTT, painel do Mestre)
```

Tailwind v4 é CSS-first: não há `tailwind.config.ts` neste projeto — toda a configuração (cores, raio, fonte) vive em `globals.css` via `@theme inline`, lido pelo plugin `@tailwindcss/vite`. Como os tokens ficam centralizados em `:root`/`.dark`, trocar de tema é só alternar a classe `.dark` no elemento raiz — nenhum componente precisa ser tocado.

---

## 5. Arquivos (Estrutura Real de Pastas)

```
client/
├── components.json             # config do shadcn/ui (estilo "base-nova", aliases @/*)
├── vite.config.ts               # plugin @tailwindcss/vite + alias "@" -> ./src
└── src/
    ├── styles/
    │   └── globals.css          # @import "tailwindcss" + tw-animate-css + shadcn/tailwind.css
    │                             # + fonte Geist + tokens :root/.dark + @theme inline
    ├── components/
    │   └── ui/                  # componentes shadcn/ui (button.tsx, ...) — gerados via CLI
    ├── lib/
    │   └── utils.ts              # re-exporta cn() do pacote "cn" (padrao shadcn/ui atual)
    └── App.tsx                   # layout minimo com Button + icone de marca (faDAndD)
```

Pacotes relevantes instalados em `client/package.json`: `tailwindcss` + `@tailwindcss/vite`, `shadcn` (CLI, também fornece utilitários CSS em runtime via `shadcn/tailwind.css`), `@base-ui/react`, `class-variance-authority`, `cn`, `tw-animate-css`, `@fontsource-variable/geist`, `lucide-react`, `@fortawesome/*` (marca).

---

## 6. Componentes por Feature

Mapeamento entre os módulos de produto (`context-plan-app.md` §2) e os componentes shadcn/ui que os implementam. Não instalar um componente antes de ter uma tela real que precise dele.

| Módulo | Componentes shadcn/ui |
|---|---|
| Autenticação e Perfil | `Form`, `Input`, `Button`, `Card`, `Avatar` |
| Ficha de Personagem | `Tabs` (seções da ficha), `Card`, `Progress` (barra de PV), `Accordion` (inventário/grimório), `Tooltip` (modificadores), `Badge` (condições) |
| Salas e VTT | `Sheet` (painel lateral do Mestre), `Dialog`, `Separator`, `ScrollArea` (chat/histórico de rolagens), `Button` (rolador de dados) |
| Agentes de NPC & Voz | `Textarea` (edição da fala da IA antes de aprovar), `Button` (aprovar/rejeitar), `Skeleton` (resposta da IA carregando), `Sonner`/`Toast` (notificações de sala) |

---

## 7. Padrões de Interação e Acessibilidade

- **Foco visível obrigatório:** todo elemento interativo (botão, input, item de menu) precisa do anel de foco (`--ring`) visível ao navegar por teclado. Não remover o `outline`/`ring` padrão dos componentes shadcn/ui.
- **Contraste:** combinações de texto/fundo devem atender pelo menos WCAG AA. As combinações da seção 3.1 já foram escolhidas com isso em mente — validar novamente se algum token for alterado.
- **Base UI por baixo:** shadcn/ui já resolve navegação por teclado e ARIA nos componentes (`Dialog`, `DropdownMenu`, `Tabs`, etc.) via Base UI — não reimplementar esse comportamento manualmente.
- **Ícones isolados:** sempre com `aria-label` (ex.: botão de "aprovar fala da IA" que só tem um ícone de check precisa de `aria-label="Aprovar"`).
- **Estados:** todo componente interativo deve ter estados visualmente distintos de `hover`, `focus`, `disabled` e, quando aplicável, `loading` (usar `Skeleton` em vez de travar a tela).

---

## 8. Escopo

Este documento cobre:
- Paleta de cores, tipografia, espaçamento e raio (tokens).
- Escolha de shadcn/ui + Base UI como base de componentes.
- Estrutura de arquivos para tokens e componentes no `client/`.
- Mapeamento inicial de componentes por feature do produto.
- Diretrizes mínimas de acessibilidade.

---

## 9. Fora de Escopo

Não fazem parte desta versão do design system:
- **Detecção de `prefers-color-scheme`**: o padrão é sempre escuro por decisão de produto, e a preferência do SO não é lida. A alternância manual já existe desde 2026-10-15.
- **Identidade visual ilustrada** (logo, artes temáticas de D&D, ilustrações de raças/classes) — é uma frente de trabalho separada, não bloqueia o design system funcional.
- **Bibliotecas de animação em JS** (Framer Motion e similares). Animações são permitidas desde 2026-10-15, mas só em CSS nativo (seção 3.6).
- **Internacionalização (i18n) de textos da UI** — fora de escopo até haver decisão de produto sobre suportar outro idioma além de português.
- **Modelagem de dados das regras de D&D** (raças, classes, magias) — isso é conteúdo/produto, coberto por `context-plan-app.md`, não por este documento.

---

## 10. Riscos e Trade-offs

- **Densidade de informação:** o painel do Mestre (múltiplas fichas + chat + controles de NPC simultâneos) é o cenário mais arriscado para uma UI "minimalista" — corre o risco de virar poluído se cada elemento novo não for revisado contra os tokens desta página. Vale revisar esse painel especificamente quando for construído.
- **shadcn/ui não é uma dependência instalada via npm:** os componentes são copiados para o repositório via CLI (`npx shadcn@latest add button`) e viram código do projeto. Isso dá controle total, mas significa que atualizações da lib não chegam automaticamente — é preciso reexecutar o CLI manualmente quando quiser uma versão nova de um componente.
- **Duas cores de marca, não mais que isso:** `--primary` e `--secondary` cobrem identidade visual, mas features futuras com muitos estados visuais simultâneos (ex.: múltiplos jogadores com turnos ativos) podem precisar de cores adicionais por jogador — isso ainda não foi modelado aqui e deve ser tratado como extensão futura dos tokens, não uma cor "livre" escolhida ad-hoc por quem estiver implementando.

---

## 11. Roadmap de Implementação

1. ~~Instalar Tailwind CSS no `client/`.~~ **Feito.**
2. ~~Rodar `npx shadcn@latest init`, configurando a estrutura da seção 5.~~ **Feito** (preset `nova`, base color `neutral`, estilo `base-nova`).
3. ~~Substituir os valores gerados pela CLI pelos tokens de marca da seção 3.~~ **Feito.**
4. ~~Substituir o conteúdo de exemplo do Vite em `App.tsx` por um layout mínimo usando os tokens e um componente real (`Button`).~~ **Feito**, incluindo o ícone de marca (`faDAndD`).
5. Adicionar componentes shadcn/ui sob demanda, conforme cada feature real for implementada — não instalar o catálogo inteiro de antemão.
6. ~~Implementar a alternância de tema na UI (claro/escuro).~~ **Feito** (2026-10-15, escuro padrão).
7. ~~Direção "minimalista imersivo": Cinzel, neutros temáticos, atmosfera e animações CSS.~~ **Feito** (2026-10-15).

Validado com `docker compose up` — ver [development.md](./development.md) para rodar o ambiente. **Atenção:** ao instalar uma dependência nova no `client/`, é preciso `docker compose up -d --force-recreate --renew-anon-volumes` (não só `--build`) — o `node_modules` do container vive num volume anônimo que não é atualizado automaticamente (detalhe registrado em `development.md`).

---

## 12. Guia de Desenvolvimento e Contribuição

Consistência de código e ambiente segue os mesmos guias já estabelecidos para o projeto como um todo:
- [development.md](./development.md) — ambiente Docker de desenvolvimento.
- [CONTRIBUTING.md](../CONTRIBUTING.md) — fluxo de branches e commits.

Convenção específica de frontend: nenhum componente novo em `src/components/` deve usar cor, espaçamento ou raio fora dos tokens desta página. Se um valor novo for genuinamente necessário, ele entra como token na seção 3 antes de ser usado no código — não como exceção pontual.

---

## 13. Referências

- shadcn/ui: https://ui.shadcn.com/
- Base UI: https://base-ui.com/
- Tailwind CSS: https://tailwindcss.com/
- lucide-react: https://lucide.dev/
- Font Awesome (ícones de marca): https://fontawesome.com/icons/d-and-d?f=brands

---

## 14. Changelog deste documento

| Data | Mudança |
|---|---|
| 2026-09-30 | Criação do documento — tokens de cor/tipografia, escolha de shadcn/ui, estrutura de arquivos e mapeamento de componentes por feature definidos junto com o usuário. Implementação no `client/` ainda pendente. |
| 2026-09-30 | Revisão: paleta de marca ajustada para a dupla violeta+vermelho (linha clássica de D&D), com `--secondary` adicionado e separado de `--destructive`. Valores de neutros e de marca para o tema escuro documentados antecipadamente na seção 3.1. |
| 2026-09-30 | Implementação real no `client/`: Tailwind CSS v4 + shadcn/ui instalados e configurados. Correção de rota: a CLI atual do shadcn/ui usa **Base UI** (não Radix UI) e cores em **OKLCH** (não HSL) — documento corrigido para refletir a ferramenta real, não a suposição inicial. Fonte trocada de Inter (planejada) para **Geist Variable** (o que a CLI já configura, self-hosted, zero setup extra). Adicionado ícone de marca oficial via `@fortawesome/free-brands-svg-icons` (`faDAndD`, disponível no pacote gratuito). `App.tsx` substituído por um layout mínimo funcional, validado via `docker compose up`. |
| 2026-10-15 | Direção revisada para **"minimalista imersivo"** a pedido do usuário: tema escuro padrão com alternância (`ThemeProvider`), neutros violeta-noturno no escuro e off-white quente no claro (contrastes AA revalidados), Cinzel nos títulos (`font-display`), atmosfera só em CSS (`bg-atmosphere`) e animações CSS nativas (seção 3.6). Alternância de tema e animações saíram do "Fora de Escopo". |
